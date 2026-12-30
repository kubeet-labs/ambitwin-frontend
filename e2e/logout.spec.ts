import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** Leaving a shared browser, with the backend stubbed: the next person finds nothing of the last. */

const ALERT = {
  id: 'n1',
  type: 'danger',
  title: 'Too hot',
  message: 'Room 101 is at 31 °C',
  timestamp: '2026-01-01T10:00:00Z',
  domainName: 'eng.example',
}

/** Opens the app as Anna, with one alert in the bell and push switched on. */
async function openAsAnna(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(Notification, 'permission', { get: () => 'granted' })
    PushManager.prototype.getSubscription = async () =>
      ({
        options: { applicationServerKey: new Uint8Array([1, 2, 3]).buffer },
        toJSON: () => ({}),
        unsubscribe: async () => (document.documentElement.dataset.push = 'off'),
      }) as unknown as PushSubscription
  })
  await page.route(
    (url) => /^\/(dashboard|twin|telemetry|tenancy)\//.test(url.pathname),
    (route) => route.fulfill({ json: [] }),
  )
  await page.route('**/notification/**', (route) =>
    route.fulfill({ json: { accountPreferences: [], publicVapidKey: 'AQID' } }),
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Anna' } }),
  )
  let sent = false
  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage((message) => {
      if (message !== '40') return
      ws.send('40{"sid":"s"}')
      if (!sent) ws.send(`42${JSON.stringify(['notification', ALERT])}`)
      sent = true
    })
    ws.send('0{"sid":"e","upgrades":[],"pingInterval":25000,"pingTimeout":20000}')
  })
  await page.goto('/domains')
  await page.getByRole('button', { name: 'Notifications' }).click()
  await expect(page.getByText(ALERT.message)).toBeVisible()
  await page.keyboard.press('Escape')
}

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Anna' }).click()
  await page.getByText('Logout').click()
}

test('the next person finds an empty bell, and push is off', async ({ page }) => {
  await openAsAnna(page)
  await page.route('**/gateway/logout', (route) => route.fulfill({ status: 204 }))
  await page.route('**/gateway/login', (route) => route.fulfill({ json: {} }))

  await logout(page)
  await expect(page.getByRole('button', { name: 'Anna' })).toBeHidden()
  await expect(page.locator('html')).toHaveAttribute('data-push', 'off')

  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u2', accountName: 'Bruno' } }),
  )
  await page.getByRole('button', { name: 'Login' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Welcome Back!' })
  await dialog.getByLabel('Username').fill('bruno')
  await dialog.getByLabel('Password').fill('a long enough password')
  await dialog.getByRole('button', { name: 'Login' }).click()
  await expect(page.getByRole('button', { name: 'Bruno' })).toBeVisible()
  await page.getByRole('button', { name: 'Notifications' }).click()
  await expect(page.getByText(ALERT.message)).toBeHidden()
})

test('a logout that never reached the server still signs out the page, and says so', async ({
  page,
}) => {
  await openAsAnna(page)
  await page.route('**/gateway/logout', (route) => route.abort())

  await logout(page)

  await expect(page.getByRole('alert')).toContainText('may still be signed in')
  await expect(page.getByRole('button', { name: 'Anna' })).toBeHidden()
})
