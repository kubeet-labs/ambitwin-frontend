import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** Inviting to a domain, with tenancy stubbed: a code grants a role, so none is made unasked. */

const DOMAIN = 'eng.example'

/** Opens the panel with the domain selected and returns the roles tenancy made codes for. */
async function selectDomain(page: Page, status = 201): Promise<string[]> {
  const made: string[] = []
  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry)\//.test(url.pathname),
    (route) => route.fulfill({ json: {} }),
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Tester' } }),
  )
  await page.route('**/tenancy/me/memberships', (route) =>
    route.fulfill({ json: [{ domain: DOMAIN, role: 'business_admin' }] }),
  )
  await page.route('**/tenancy/domains/*/subdomains', (route) => route.fulfill({ json: [] }))
  await page.route('**/gateway/domains/*/members?*', (route) =>
    route.fulfill({ json: { members: [], hasMore: false } }),
  )
  await page.route(`**/tenancy/domains/${DOMAIN}/invite-codes`, (route) => {
    const { role } = route.request().postDataJSON()
    made.push(role)
    return status === 201
      ? route.fulfill({
          status,
          json: { code: `code-${made.length}-${role}`, role, expiresAt: '2030-01-01T00:00:00Z' },
        })
      : route.fulfill({ status, body: 'refused' })
  })
  await page.goto('/admin-panel')
  await page.getByRole('button', { name: /^eng\.example/ }).click()
  return made
}

const createCode = (page: Page) => page.getByRole('button', { name: 'Create code' })

test('selecting a domain makes no code, and the first one made is for a Member', async ({
  page,
}) => {
  const made = await selectDomain(page)

  await expect(createCode(page)).toBeVisible()
  expect(made).toEqual([])
  await createCode(page).click()

  await expect(page.getByText('code-1-standard_customer')).toBeVisible()
  await expect(page.getByRole('img', { name: `Invite QR code for ${DOMAIN}` })).toBeVisible()
  expect(made).toEqual(['standard_customer'])
})

test('choosing another role takes the code of the first one off the screen', async ({ page }) => {
  const made = await selectDomain(page)
  await createCode(page).click()
  await expect(page.getByText('code-1-standard_customer')).toBeVisible()

  await page.getByRole('radio', { name: 'Org. Staff' }).click()

  await expect(page.getByText('code-1-standard_customer')).toBeHidden()
  await createCode(page).click()
  await expect(page.getByText('code-2-business_staff')).toBeVisible()
  expect(made).toEqual(['standard_customer', 'business_staff'])
})

test('the code can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await selectDomain(page)
  await createCode(page).click()

  await page.getByRole('button', { name: 'Copy' }).click()

  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('code-1-standard_customer')
})

test('someone who may not invite reads who can', async ({ page }) => {
  await selectDomain(page, 403)
  await createCode(page).click()

  await expect(page.getByRole('alert')).toHaveText(
    'Only an Org. Administrator of this domain can invite people.',
  )
})

test('a code that was not created says so', async ({ page }) => {
  await selectDomain(page, 500)
  await createCode(page).click()

  await expect(page.getByRole('alert')).toHaveText('The code could not be created. Try again.')
})
