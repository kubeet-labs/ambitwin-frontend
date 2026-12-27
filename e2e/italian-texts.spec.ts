import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

/** Texts that reached Italian readers in English, with the backend stubbed. */

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const catalog = JSON.parse(read('../contracts/metric-contract.json'))
const rotatedPlan = read('../src/utils/administration/floorplan/__fixtures__/transformed-plan.svg')
const planWithoutNames =
  '<svg xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="10" height="10"/></svg>'

const building = {
  id: 'b1',
  name: 'Sede',
  domains: ['eng'],
  rooms: [
    {
      id: 'r1',
      name: 'Aula 1',
      capacity: 20,
      position: { x: 0, y: 2, z: 0 },
      dimensions: { width: 8, height: 4, depth: 6 },
    },
  ],
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('locale', 'it'))
})

async function signIn(page: Page) {
  await page.route(
    (url) => /^\/(notification|telemetry|tenancy|twin)\//.test(url.pathname),
    (route) => route.fulfill({ json: [] }),
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Tester' } }),
  )
  await page.route('**/tenancy/me/memberships', (route) =>
    route.fulfill({ json: [{ domain: 'eng', role: 'business_admin' }] }),
  )
}

async function uploadPlan(page: Page, svg: string, catalogStatus = 200) {
  await signIn(page)
  await page.route('**/telemetry/contracts', (route) =>
    route.fulfill({ status: catalogStatus, json: catalog }),
  )
  await page.goto('/admin-panel')
  await page.getByRole('button', { name: 'Registra un edificio' }).click()
  await page.getByRole('button', { name: /Piante SVG/ }).click()
  await page.locator('input[accept=".svg,.dxf,.pdf"]').setInputFiles({
    name: 'piano.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(svg),
  })
  await page.getByRole('button', { name: /^Usa 1/ }).click()
}

/** The push-notification prompt opens over the sidebar and would swallow the clicks. */
async function dismissAlertsPrompt(page: Page) {
  const later = page.getByRole('button', { name: 'Più tardi' })
  if (await later.isVisible().catch(() => false)) await later.click()
}

const form = (page: Page) => page.getByRole('dialog', { name: 'Registra Edificio' })

test('the password field is called Password', async ({ page }) => {
  await page.route('**/gateway/me', (route) => route.fulfill({ status: 401, body: '' }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Accedi' }).first().click()

  await expect(page.getByRole('dialog').getByLabel('Password', { exact: true })).toBeVisible()
})

test('every device telemetry lists has an Italian name', async ({ page }) => {
  await signIn(page)
  await page.route('**/twin/buildings/eng', (route) => route.fulfill({ json: [building] }))
  await page.route('**/telemetry/devices', (route) =>
    route.fulfill({
      json: {
        devices: [
          { kind: 'router', label: 'Router', metrics: [] },
          { kind: 'temperature', label: 'Thermostat', metrics: [] },
          { kind: 'air_quality', label: 'Air quality station', metrics: [] },
          { kind: 'people_count', label: 'People counter', metrics: [] },
        ],
      },
    }),
  )
  await page.goto('/model')
  await dismissAlertsPrompt(page)
  await page.getByRole('button', { name: 'Modifica sensori' }).click()
  await page.getByRole('button', { name: 'Aggiungi sensore', exact: true }).click()

  for (const name of ['Router', 'Termostato', 'Stazione qualità aria', 'Contapersone']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
  }
})

test('a plan without rooms is refused in Italian', async ({ page }) => {
  await uploadPlan(page, planWithoutNames)

  await expect(form(page).getByRole('alert')).toHaveText(
    'Nessuna stanza trovata: nel disegno nessuna forma ha un nome.',
  )
})

test('the skipped parts of a plan are listed in Italian, with their floor', async ({ page }) => {
  await uploadPlan(page, rotatedPlan)

  await expect(form(page).getByRole('listitem')).toHaveText(
    'Piano 0: 1 forma ignorata: con la trasformazione "rotate" non si può ricavare una stanza dritta.',
  )
})

test('missing thresholds are not blamed on the plan', async ({ page }) => {
  await uploadPlan(page, rotatedPlan, 500)

  await expect(form(page).getByRole('alert')).toHaveText(
    'Impossibile caricare le soglie di allarme. Riprova.',
  )
})
