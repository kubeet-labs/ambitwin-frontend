import { expect, test } from '@playwright/test'
import type { Page, Route } from '@playwright/test'

/** Saves the backend refuses, with every service stubbed: the page says so and keeps the work. */

const DOMAIN = 'eng.example'
const BUILDING = 'bldg-e2e'

const building = {
  id: BUILDING,
  name: 'Engineering Block',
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
}

const json = (route: Route, body: unknown, status = 200) => route.fulfill({ status, json: body })

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry)(\/|$)/.test(url.pathname),
    (route) => json(route, {}, 404),
  )
  await page.route('**/gateway/me', (route) => json(route, { sub: 'u1', accountName: 'Tester' }))
  await page.route('**/gateway/refresh', (route) => json(route, {}))
  await page.route('**/tenancy/me/memberships', (route) =>
    json(route, [{ domain: DOMAIN, role: 'business_admin' }]),
  )
  await page.route('**/tenancy/domains', (route) => json(route, []))
  await page.route(`**/tenancy/domains/${DOMAIN}/subdomains`, (route) => json(route, []))
  await page.route(`**/twin/buildings/${DOMAIN}`, (route) => json(route, [building]))
})

/** The push-notification prompt opens over the page and would swallow the clicks. */
async function open(page: Page, path: string) {
  await page.goto(path)
  const later = page.getByRole('dialog', { name: /alerts/i }).getByRole('button', { name: 'Later' })
  if (await later.isVisible().catch(() => false)) await later.click()
}

async function createDomain(page: Page, status: number) {
  await page.route('**/tenancy/domains', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status, body: status === 201 ? '{}' : 'refused' })
      : json(route, []),
  )
  await open(page, '/domains')
  await page.getByRole('button', { name: 'Create new domain' }).click()
  const dialog = page.getByRole('dialog', { name: 'Create new domain' })
  await dialog.getByLabel('Domain name').fill('library.example')
  await dialog.getByRole('button', { name: 'Create' }).click()
  return dialog
}

test('a domain name already taken is named as the reason', async ({ page }) => {
  const dialog = await createDomain(page, 409)

  await expect(dialog.getByRole('alert')).toHaveText('A domain with this name already exists.')
  await expect(dialog.getByLabel('Domain name')).toHaveValue('library.example')
})

test('any other refusal to create a domain asks to try again', async ({ page }) => {
  const dialog = await createDomain(page, 500)

  await expect(dialog.getByRole('alert')).toHaveText('The domain could not be created. Try again.')
})

test('a domain that was created never reads as failed when the session refresh is lost', async ({
  page,
}) => {
  await page.route('**/gateway/refresh', (route) => route.abort())

  const dialog = await createDomain(page, 201)

  await expect(dialog).toBeHidden()
})

test('a subdomain refused in the administration panel says why', async ({ page }) => {
  await page.route(`**/tenancy/domains/${DOMAIN}/subdomains`, (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status: 409, body: 'domain name is already taken' })
      : json(route, []),
  )
  await open(page, '/admin-panel')
  await page.getByRole('button', { name: 'Add New Domain' }).click()
  const dialog = page.getByRole('dialog', { name: 'Create new domain' })
  await dialog.getByLabel('Domain name').fill('lab')
  await dialog.getByRole('button', { name: 'Create' }).click()

  await expect(dialog.getByRole('alert')).toHaveText('A domain with this name already exists.')
})

test('columns that were not saved keep the editor open, with a message', async ({ page }) => {
  await page.route(`**/dashboard/preferences/${BUILDING}`, (route) => json(route, {}, 500))
  await open(page, '/dashboards')

  await page.getByRole('button', { name: 'Edit columns' }).click()
  await page.getByRole('button', { name: 'Save' }).click()

  await expect(page.getByRole('alert')).toHaveText('The columns could not be saved. Try again.')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('button', { name: 'Edit columns' }).click()
  await expect(page.getByRole('alert')).toBeHidden()
})

async function renameBuilding(page: Page, renameStatus: number, thresholdStatus: number) {
  await page.route(`**/twin/building/${BUILDING}`, (route) =>
    route.fulfill({ status: renameStatus, body: '' }),
  )
  await page.route(`**/telemetry/thresholds/temperature/buildings/${BUILDING}`, (route) =>
    route.fulfill({ status: thresholdStatus, body: '' }),
  )
  await open(page, '/model')
  await page.getByRole('button', { name: 'Edit', exact: true }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Edit building' })
  await dialog.getByLabel('Building name').fill('Library')
  await dialog.getByRole('spinbutton').fill('24')
  await dialog.getByRole('button', { name: 'Save' }).click()
  return dialog
}

test('a building that was not renamed keeps the form, with a message', async ({ page }) => {
  const dialog = await renameBuilding(page, 500, 204)

  await expect(dialog.getByRole('alert')).toHaveText('The building could not be saved. Try again.')
  await expect(dialog.getByLabel('Building name')).toHaveValue('Library')
})

test('a threshold refused after the rename says only the threshold is missing', async ({
  page,
}) => {
  const dialog = await renameBuilding(page, 204, 500)

  await expect(dialog.getByRole('alert')).toHaveText(
    'The name was saved, but the temperature limit was not. Try again.',
  )
  await expect(dialog.getByRole('spinbutton')).toHaveValue('24')

  // the rename did happen, so closing must not leave the old name in the list
  await page.route(`**/twin/buildings/${DOMAIN}`, (route) =>
    json(route, [{ ...building, name: 'Library' }]),
  )
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('button', { name: 'Library' })).toBeVisible()
})
