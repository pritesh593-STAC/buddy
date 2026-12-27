import { test, expect, type Page } from '@playwright/test'
import { CURRICULUM } from '../src/lib/curriculum'

const errors = new WeakMap<Page, string[]>()
const total = CURRICULUM.reduce((sum, chapter) => sum + chapter.topics.length, 0)

test.beforeEach(async ({ page }) => {
  const messages: string[] = []
  errors.set(page, messages)
  page.on('pageerror', (error) => messages.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') messages.push(message.text())
  })
})

test.afterEach(async ({ page }) => {
  expect(errors.get(page), 'No browser runtime or hydration errors').toEqual([])
})

async function seed(page: Page, completed: string[], theme = 'dark') {
  await page.addInitScript(({ completed, theme }) => {
    if (sessionStorage.getItem('test-seeded')) return
    localStorage.setItem('agentpath-completed', JSON.stringify(completed))
    localStorage.setItem('agentpath-theme', theme)
    sessionStorage.setItem('test-seeded', 'true')
  }, { completed, theme })
}

test('recovers legacy saved IDs; row, checkbox and keyboard toggles persist without hydration errors', async ({ page }) => {
  await seed(page, [
    'topic-module-1-functions-and-closures',
    'module-2-python-fundamentals',
    'module-1-javascript-fundamentals',
    'future-topic-id',
  ], 'light')
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('.progress-caption')).toContainText(`2 of ${total}`)
  await expect(page.locator('.chapter-heading')).toHaveCount(13)
  await expect(page.locator('.chapter[data-open="true"]')).toHaveCount(0)
  await page.getByRole('button', { name: /Software Engineering Revision/ }).click()
  const first = page.getByRole('checkbox', { name: 'Functions and closures', exact: true })
  await expect(first).toBeChecked()
  await page.locator('.topic-title').getByText('Functions and closures', { exact: true }).click()
  await expect(first).not.toBeChecked()
  await expect(page.locator('.progress-caption')).toContainText(`1 of ${total}`)
  const second = page.getByRole('checkbox', { name: 'Arrays and objects', exact: true })
  await second.check()
  await second.focus()
  await page.keyboard.press('Space')
  await expect(second).not.toBeChecked()
  await first.check()
  await page.reload()
  await expect(page.locator('.progress-caption')).toContainText(`2 of ${total}`)
  await page.getByRole('button', { name: /Software Engineering Revision/ }).click()
  await expect(first).toBeChecked()
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('agentpath-completed')!))
  expect(stored).toContain('module-1-functions-and-closures')
  expect(stored).not.toContain('topic-module-1-functions-and-closures')
  expect(stored).toContain('future-topic-id')
})

test('search is icon-triggered, Escape restores focus, results and Continue learning open the correct topic', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('textbox', { name: 'Search learning topics' })).toHaveCount(0)
  const trigger = page.getByRole('button', { name: 'Search topics', exact: true })
  await trigger.click()
  await page.getByRole('textbox', { name: 'Search learning topics' }).fill('LangGraph')
  await page.getByRole('button', { name: /LangGraph fundamentals/ }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('checkbox', { name: 'LangGraph fundamentals', exact: true })).toBeFocused()
  await trigger.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await page.getByRole('button', { name: 'Continue learning', exact: true }).click()
  const next = page.getByRole('checkbox', { name: 'Functions and closures', exact: true })
  await expect(next).toBeFocused()
  await next.check()
  await page.getByRole('button', { name: 'Continue learning', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: 'Arrays and objects', exact: true })).toBeFocused()
  await expect(page.locator('.chapter[data-open="true"]')).toHaveCount(2)
})

