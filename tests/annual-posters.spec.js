import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test.use({ serviceWorkers: 'block' })
const day = (year, month = 6, date = 1) => new Date(year, month - 1, date, 12).toISOString()
const makeTrace = (id, overrides = {}) => ({ id, memory: `作品 ${id}`, category: 'movie', occurredAt: day(2026), recordedAt: day(2026), mark: 'target', placement: { x: 0, y: 0, rotation: 0, scale: 1 }, ...overrides })

async function seed(page, traces, localCover = false) {
  await page.goto('/')
  await page.evaluate(async ({ traces, localCover }) => {
    localStorage.setItem('light-in-midnight-traces', JSON.stringify(traces))
    if (localCover) {
      const canvas = document.createElement('canvas')
      canvas.width = 60
      canvas.height = 80
      const context = canvas.getContext('2d')
      context.fillStyle = 'rgb(240,38,60)'
      context.fillRect(0, 0, 60, 80)
      const blob = await new Promise(resolve => canvas.toBlob(resolve))
      const bytes = await blob.arrayBuffer()
      const db = await new Promise(resolve => {
        const request = indexedDB.open('light-in-midnight-images', 1)
        request.onupgradeneeded = () => request.result.createObjectStore('images')
        request.onsuccess = () => resolve(request.result)
      })
      await new Promise((resolve, reject) => {
        const tx = db.transaction('images', 'readwrite')
        tx.objectStore('images').put({ bytes, type: 'image/png' }, 'test-cover')
        tx.oncomplete = resolve
        tx.onerror = reject
      })
      db.close()
    }
  }, { traces, localCover })
  await page.goto('/annual')
}

async function expectPng(page, testInfo, filename) {
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: /保存.*PNG/ }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe(filename)
  const path = testInfo.outputPath(filename)
  await file.saveAs(path)
  const data = await readFile(path)
  expect([...data.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  expect(data.readUInt32BE(16)).toBe(1080)
  expect(data.readUInt32BE(20)).toBeGreaterThan(600)
}

test('annual collections, selection and offline local-cover PNG export', async ({ page, context }, testInfo) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await seed(page, [
    makeTrace('跨年阅读', { category: 'book', cover: 'local-image:test-cover', occurredAt: day(2025, 12, 1), span: { status: 'finished', endedAt: day(2026, 1, 2), sessions: [] } }),
    makeTrace('无封面书籍', { category: 'book' }),
    makeTrace('还在读', { category: 'book', span: { status: 'ongoing', endedAt: null, sessions: [] } }),
    makeTrace('重复观看', { source: { provider: 'neodb', id: 'same' } }),
    makeTrace('又看一次', { source: { provider: 'neodb', id: 'same' } }),
    makeTrace('音乐', { category: 'music' }),
  ], true)
  await expect(page.getByRole('button', { name: '书籍 2 本' })).toBeVisible()
  await expect(page.getByRole('button', { name: '影视 1 部' })).toBeVisible()
  await expect(page.getByRole('button', { name: '音乐 1 件作品' })).toBeVisible()
  await expect(page.getByText('已选 2 / 2 件')).toBeVisible()
  await expect(page.locator('.annual-work__month').first()).toHaveText('jan')
  await page.getByRole('button', { name: '隐藏《作品 无封面书籍》' }).click()
  await expect(page.getByText('已选 1 / 2 件')).toBeVisible()
  await context.setOffline(true)
  await page.getByRole('button', { name: '预览并导出' }).click()
  const poster = page.locator('.poster-dialog__image')
  await expect(poster).toBeVisible()
  const pixels = await poster.evaluate(async image => {
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    return [...ctx.getImageData(90, 390, 1, 1).data]
  })
  expect(pixels).toEqual([240, 38, 60, 255])
  await expectPng(page, testInfo, 'LightInMidnight-2026-book.png')
  await page.getByRole('button', { name: '关闭', exact: true }).click()
  await page.getByRole('button', { name: '加入《作品 无封面书籍》' }).click()
  await page.getByRole('button', { name: '预览并导出' }).click()
  await expect(page.getByText('1 个封面缺失或无法用于导出', { exact: false })).toBeVisible()
  await expectPng(page, testInfo, 'LightInMidnight-2026-book.png')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByRole('button', { name: '预览并导出' })).toBeFocused()
  expect(errors).toEqual([])
})

