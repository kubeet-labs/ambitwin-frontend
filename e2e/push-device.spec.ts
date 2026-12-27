import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** Web Push device registration at sign-in, with the backend and the push service stubbed. */

const DEVICE = { endpoint: 'https://push.example/device-1', keys: { p256dh: 'p', auth: 'a' } }

/** Opens the app signed in; returns the devices sent to notification. */
async function openApp(page: Page, permission: NotificationPermission): Promise<unknown[]> {
  const registered: unknown[] = []
  await page.addInitScript(
    ({ permission, device }) => {
      Object.defineProperty(Notification, 'permission', { get: () => permission })
      PushManager.prototype.getSubscription = async () =>
        ({
          options: { applicationServerKey: new Uint8Array([1, 2, 3]).buffer },
          toJSON: () => device,
        }) as unknown as PushSubscription
    },
    { permission, device: DEVICE },
  )
  await page.route(
    (url) => /^\/(dashboard|twin|telemetry|tenancy)\//.test(url.pathname),
    (route) => route.fulfill({ json: [] }),
  )
  await page.route('**/notification/preferences**', (route) =>
    route.fulfill({ json: { success: true, accountPreferences: [] } }),
  )
  await page.route('**/notification/public-key', (route) =>
    route.fulfill({ json: { publicVapidKey: 'AQID' } }),
  )
  await page.route('**/notification/subscribe', (route) => {
    registered.push(route.request().postDataJSON().subscription)
    return route.fulfill({ status: 201, json: { success: true } })
  })
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Tester' } }),
  )
  await page.goto('/domains')
  return registered
}

test('a browser already allowed to notify is registered again at sign-in', async ({ page }) => {
  const registered = await openApp(page, 'granted')

  await expect.poll(() => registered).toEqual([DEVICE])
})

test('a browser that was never asked waits for the person to enable it', async ({ page }) => {
  const registered = await openApp(page, 'default')

  await expect(page.getByRole('dialog', { name: 'Enable critical alerts?' })).toBeVisible()
  expect(registered).toEqual([])
})
