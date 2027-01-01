import { expect, test } from '@playwright/test'

/** Deleting a chat, with the chat service stubbed: the app asks first. */
test('a chat is deleted only after the question', async ({ page }) => {
  const deleted: string[] = []
  const chat = { _id: 'c1', title: 'Free rooms', messages: [], createdAt: '', updatedAt: '' }
  await page.route(
    (url) => /^\/(notification|dashboard|twin|telemetry|tenancy)\//.test(url.pathname),
    (route) => route.fulfill({ json: [] }),
  )
  await page.route('**/gateway/me', (route) =>
    route.fulfill({ json: { sub: 'u1', accountName: 'Tester' } }),
  )
  await page.route('**/chat/conversations', (route) =>
    route.fulfill({ json: { conversations: [chat] } }),
  )
  await page.route('**/chat/conversations/c1', (route) => {
    if (route.request().method() !== 'DELETE') return route.fulfill({ json: chat })
    deleted.push('c1')
    return route.fulfill({ status: 204, body: '' })
  })
  await page.goto('/domains')
  await page.getByRole('button', { name: 'Open assistant' }).click()
  await expect(page.getByLabel('Conversation')).toHaveValue('c1')
  const question = page.getByRole('dialog', { name: 'Delete this chat permanently?' })
  const remove = page.getByRole('button', { name: 'Delete chat' })

  await remove.click()
  await question.getByRole('button', { name: 'Cancel' }).click()
  await expect(question).toBeHidden()
  expect(deleted).toEqual([])

  await remove.click()
  await question.getByRole('button', { name: 'Delete chat' }).click()
  await expect.poll(() => deleted).toEqual(['c1'])
})
