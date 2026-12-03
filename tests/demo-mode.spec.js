import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

test.use({ serviceWorkers: 'block' })

// These tests exercise local workflows; external fonts/covers must not gate page loads.
test.beforeEach(async ({ page }) => {
  const image = readFileSync(new URL('../public/pwa-64x64.png', import.meta.url))
  await page.route('https://fonts.googleapis.com/**', route => route.abort())
  await page.route('https://fonts.gstatic.com/**', route => route.abort())
  await page.route('https://neodb.social/m/**', route => route.fulfill({contentType:'image/png',body:image}))
  await page.route('**/api/cover?**', route => route.fulfill({contentType:'image/png',body:image}))
})


test('demo records are isolated, editable, persist across pages and can be exited', async ({ page }) => {
  const personal = [{ id: 'personal', memory: '我的书', category: 'book', occurredAt: new Date().toISOString(), recordedAt: new Date().toISOString(), mark: 'square', placement: { x: 0, y: 0, rotation: 0, scale: 1 } }]
  await page.addInitScript(traces => {
    if (!localStorage.getItem('light-in-midnight-traces')) localStorage.setItem('light-in-midnight-traces', JSON.stringify(traces))
  }, personal)
  await page.goto('/annual?demo=1')
  await expect(page.getByRole('complementary', { name: '演示模式' })).toBeVisible()
  await expect(page.locator('.annual-work')).toHaveCount(6)
  await expect(page.getByLabel('选择年份').locator('option')).toHaveCount(2)
  const initial = await page.evaluate(() => JSON.parse(localStorage.getItem('light-in-midnight-demo-traces')))
  expect(initial).toHaveLength(28)
  await expect(page.getByRole('button', { name: '影视 8 部' })).toBeVisible()
  await expect(page.getByRole('button', { name: '音乐 8 件作品' })).toBeVisible()
  await page.getByRole('button', { name: '设置', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: '退出演示' })).toBeVisible()
  await page.getByRole('button', { name: '重新生成日期' }).click()
  const regenerated = await page.evaluate(() => JSON.parse(localStorage.getItem('light-in-midnight-demo-traces')))
  expect(regenerated[0].id).not.toBe(initial[0].id)
  await page.goto(`/trace/${regenerated[0].id}/edit`)
  await expect(page.getByText('目录封面，联网时加载。', {exact:true})).toBeVisible()
  await page.locator('#trace-memory').fill('修改示例书名')
  await page.getByRole('button', { name: '保存', exact: true }).click()
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('light-in-midnight-demo-traces'))[0].memory)).toBe('修改示例书名')
  await page.getByRole('button', { name: '退出演示' }).click()
  await expect(page.getByRole('complementary', { name: '演示模式' })).not.toBeVisible()
  await expect(page.getByRole('button', { name: '隐藏《我的书》' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('complementary', { name: '演示模式' })).not.toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('light-in-midnight-traces')))).toEqual(personal)
})
