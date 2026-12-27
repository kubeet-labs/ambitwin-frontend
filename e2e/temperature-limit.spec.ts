import { expect, test } from '@playwright/test'
import type { Page, Route } from '@playwright/test'

/** The temperature limits, with telemetry stubbed as the one place that stores them. */

const DOMAIN = 'eng.example'
const BUILDING = 'bldg-e2e'
const ROOM = 'Room-101'

const building = {
  id: BUILDING,
  name: 'Engineering Block',
  domains: [DOMAIN],
  rooms: [
    {
      id: ROOM,
      name: 'Room 101',
      capacity: 20,
      position: { x: 0, y: 2, z: 0 },
      dimensions: { width: 8, height: 4, depth: 6 },
    },
  ],
}

interface Limits {
  building: number
  room: number
}

/** Opens the digital twin and returns the limits telemetry holds, live. */
async function openModel(page: Page): Promise<Limits> {
  const limits: Limits = { building: 27, room: 26 }
  const json = (route: Route, body: unknown, status = 200) => route.fulfill({ status, json: body })
  const thresholds = '**/telemetry/thresholds'

  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry)(\/|$)/.test(url.pathname),
    (route) => json(route, {}, 404),
  )
  await page.route('**/gateway/me', (route) => json(route, { sub: 'u1', accountName: 'Tester' }))
  await page.route('**/tenancy/domains', (route) => json(route, []))
  await page.route('**/tenancy/me/memberships', (route) =>
    json(route, [{ domain: DOMAIN, role: 'business_admin' }]),
  )
  await page.route(`**/twin/buildings/${DOMAIN}`, (route) => json(route, [building]))
  await page.route(`**/twin/building/${BUILDING}`, (route) =>
    route.fulfill({ status: 204, body: '' }),
  )
  await page.route(`${thresholds}/buildings/${BUILDING}`, (route) =>
    json(route, {
      buildingId: BUILDING,
      maxTemperature: limits.building,
      rooms: [{ id: ROOM, maxTemperature: limits.room }],
    }),
  )
  await page.route(`${thresholds}/temperature/buildings/${BUILDING}`, (route) => {
    limits.building = route.request().postDataJSON().max
    return route.fulfill({ status: 204, body: '' })
  })
  await page.route(`${thresholds}/temperature/buildings/${BUILDING}/rooms/${ROOM}`, (route) => {
    limits.room = route.request().postDataJSON().max
    return route.fulfill({ status: 204, body: '' })
  })

  await page.goto('/model')
  const later = page.getByRole('dialog', { name: /alerts/i }).getByRole('button', { name: 'Later' })
  if (await later.isVisible().catch(() => false)) await later.click()
  return limits
}

async function openBuilding(page: Page) {
  await page.getByRole('button', { name: 'Edit', exact: true }).first().click()
  return page.getByRole('dialog', { name: 'Edit building' })
}

async function openRoom(page: Page) {
  await page.getByRole('button', { name: 'Room Alert Threshold', exact: true }).click()
  return page.getByRole('dialog', { name: 'Room Alert Threshold' })
}

test('a new building limit is the one shown when the window opens again', async ({ page }) => {
  await openModel(page)
  const dialog = await openBuilding(page)
  await dialog.getByRole('spinbutton').fill('24')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()

  await openBuilding(page)

  await expect(dialog.getByRole('spinbutton')).toHaveValue('24')
})

test('a new room limit is still shown after visiting another page', async ({ page }) => {
  await openModel(page)
  const dialog = await openRoom(page)
  await dialog.getByRole('spinbutton').fill('22')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()

  await page.getByRole('link', { name: 'Domains' }).click()
  await page.getByRole('link', { name: 'Digital Twin' }).click()
  await openRoom(page)

  await expect(dialog.getByRole('spinbutton')).toHaveValue('22')
})

test('a rename leaves alone the limit a colleague has just set', async ({ page }) => {
  const limits = await openModel(page)
  const dialog = await openBuilding(page)
  limits.building = 24

  await dialog.getByLabel('Building name').fill('Library')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(dialog).toBeHidden()

  expect(limits.building).toBe(24)
})