test('large film collections keep all works and export consecutive pages', async ({ page }, testInfo) => {
  await seed(page, Array.from({ length: 49 }, (_, i) => makeTrace(String(i).padStart(2, '0'))))
  await page.getByRole('button', { name: '影视 49 部' }).click()
  await expect(page.locator('.annual-gallery--movie')).toBeVisible()
  await page.getByRole('button', { name: '预览并导出' }).click()
  await expect(page.locator('.poster-dialog__image')).toBeVisible()
  await expect(page.getByText('共 49 件作品 · 2 张海报', { exact: false })).toBeVisible()
  await expect(page.getByRole('button', { name: '上一张海报' })).toBeDisabled()
  await expectPng(page, testInfo, 'LightInMidnight-2026-movie-1.png')
  await page.getByRole('button', { name: '下一张海报' }).click()
  await expect(page.locator('.poster-dialog__image')).toHaveAttribute('alt', /第 2 张，共 2 张/)
  await expect(page.getByRole('button', { name: '下一张海报' })).toBeDisabled()
  await expectPng(page, testInfo, 'LightInMidnight-2026-movie-2.png')
})

test('year switching, music style and empty states fit narrow phones', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await seed(page, [makeTrace('专辑', { category: 'music', occurredAt: day(2025) })])
  await expect(page.getByRole('button', { name: '预览并导出' })).toBeDisabled()
  await page.getByLabel('选择年份').selectOption('2025')
  await page.getByRole('button', { name: '音乐 1 件作品' }).click()
  await expect(page.locator('.annual-gallery--music')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '取消全选' }).click()
  await expect(page.getByRole('button', { name: '预览并导出' })).toBeDisabled()
  await page.getByRole('button', { name: '全选', exact: true }).click()
  await page.getByRole('button', { name: '预览并导出' }).click()
  await expect(page.locator('.poster-dialog__image')).toBeVisible()
  await expectPng(page, testInfo, 'LightInMidnight-2025-music.png')
  await page.getByRole('button', { name: '关闭', exact: true }).click()
  await page.getByRole('button', { name: '‹ 返回首页' }).click()
  await page.locator('.record-home__annual').click()
  await expect(page.getByRole('heading', { name: '年度收藏', exact: true })).toBeVisible()
})


test('cover size and full-year overview fit all books without changing poster dimensions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await seed(page, Array.from({ length: 80 }, (_, i) => makeTrace(String(i), { category: 'book' })))
  const size = page.getByLabel('封面大小', { exact: true })
  await expect(size).not.toBeVisible()
  await page.getByRole('button', { name: '视图设置', exact: true }).click()
  await size.focus()
  await size.press('Home')
  expect(await page.locator('.annual-gallery').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(8)
  await page.getByRole('button', { name: '一屏显示', exact: true }).click()
  const overview = page.getByRole('dialog', { name: /2026 书籍.*80 本/ })
  await expect(overview).toBeVisible()
  await expect(overview.locator('.annual-work')).toHaveCount(80)
  await expect.poll(() => page.locator('.annual-overview__stage').evaluate(el => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  const overviewSize = page.getByLabel('总览封面大小')
  await expect(overviewSize).not.toBeVisible()
  await overview.getByRole('button', { name: '视图设置', exact: true }).click()
  await overviewSize.focus()
  await overviewSize.press('End')
  await page.getByRole('button', { name: '适应一屏', exact: true }).click()
  await expect.poll(() => page.locator('.annual-overview__stage').evaluate(el => el.scrollHeight <= el.clientHeight + 1)).toBe(true)
  await page.getByRole('button', { name: '关闭', exact: true }).click()
  await expect(page.getByRole('button', { name: '视图设置', exact: true })).toBeFocused()
  await page.getByRole('button', { name: '预览并导出' }).click()
  const image = page.locator('.poster-dialog__image')
  await expect(image).toBeVisible()
  await expect.poll(() => image.evaluate(el => el.naturalWidth)).toBe(1080)
})
