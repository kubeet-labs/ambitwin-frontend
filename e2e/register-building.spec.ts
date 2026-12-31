import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/**
 * Registering a building from the administration panel, with the backend stubbed: one request
 * carries the building and its thresholds, and only a refusal invites the person to try again.
 */

const catalog = JSON.parse(
  readFileSync(new URL('../contracts/metric-contract.json', import.meta.url), 'utf8'),
)

const room = (id: string, x: number, capacity: number) => ({
  id,
  name: id,
  capacity,
  position: { x, y: 2, z: 0 },
  dimensions: { width: 6, height: 4, depth: 6 },
})

interface Requests {
  registered: { thresholds?: unknown }[]
  others: string[]
}

/** Opens the form with a model loaded; every status poll answers `status`. */
async function openForm(page: Page, status: string): Promise<Requests> {
  const requests: Requests = { registered: [], others: [] }
  await page.route(
    (url) => /^\/(notification|telemetry|tenancy)\//.test(url.pathname),
    (route) => {
      if (route.request().method() !== 'GET') requests.others.push(route.request().url())
      return route.fulfill({ json: [] })
    },
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Tester' } }),
  )
  await page.route('**/tenancy/me/memberships', (route) =>
    route.fulfill({ json: [{ domain: 'eng', role: 'business_admin' }] }),
  )
  await page.route('**/telemetry/contracts', (route) => route.fulfill({ json: catalog }))
  await page.route('**/twin/register', (route) => {
    requests.registered.push(route.request().postDataJSON())
    return route.fulfill({ status: 202, json: { buildingId: 'b1' } })
  })
  await page.route('**/twin/building/b1/status', (route) => route.fulfill({ json: { status } }))

  await page.goto('/admin-panel')
  await page.getByRole('button', { name: 'Register a building' }).click()
  await page.locator('input[accept=".json"]').setInputFiles({
    name: 'building.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({ name: 'HQ', rooms: [room('1.01', 0, 30), room('1.02', 7, 8)] }),
    ),
  })
  await expect(save(page)).toBeEnabled()
  return requests
}

const form = (page: Page) => page.getByRole('dialog', { name: 'Register Building' })
const save = (page: Page) => form(page).getByRole('button', { name: 'Save' })

test('the building and its thresholds leave in one request', async ({ page }) => {
  const requests = await openForm(page, 'ready')

  await save(page).click()

  await expect(form(page)).toBeHidden()
  expect(requests.registered).toHaveLength(1)
  expect(requests.registered[0]!.thresholds).toEqual({
    building: {
      temperature: { min: 18, max: 27 },
      co2: { max: 1000 },
      indoor_aqi: { max: 75 },
      humidity: { min: 30, max: 60 },
    },
    rooms: { '1.01': { people_count: { max: 30 } }, '1.02': { people_count: { max: 8 } } },
  })
  expect(requests.others).toEqual([])
})

test('a min above its max is named and cannot be saved', async ({ page }) => {
  await openForm(page, 'ready')
  const buildingMin = form(page).getByLabel('Temperature min').first()

  // room 1.01 leaves its min empty, so it takes the building's 18
  await form(page).getByLabel('Temperature max').nth(1).fill('15')
  await expect(form(page).getByRole('alert')).toContainText('1.01, Temperature')
  await expect(save(page)).toBeDisabled()

  await buildingMin.fill('10')
  await expect(form(page).getByRole('alert')).toBeHidden()
  await expect(save(page)).toBeEnabled()
})

test('a building still in preparation cannot be sent twice', async ({ page }) => {
  await page.clock.install()
  const requests = await openForm(page, 'pending')

  await save(page).click()
  await expect.poll(() => requests.registered.length).toBe(1)
  await expect(async () => {
    await page.clock.runFor(5_000)
    await expect(form(page).getByRole('status')).toContainText('still being prepared', {
      timeout: 100,
    })
  }).toPass()

  await expect(save(page)).toBeDisabled()
  expect(requests.registered).toHaveLength(1)
})

test('a refused building keeps the form, to try again', async ({ page }) => {
  await openForm(page, 'failed')

  await save(page).click()

  await expect(form(page).getByRole('alert')).toContainText('Try again')
  await expect(save(page)).toBeEnabled()
})
