import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** The members of a domain in the administration page, with the backend stubbed. */

const { page: firstPage } = JSON.parse(
  readFileSync(new URL('../contracts/domain-members.json', import.meta.url), 'utf8'),
)
const [ada, deletedAccount] = firstPage.members
const leo = {
  accountId: 'leo-id',
  name: 'Leo Bianchi',
  email: 'leo@acme.io',
  role: 'business_staff',
  joinedAt: '2026-10-09T10:00:00Z',
}
const DOMAIN = 'eng.example'

// Narrower than the two columns: the list opens in a window.
test.use({ viewport: { width: 1024, height: 768 } })

/** Signs Ada in and returns what the app asked: the offsets read and the accounts removed. */
async function openAdministration(
  page: Page,
  { role = 'business_admin', removeStatus = 204 } = {},
) {
  const asked = { offsets: [] as string[], removed: [] as string[] }
  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry)\//.test(url.pathname),
    (route) => route.fulfill({ json: {} }),
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: ada.accountId, accountName: ada.name } }),
  )
  await page.route('**/tenancy/me/memberships', (route) =>
    route.fulfill({ json: [{ domain: DOMAIN, role }] }),
  )
  await page.route('**/tenancy/domains/*/subdomains', (route) => route.fulfill({ json: [] }))
  await page.route(`**/gateway/domains/${DOMAIN}/members?*`, (route) => {
    const offset = new URL(route.request().url()).searchParams.get('offset')!
    asked.offsets.push(offset)
    return route.fulfill({
      json: offset === '0' ? firstPage : { members: [leo], hasMore: false },
    })
  })
  await page.route(`**/tenancy/domains/${DOMAIN}/members/*`, (route) => {
    asked.removed.push(route.request().url().split('/').at(-1)!)
    return route.fulfill({ status: removeStatus, body: '' })
  })
  await page.goto('/admin-panel')
  await expect(page.getByText(DOMAIN)).toBeVisible()
  return asked
}

const membersButton = (page: Page) => page.getByRole('button', { name: `Members of ${DOMAIN}` })
const list = (page: Page) => page.getByRole('dialog', { name: 'Members' })
const row = (page: Page, name: string) => list(page).getByRole('listitem').filter({ hasText: name })

test('an administrator reads who is in the domain, a page at a time', async ({ page }) => {
  const asked = await openAdministration(page)
  await membersButton(page).click()

  await expect(row(page, 'Ada Lovelace')).toContainText('ada@acme.io')
  await expect(row(page, 'Ada Lovelace')).toContainText('Org. Administrator')
  await expect(row(page, 'Ada Lovelace')).toContainText('Sep 14, 2026')
  await expect(row(page, 'Deleted account')).toContainText('Member')
  await list(page).getByRole('button', { name: 'Show more' }).click()

  await expect(row(page, 'Leo Bianchi')).toBeFocused()
  await expect(list(page).getByRole('button', { name: 'Show more' })).toBeHidden()
  expect(asked.offsets).toEqual(['0', '2'])
})

test('staff, whom the backend refuses, do not see the button', async ({ page }) => {
  await openAdministration(page, { role: 'business_staff' })

  await expect(page.getByRole('button', { name: 'Register a building' })).toBeVisible()
  await expect(membersButton(page)).toBeHidden()
})

test('a list that fails to load says so and can be asked again', async ({ page }) => {
  await openAdministration(page)
  const path = `**/gateway/domains/${DOMAIN}/members?*`
  await page.route(path, (route) => route.fulfill({ status: 503, body: 'no keycloak' }))
  await membersButton(page).click()
  await expect(list(page).getByRole('alert')).toContainText('The members could not be loaded.')

  await page.unroute(path)
  await page.route(path, (route) => route.fulfill({ json: { members: [ada], hasMore: false } }))
  await list(page).getByRole('button', { name: 'Retry' }).click()

  await expect(row(page, 'Ada Lovelace')).toBeVisible()
  await expect(list(page).getByRole('alert')).toBeHidden()
})

test('closing the list gives the focus back to its button', async ({ page }) => {
  await openAdministration(page)
  await membersButton(page).click()
  await expect(list(page)).toBeFocused()

  await page.keyboard.press('Escape')

  await expect(list(page)).toBeHidden()
  await expect(membersButton(page)).toBeFocused()
})

