import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** Joining and leaving a domain, with tenancy stubbed: the browser asks first, for private domains too. */

const membership = (domain: string) => ({ domain, role: 'business_admin' })

/** Returns the domains tenancy was asked to remove the caller from. */
async function openDomains(page: Page): Promise<string[]> {
  const left: string[] = []
  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry)\//.test(url.pathname),
    (route) => route.fulfill({ json: {} }),
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Tester' } }),
  )
  await page.route('**/tenancy/domains', (route) =>
    route.fulfill({
      json: [{ id: '1', name: 'public.example', displayName: 'Public', isPublic: true }],
    }),
  )
  await page.route('**/tenancy/me/memberships', (route) =>
    route.fulfill({
      json: ['public.example', 'private.example']
        .filter((domain) => !left.includes(domain))
        .map(membership),
    }),
  )
  await page.route('**/tenancy/domains/*/members/u1', (route) => {
    left.push(route.request().url().split('/').at(-3)!)
    return route.fulfill({ status: 204, body: '' })
  })
  await page.goto('/domains')
  return left
}

const leaveButton = (page: Page, domain: string) =>
  page.getByRole('row', { name: domain }).getByRole('button', { name: 'Leave' })

test('a private domain can be left, after a question about the code', async ({ page }) => {
  const left = await openDomains(page)
  const dialog = page.getByRole('dialog', { name: 'Leave private.example?' })

  await leaveButton(page, 'private.example').click()
  await expect(dialog).toContainText('new code')
  expect(left).toEqual([])
  await dialog.getByRole('button', { name: 'Leave' }).click()

  await expect(page.getByRole('row', { name: 'private.example' })).toBeHidden()
  expect(left).toEqual(['private.example'])
})

test('refusing the question keeps the membership', async ({ page }) => {
  const left = await openDomains(page)
  const dialog = page.getByRole('dialog', { name: 'Leave public.example?' })

  await leaveButton(page, 'public.example').click()
  await dialog.getByRole('button', { name: 'Cancel' }).click()

  await expect(dialog).toBeHidden()
  await expect(leaveButton(page, 'public.example')).toBeVisible()
  expect(left).toEqual([])
})

test('going back closes the question', async ({ page }) => {
  await openDomains(page)
  await page.getByRole('link', { name: 'Administrator Panel' }).first().click()
  await page.getByRole('link', { name: 'Domains' }).first().click()
  await leaveButton(page, 'public.example').click()
  await expect(page.getByRole('dialog', { name: 'Leave public.example?' })).toBeVisible()

  await page.goBack()

  await expect(page).toHaveURL(/admin-panel$/)
  await expect(page.getByRole('dialog', { name: 'Leave public.example?' })).toBeHidden()
})

test('a leave tenancy refuses says so and keeps the membership', async ({ page }) => {
  await openDomains(page)
  await page.route('**/tenancy/domains/*/members/u1', (route) =>
    route.fulfill({ status: 500, body: 'internal error' }),
  )

  await leaveButton(page, 'public.example').click()
  await page.getByRole('dialog').getByRole('button', { name: 'Leave' }).click()

  await expect(page.getByText('You could not leave public.example. Try again.')).toBeVisible()
  await expect(leaveButton(page, 'public.example')).toBeVisible()
})

test('a join tenancy refuses says so', async ({ page }) => {
  await openDomains(page)
  await page.route('**/tenancy/me/memberships', (route) => route.fulfill({ json: [] }))
  await page.route('**/tenancy/domains/*/join', (route) =>
    route.fulfill({ status: 500, body: 'internal error' }),
  )
  await page.reload()

  await page
    .getByRole('row', { name: 'public.example' })
    .getByRole('button', { name: 'Join' })
    .click()

  await expect(page.getByText('You could not join public.example. Try again.')).toBeVisible()
})
