import { expect, test } from '@playwright/test'
import type { Page, Route } from '@playwright/test'

/** Lists the backend fails to send, with every service stubbed: the page says so and asks again. */

const building = (id: string, name: string, domain: string) => ({
  id,
  name,
  domains: [domain],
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

/** Refuses the route until `recover` is called. */
async function failing(page: Page, url: string, body: unknown) {
  let down = true
  await page.route(url, (route) => (down ? json(route, {}, 503) : json(route, body)))
  return { recover: () => (down = false) }
}

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry)(\/|$)/.test(url.pathname),
    (route) => json(route, {}, 404),
  )
  await page.route('**/gateway/me', (route) => json(route, { sub: 'u1', accountName: 'Tester' }))
  await page.route('**/tenancy/domains', (route) => json(route, []))
  await page.route('**/tenancy/domains/*/subdomains', (route) => json(route, []))
  await page.route('**/gateway/domains/*/members?*', (route) =>
    json(route, { members: [], hasMore: false }),
  )
  await page.route('**/tenancy/me/memberships', (route) =>
    json(route, [
      { domain: 'eng', role: 'business_admin' },
      { domain: 'law', role: 'business_admin' },
    ]),
  )
  await page.route('**/twin/buildings/eng', (route) =>
    json(route, [building('b1', 'Engineering Block', 'eng')]),
  )
  await page.route('**/twin/buildings/law', (route) =>
    json(route, [building('b2', 'Law Block', 'law')]),
  )
})

async function open(page: Page, path: string) {
  await page.goto(path)
  const later = page.getByRole('dialog', { name: /alerts/i }).getByRole('button', { name: 'Later' })
  if (await later.isVisible().catch(() => false)) await later.click()
}

const retry = (page: Page) => page.getByRole('alert').getByRole('button', { name: 'Retry' })
const buildingNames = (page: Page) => page.getByRole('combobox').first().getByRole('option')

test('the dashboard keeps the buildings it has, and Retry brings the missing ones', async ({
  page,
}) => {
  const law = await failing(page, '**/twin/buildings/law', [building('b2', 'Law Block', 'law')])
  await open(page, '/dashboards')

  await expect(page.getByRole('alert')).toContainText('Not all buildings could be loaded.')
  await expect(buildingNames(page)).toHaveText(['Engineering Block'])
  law.recover()
  await retry(page).click()

  await expect(buildingNames(page)).toHaveText(['Engineering Block', 'Law Block'])
  await expect(page.getByRole('alert')).toBeHidden()
})

test('the next page asks again for memberships that failed', async ({ page }) => {
  const memberships = await failing(page, '**/tenancy/me/memberships', [
    { domain: 'eng', role: 'business_admin' },
  ])
  await open(page, '/model')
  await expect(page.getByRole('alert')).toContainText('Not all buildings could be loaded.')
  await expect(page.getByText('No buildings found')).toBeHidden()

  memberships.recover()
  await page.getByRole('link', { name: 'Dashboard' }).first().click()

  await expect(buildingNames(page)).toHaveText(['Engineering Block'])
})

test('the domains page brings back the domains with Retry', async ({ page }) => {
  const domains = await failing(page, '**/tenancy/domains', [
    { id: 'pub', name: 'pub.example', displayName: 'pub.example', isPublic: true },
  ])
  await open(page, '/domains')

  await expect(page.getByRole('alert')).toContainText('Not all domains could be loaded.')
  await expect(page.getByRole('row', { name: /eng/ })).toBeVisible()
  domains.recover()
  await retry(page).click()

  await expect(page.getByRole('row', { name: /pub\.example/ })).toBeVisible()
  await expect(page.getByRole('alert')).toBeHidden()
})

test('the administration panel brings back the subdomains with Retry', async ({ page }) => {
  const subdomains = await failing(page, '**/tenancy/domains/eng/subdomains', [{ name: 'lab.eng' }])
  await open(page, '/admin-panel')

  await expect(page.getByRole('alert')).toContainText('Not all domains could be loaded.')
  subdomains.recover()
  await retry(page).click()

  await page.getByRole('button', { name: /^eng/ }).click()
  await expect(page.getByText('lab', { exact: true })).toBeVisible()
  await expect(page.getByRole('alert')).toBeHidden()
})