const confirmation = (page: Page, name: string) =>
  page.getByRole('dialog', { name: `Remove ${name} from ${DOMAIN}?` })

async function remove(page: Page, name: string) {
  await row(page, name)
    .getByRole('button', { name: `Remove ${name}` })
    .click()
  await confirmation(page, name).getByRole('button', { name: 'Remove' }).click()
}

test('a removed person leaves the list, and the next page starts one earlier', async ({ page }) => {
  const asked = await openAdministration(page)
  await membersButton(page).click()
  await expect(row(page, 'Ada Lovelace').getByRole('button')).toBeHidden()

  await remove(page, 'Deleted account')

  await expect(row(page, 'Deleted account')).toBeHidden()
  await expect(row(page, 'Ada Lovelace')).toBeFocused()
  await expect(list(page).getByRole('status')).toHaveText('Deleted account was removed.')
  expect(asked.removed).toEqual([deletedAccount.accountId])
  await list(page).getByRole('button', { name: 'Show more' }).click()
  await expect(row(page, 'Leo Bianchi')).toBeVisible()
  expect(asked.offsets).toEqual(['0', '1'])
})

test('refusing the question removes nobody and keeps the list open', async ({ page }) => {
  const asked = await openAdministration(page)
  await membersButton(page).click()
  const removeButton = row(page, 'Deleted account').getByRole('button')

  await removeButton.click()
  await expect(confirmation(page, 'Deleted account')).toBeFocused()
  await page.keyboard.press('Escape')

  await expect(confirmation(page, 'Deleted account')).toBeHidden()
  await expect(removeButton).toBeFocused()
  expect(asked.removed).toEqual([])
})

for (const [removeStatus, message] of [
  [409, 'Deleted account is the last administrator of eng.example and cannot be removed.'],
  [403, 'You cannot remove Deleted account: only an administrator of at least the same role can.'],
  [500, 'Deleted account could not be removed. Try again.'],
] as const) {
  test(`a removal refused with ${removeStatus} says why and keeps the person`, async ({ page }) => {
    await openAdministration(page, { removeStatus })
    await membersButton(page).click()

    await remove(page, 'Deleted account')

    await expect(list(page).getByRole('alert')).toHaveText(message)
    await expect(row(page, 'Deleted account')).toBeVisible()
  })
}

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  const panel = (page: Page) => page.getByRole('region', { name: `Members of ${DOMAIN}` })
  const selectDomain = (page: Page) =>
    page.getByRole('button', { name: new RegExp(`^${DOMAIN}`) }).click()

  test('selecting a domain lists its members beside it, in a box that scrolls', async ({
    page,
  }) => {
    await openAdministration(page)
    const crowd = Array.from({ length: 50 }, (_, index) => ({
      ...leo,
      accountId: `member-${index}`,
      name: `Member ${index}.`,
    }))
    await page.route(`**/gateway/domains/${DOMAIN}/members?*`, (route) =>
      route.fulfill({ json: { members: crowd, hasMore: false } }),
    )
    await expect(membersButton(page)).toBeHidden()

    await selectDomain(page)

    await expect(panel(page).getByRole('listitem')).toHaveCount(50)
    expect((await panel(page).boundingBox())!.height).toBeLessThan(550)
    const last = panel(page).getByRole('button', { name: 'Remove Member 49.' })
    await expect(last).not.toBeInViewport()
    await last.scrollIntoViewIfNeeded()
    await expect(last).toBeInViewport()
    await expect(page.getByRole('heading', { name: 'Administrator Panel' })).toBeInViewport()
  })

  test('a person is removed from the box too', async ({ page }) => {
    const asked = await openAdministration(page)
    await selectDomain(page)

    await panel(page).getByRole('button', { name: 'Remove Deleted account' }).click()
    await confirmation(page, 'Deleted account').getByRole('button', { name: 'Remove' }).click()

    await expect(panel(page).getByText('Deleted account', { exact: true })).toBeHidden()
    expect(asked.removed).toEqual([deletedAccount.accountId])
  })

  test('staff can invite but do not see the box', async ({ page }) => {
    await openAdministration(page, { role: 'business_staff' })

    await selectDomain(page)

    await expect(page.getByRole('button', { name: 'Create code' })).toBeVisible()
    await expect(panel(page)).toBeHidden()
  })
})