test('completed filters, module progress and confirmed reset stay consistent', async ({ page }) => {
  await seed(page, CURRICULUM[0].topics.map((topic) => topic.id))
  await page.goto('/')
  await expect(page.locator('.chapter[data-complete="true"]')).toHaveCount(1)
  await expect(page.getByRole('progressbar', { name: 'Software Engineering Revision progress' })).toHaveAttribute('aria-valuenow', '100')
  await page.getByRole('button', { name: 'Completed', exact: false }).filter({ has: page.locator('.filter-count') }).click()
  await expect(page.locator('.chapter')).toHaveCount(1)
  await expect(page.getByRole('checkbox')).toHaveCount(20)
  // This row disappears immediately under the Completed filter.
  await page.getByRole('checkbox', { name: 'Functions and closures', exact: true }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(19)
  await expect(page.locator('.progress-caption')).toContainText(`19 of ${total}`)
  await page.getByRole('button', { name: 'Reset progress', exact: true }).click()
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page.locator('.progress-caption')).toContainText(`19 of ${total}`)
  await page.getByRole('button', { name: 'Reset progress', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset progress', exact: true }).click()
  await expect(page.locator('.progress-caption')).toContainText(`0 of ${total}`)
  await page.reload()
  await expect(page.locator('.progress-caption')).toContainText(`0 of ${total}`)
})

test('daily sessions can be added, renamed, completed, restored and reset at local midnight', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 26, 12, 0, 0) })
  await page.goto('/')
  await page.getByRole('button', { name: /Daily timetable/ }).click()
  await page.getByRole('textbox', { name: 'New session name' }).fill('Python practice')
  await page.getByRole('button', { name: 'Add session', exact: true }).click()
  await page.getByRole('button', { name: 'Edit Python practice', exact: true }).click()
  await page.getByRole('textbox', { name: 'Session name', exact: true }).fill('Agent practice')
  await page.getByRole('button', { name: 'Save session name' }).click()
  await page.getByRole('checkbox', { name: 'Complete Agent practice' }).check()
  await page.reload()
  await page.getByRole('button', { name: /Daily timetable/ }).click()
  await expect(page.getByRole('checkbox', { name: 'Complete Agent practice' })).toBeChecked()
  await page.clock.fastForward(12 * 60 * 60 * 1000 + 1000)
  await expect(page.getByRole('checkbox', { name: 'Complete Agent practice' })).not.toBeChecked()
  await expect(page.locator('.session-name')).toHaveText('Agent practice')
  await page.getByRole('button', { name: 'Delete Agent practice' }).click()
  await expect(page.locator('.session-row')).toHaveCount(0)
  await expect(page.locator('.progress-caption')).toContainText(`0 of ${total}`)
})

test('themes persist and the professional layout fits desktop and mobile', async ({ page }) => {
  await seed(page, [
    ...CURRICULUM[0].topics.slice(0, 7).map((topic) => topic.id),
    ...CURRICULUM[1].topics.slice(0, 4).map((topic) => topic.id),
  ])
  await page.goto('/')
  await expect(page.locator('.progress-caption')).toContainText(`11 of ${total}`)
  await page.screenshot({ path: 'test-results/desktop-dark.png', fullPage: true })
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.screenshot({ path: 'test-results/desktop-light.png', fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: /Software Engineering Revision/ }).click()
  await expect(page.getByRole('checkbox', { name: 'Functions and closures', exact: true })).toBeVisible()
  await page.screenshot({ path: 'test-results/mobile-light.png', fullPage: true })
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.screenshot({ path: 'test-results/mobile-dark.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Search topics', exact: true }).click()
  await page.getByRole('textbox', { name: 'Search learning topics' }).fill('streaming')
  const bounds = await page.getByRole('dialog').boundingBox()
  expect(bounds!.x).toBeGreaterThanOrEqual(0)
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390)
})

test('a fully completed roadmap has correct totals and no unfinished topic', async ({ page }) => {
  await seed(page, CURRICULUM.flatMap((chapter) => chapter.topics.map((topic) => topic.id)))
  await page.goto('/')
  await expect(page.getByRole('progressbar', { name: 'Overall learning progress', exact: true })).toHaveAttribute('aria-valuenow', '100')
  await expect(page.locator('.chapter[data-complete="true"]')).toHaveCount(13)
  await expect(page.getByRole('button', { name: 'All topics complete' })).toBeDisabled()
  await page.getByRole('button', { name: 'Incomplete', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'All topics are complete.' })).toBeVisible()
})
