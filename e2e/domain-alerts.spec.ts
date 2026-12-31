import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** Alert switches on the Domains page, with the backend stubbed: every member has them. */

/** Returns the preference updates sent to notification. */
async function openDomains(page: Page, updateStatus = 200): Promise<unknown[]> {
  const updates: unknown[] = []
  await page.route(
    (url) => /^\/(dashboard|twin|telemetry)\//.test(url.pathname),
    (route) => route.fulfill({ json: {} }),
  )
  await page.route('**/notification/preferences', (route) => {
    if (route.request().method() === 'POST') {
      updates.push(route.request().postDataJSON())
      if (updateStatus !== 200) return route.fulfill({ status: updateStatus, json: {} })
    }
    const preferences = [{ notificationType: 'temperature', isSubscribed: true }]
    return route.fulfill({
      json: { success: true, accountPreferences: [{ domainName: 'joined.example', preferences }] },
    })
  })
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Tester' } }),
  )
  await page.route('**/tenancy/domains', (route) =>
    route.fulfill({
      json: ['joined.example', 'other.example'].map((name) => ({
        id: name,
        name,
        displayName: name,
        isPublic: true,
      })),
    }),
  )
  await page.route('**/tenancy/me/memberships', (route) =>
    route.fulfill({ json: [{ domain: 'joined.example', role: 'standard_customer' }] }),
  )
  await page.goto('/domains')
  return updates
}

const bell = (page: Page, domain: string) =>
  page.getByRole('row', { name: domain }).getByRole('button', { name: /Alert settings/ })

test('a Member turns on an alert for their domain', async ({ page }) => {
  const updates = await openDomains(page)

  await bell(page, 'joined.example').click()
  const dialog = page.getByRole('dialog', { name: 'Alerts for joined.example' })
  await dialog.getByRole('switch', { name: 'CO2 alerts' }).click()

  await expect(dialog.getByRole('switch', { name: 'CO2 alerts' })).toBeChecked()
  expect(updates).toEqual([
    { accountName: 'Tester', domainName: 'joined.example', type: 'co2', enabled: true },
  ])
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(bell(page, 'joined.example')).toHaveAccessibleName('Alert settings · 2 of 5 on')
})

test('an alert that was not saved stays off, with a message', async ({ page }) => {
  await openDomains(page, 500)

  await bell(page, 'joined.example').click()
  const dialog = page.getByRole('dialog', { name: 'Alerts for joined.example' })
  await dialog.getByRole('switch', { name: 'CO2 alerts' }).click()

  await expect(dialog.getByRole('alert')).toHaveText('The alert could not be changed. Try again.')
  await expect(dialog.getByRole('switch', { name: 'CO2 alerts' })).not.toBeChecked()
})

test('a domain the person has not joined has no alert switches', async ({ page }) => {
  await openDomains(page)

  await expect(bell(page, 'joined.example')).toBeVisible()
  await expect(bell(page, 'other.example')).toBeHidden()
})
