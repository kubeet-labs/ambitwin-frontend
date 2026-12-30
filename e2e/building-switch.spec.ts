import { expect, test } from '@playwright/test'
import type { Page, Route } from '@playwright/test'

/** Switching building while the first one still loads, with the backend stubbed: the late answer is ignored. */

const DOMAIN = 'eng'

const building = (id: string, name: string) => ({
  id,
  name,
  domains: [DOMAIN],
  rooms: [
    {
      id: 'Room-101',
      name: 'Room 101',
      capacity: 20,
      position: { x: 0, y: 2, z: 0 },
      dimensions: { width: 8, height: 4, depth: 6 },
    },
  ],
})

const json = (route: Route, body: unknown, status = 200) => route.fulfill({ status, json: body })

/** A late answer: it leaves on `release`, which then gives the page time to read it. */
function lateAnswer(page: Page) {
  let send = () => {}
  const released = new Promise<void>((resolve) => (send = resolve))
  return {
    released,
    release: async () => {
      send()
      await page.waitForTimeout(300)
    },
  }
}

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry)(\/|$)/.test(url.pathname),
    (route) => json(route, {}, 404),
  )
  await page.route('**/gateway/me', (route) => json(route, { sub: 'u1', accountName: 'Tester' }))
  await page.route('**/tenancy/me/memberships', (route) =>
    json(route, [{ domain: DOMAIN, role: 'business_admin' }]),
  )
  await page.route(`**/twin/buildings/${DOMAIN}`, (route) =>
    json(route, [building('slow', 'Slow Block'), building('fast', 'Fast Block')]),
  )
})

async function open(page: Page, path: string) {
  await page.goto(path)
  const later = page.getByRole('dialog', { name: /alerts/i }).getByRole('button', { name: 'Later' })
  if (await later.isVisible().catch(() => false)) await later.click()
}

const buildingSelect = (page: Page) => page.getByRole('combobox').first()

test('the columns stay those of the building on screen', async ({ page }) => {
  const slow = lateAnswer(page)
  await page.route('**/dashboard/preferences/slow', async (route) => {
    await slow.released
    await json(route, { allowed_columns: ['co2'] })
  })
  await page.route('**/dashboard/preferences/fast', (route) =>
    json(route, { allowed_columns: ['humidity'] }),
  )
  await open(page, '/dashboards')

  await buildingSelect(page).selectOption('fast')
  const headers = page.getByRole('columnheader')
  await expect(headers).toHaveText(['Humidity'])
  await slow.release()

  await expect(headers).toHaveText(['Humidity'])
})

test('the columns cannot be edited until those of the new building are here', async ({ page }) => {
  const slow = lateAnswer(page)
  await page.route('**/dashboard/preferences/fast', (route) =>
    json(route, { allowed_columns: ['humidity'] }),
  )
  await page.route('**/dashboard/preferences/slow', async (route) => {
    await slow.released
    await json(route, { allowed_columns: ['co2'] })
  })
  await open(page, '/dashboards')
  await buildingSelect(page).selectOption('fast')
  await page.getByRole('button', { name: 'Edit columns' }).click()

  await buildingSelect(page).selectOption('slow')

  await expect(page.getByRole('button', { name: 'Save' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Edit columns' })).toBeHidden()
  await slow.release()
  await expect(page.getByRole('button', { name: 'Edit columns' })).toBeVisible()
})

test('the charts drop the request of the building left behind', async ({ page }) => {
  await page.route('**/telemetry/*/dashboard?building=slow*', () => {})
  await page.route('**/telemetry/*/dashboard?building=fast*', (route) => json(route, { data: [] }))
  const aborted: string[] = []
  page.on('requestfailed', (request) => {
    if (request.url().includes('building=slow')) aborted.push(request.url())
  })
  await open(page, '/dashboards')
  const asked = page.waitForRequest(/temperature\/dashboard\?building=slow/)
  await page.getByRole('radio', { name: 'Graphs' }).click()
  await asked

  await buildingSelect(page).selectOption('fast')

  await expect.poll(() => aborted.length).toBe(3)
})

test('the sensors stay those of the building on screen', async ({ page }) => {
  const slow = lateAnswer(page)
  const sensor = (buildingId: string, name: string) => ({
    buildingId,
    sensorId: name,
    name,
    sensorType: 'temperature',
    area: null,
    roomId: 'Room-101',
    actions: [],
  })
  await page.route('**/telemetry/sensors/buildings/slow', async (route) => {
    await slow.released
    await json(route, { data: [sensor('slow', 'Slow thermostat')] })
  })
  await page.route('**/telemetry/sensors/buildings/fast', (route) =>
    json(route, { data: [sensor('fast', 'Fast thermostat')] }),
  )
  await page.route('**/twin/building/*/placements', (route) => json(route, []))
  await open(page, '/model')

  await page.getByRole('button', { name: 'Fast Block' }).click()
  await page.getByRole('button', { name: 'Edit sensors' }).click()
  await page
    .getByRole('button', { name: /Room 101/ })
    .first()
    .click()
  await expect(page.getByText('Fast thermostat')).toBeVisible()
  await slow.release()

  await expect(page.getByText('Fast thermostat')).toBeVisible()
  await expect(page.getByText('Slow thermostat')).toBeHidden()
})
