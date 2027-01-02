import { expect, test } from '@playwright/test'
import type { Page, Route, WebSocketRoute } from '@playwright/test'

/** The bell, with notification and the live socket stubbed: alerts survive a reload. */

test.use({ timezoneId: 'UTC' })

const HOT_LAB = {
  id: '1-0',
  type: 'danger',
  title: 'Temperature Alert - Science Hall',
  message: 'Science Hall : Lab 2 Temperature is 31.4 °C (above maximum)',
  timestamp: '2026-01-02T07:50:00.000Z',
  domainName: 'eng',
  metric: 'temperature',
  breachId: 'lab-2',
  since: '2026-01-02T03:00:00.000Z',
}
const STILL_HOT = {
  ...HOT_LAB,
  id: '2-0',
  message: 'Science Hall : Lab 2 Temperature is 31.9 °C (above maximum)',
  timestamp: '2026-01-02T07:55:00.000Z',
}
const COLD_ATTIC = {
  ...HOT_LAB,
  id: '3-0',
  message: 'Science Hall : Attic Temperature is 9 °C (below minimum)',
  timestamp: '2026-01-02T08:10:00.000Z',
  breachId: 'attic',
  since: '2026-01-02T08:10:00.000Z',
}

interface Backend {
  seenUntil: string | null
  /** Replaces the answer of GET /notification/alerts. */
  answerAlerts?: (route: Route) => Promise<void>
  send: (alert: object) => void
}

async function signIn(page: Page): Promise<Backend> {
  let live: WebSocketRoute | undefined
  const backend: Backend = {
    seenUntil: null,
    send: (alert) => live!.send(`42${JSON.stringify(['notification', alert])}`),
  }
  await page.clock.setFixedTime('2026-01-02T08:15:00.000Z')
  await page.route(
    (url) => /^\/(dashboard|twin|telemetry|tenancy)\//.test(url.pathname),
    (route) => route.fulfill({ json: [] }),
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Ada' } }),
  )
  await page.route('**/notification/preferences', (route) => {
    const preferences = [{ notificationType: 'temperature', isSubscribed: true }]
    return route.fulfill({
      json: { accountPreferences: [{ domainName: 'eng', preferences }] },
    })
  })
  await page.route('**/notification/alerts', (route) =>
    backend.answerAlerts
      ? backend.answerAlerts(route)
      : route.fulfill({ json: { alerts: [HOT_LAB], seenUntil: backend.seenUntil } }),
  )
  await page.route('**/notification/alerts/seen', (route) => {
    backend.seenUntil = '2026-01-02T08:00:00.000Z'
    return route.fulfill({ status: 204 })
  })
  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage((message) => {
      if (message !== '40') return
      ws.send('40{"sid":"s"}')
      live = ws
    })
    ws.send('0{"sid":"e","upgrades":[],"pingInterval":25000,"pingTimeout":20000}')
  })
  return backend
}

const bell = (page: Page) => page.getByRole('button', { name: /^(Notifications|Notifiche)$/ })
const rows = (page: Page) => page.getByRole('menu').getByText(/Science Hall : /)

/** Waits for the live dot: a live alert needs the socket up. */
async function openBell(page: Page) {
  await bell(page).click()
  await expect(page.getByRole('menu').getByText('Live')).toBeVisible()
}

test('an alert sent while the app was closed is in the bell, with its start and its last message', async ({
  page,
}) => {
  await signIn(page)
  await page.goto('/domains')
  await expect(bell(page).getByText('1')).toBeVisible()

  await openBell(page)

  await expect(rows(page)).toHaveText([HOT_LAB.message])
  await expect(page.getByText(/Since 03:00.* last alert 07:50/)).toBeVisible()
})

test('the row reads in Italian too, with the day of a breach that began yesterday', async ({
  page,
}) => {
  const backend = await signIn(page)
  const alerts = [{ ...HOT_LAB, since: '2026-01-01T23:00:00.000Z' }]
  backend.answerAlerts = (route) => route.fulfill({ json: { alerts, seenUntil: null } })
  await page.addInitScript(() => localStorage.setItem('locale', 'it'))
  await page.goto('/domains')

  await openBell(page)

  await expect(page.getByText('Inizio 1 gen, 23:00 · ultimo avviso 07:50')).toBeVisible()
})

test('a breach that goes on stays one row, and does not turn unread again after a reload', async ({
  page,
}) => {
  const backend = await signIn(page)
  await page.goto('/domains')
  await openBell(page)
  await expect(rows(page)).toHaveText([HOT_LAB.message])
  await expect(bell(page).getByText('1')).toBeHidden()
  await page.reload()
  await openBell(page)
  await expect(rows(page)).toHaveText([HOT_LAB.message])
  await page.keyboard.press('Escape')

  backend.send(STILL_HOT)
  backend.send(COLD_ATTIC)

  await expect(bell(page).getByText('1')).toBeVisible()
  await openBell(page)
  await expect(rows(page)).toHaveText([COLD_ATTIC.message, STILL_HOT.message])
})

test('live alerts still arrive when the list cannot be loaded', async ({ page }) => {
  const backend = await signIn(page)
  backend.answerAlerts = (route) => route.fulfill({ status: 503, body: 'down' })
  await page.goto('/domains')
  await openBell(page)
  await expect(rows(page)).toHaveCount(0)

  backend.send(COLD_ATTIC)

  await expect(rows(page)).toHaveText([COLD_ATTIC.message])
})

test('a list that answers after the logout stays out of the bell', async ({ page }) => {
  const backend = await signIn(page)
  let answer = () => {}
  const loggedOut = new Promise<void>((resolve) => (answer = resolve))
  backend.answerAlerts = async (route) => {
    await loggedOut
    await route.fulfill({ json: { alerts: [HOT_LAB], seenUntil: null } })
  }
  await page.route('**/gateway/logout', (route) => route.fulfill({ status: 204 }))
  await page.route('**/gateway/login', (route) => route.fulfill({ json: {} }))
  const asked = page.waitForRequest('**/notification/alerts')
  await page.goto('/domains')
  await asked

  await page.getByRole('button', { name: 'Ada' }).click()
  await page.getByText('Logout').click()
  await expect(page.getByRole('button', { name: 'Ada' })).toBeHidden()
  const answered = page.waitForResponse('**/notification/alerts')
  answer()
  await answered

  backend.answerAlerts = (route) => route.fulfill({ json: { alerts: [], seenUntil: null } })
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u2', accountName: 'Bruno' } }),
  )
  await page.getByRole('button', { name: 'Login' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Welcome Back!' })
  await dialog.getByLabel('Username').fill('bruno')
  await dialog.getByLabel('Password').fill('a long enough password')
  await dialog.getByRole('button', { name: 'Login' }).click()
  await expect(page.getByRole('button', { name: 'Bruno' })).toBeVisible()
  await openBell(page)
  await expect(rows(page)).toHaveCount(0)
})
