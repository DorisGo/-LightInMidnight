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


test('home reading, sessions, completion and annual counts stay connected', async ({page}) => {
  await page.goto('/?demo=1')
  const ongoing = page.locator('.reading-row').first()
  const title = await ongoing.locator('.reading-row__title').textContent()
  await ongoing.getByRole('button', {name:'记录今天',exact:true}).click()
  await expect(ongoing.getByRole('button',{name:'今日已记录'})).toHaveAttribute('aria-pressed','true')
  const before = await page.locator('.record-home__annual').textContent()
  await ongoing.getByRole('button',{name:`完成${title}`,exact:true}).click()
  await expect(page.locator('.reading-row')).toHaveCount(0)
  await expect(page.locator('.record-home__annual')).not.toHaveText(before)
  await page.reload()
  await expect(page.locator('.reading-row')).toHaveCount(0)
  await expect(page.getByRole('heading',{name:'最近记录'})).toHaveCount(0)
  await page.getByRole('button',{name:'查看钟盘',exact:true}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button',{name:'关闭',exact:true}).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.getByRole('button',{name:'回看',exact:true}).click()
  await page.getByRole('tab',{name:'年度',exact:true}).click()
  await expect(page.locator('.star-map')).toBeVisible()
  await page.getByRole('button',{name:'设置',exact:true}).click()
  await page.getByRole('radio',{name:'深色',exact:true}).click()
  await page.goto('/annual')
  await expect(page.getByLabel('选择年份')).toHaveCSS('color-scheme','dark')
})

test('new record can be saved from home and reopened in review', async ({page}) => {
  await page.route('**/api/search**', r=>r.abort())
  await page.goto('/')
  await page.getByRole('button',{name:'新增',exact:true}).click()
  const dialog = page.getByRole('dialog',{name:'新增记录',exact:true})
  await expect(dialog).toBeVisible()
  await dialog.getByRole('textbox').fill('周末散步')
  await dialog.getByRole('textbox').press('Enter')
  await dialog.getByRole('button',{name:'保存记录',exact:true}).click()
  await expect(dialog).not.toBeVisible()
  await page.getByRole('button',{name:'回看',exact:true}).click()
  await page.getByRole('tab',{name:'月份',exact:true}).click()
  await page.locator('.timeline-item').filter({hasText:'周末散步'}).click()
  await expect(page.getByRole('dialog',{name:'周末散步',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'编辑记录',exact:true}).click()
  await page.locator('#trace-memory').fill('周末散步与咖啡')
  await page.getByRole('button',{name:'保存',exact:true}).click()
  await page.getByRole('tab',{name:'月份',exact:true}).click()
  await expect(page.locator('.timeline-item').filter({hasText:'周末散步与咖啡'})).toBeVisible()
})

test('large Roman dial and night-sky records open details with keyboard', async ({page}) => {
  const today=new Date(), yesterday=new Date(today);yesterday.setDate(today.getDate()-1)
  const placement={x:0,y:0,rotation:0,scale:1}
  const traces=[
    {id:'sky-moment',memory:'夜间散步',category:'other',occurredAt:today.toISOString(),recordedAt:today.toISOString(),mark:'star',placement},
    {id:'sky-book',memory:'在读书籍',category:'book',occurredAt:yesterday.toISOString(),recordedAt:yesterday.toISOString(),mark:'square',placement,span:{status:'ongoing',endedAt:null,sessions:[]}},
  ]
  await page.addInitScript(traces=>localStorage.setItem('light-in-midnight-traces',JSON.stringify(traces)),traces)
  await page.goto('/')
  const clock=page.locator('.record-home__clock')
  expect((await clock.boundingBox()).width).toBeGreaterThanOrEqual(260)
  await expect(clock.getByText('XXIV',{exact:true})).toBeVisible()
  await expect(clock.getByText('XII',{exact:true})).toBeVisible()
  const point=clock.getByRole('button',{name:'夜间散步',exact:true})
  await point.focus();await point.press('Enter')
  await expect(page.getByRole('dialog',{name:'夜间散步',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'关闭',exact:true}).click()
  const homeWidth=(await clock.locator('svg.record-dial').boundingBox()).width
  await page.getByRole('button',{name:'查看钟盘',exact:true}).click()
  const expanded=page.getByRole('dialog',{name:'钟盘',exact:true})
  expect((await expanded.locator('svg.record-dial').boundingBox()).width).toBeGreaterThan(homeWidth)
  await expect(expanded.locator('.record-clock-dialog__records')).toContainText('夜间散步')
  await page.getByRole('button',{name:'关闭',exact:true}).click()
  await page.getByRole('button',{name:'回看',exact:true}).click()
  await page.getByRole('tab',{name:'年度',exact:true}).click()
  await expect(page.locator('.star-map__month')).toHaveText(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'])
  const star=page.locator('.star-map').getByRole('button',{name:'夜间散步',exact:true})
  await star.focus();await star.press('Enter')
  await expect(page.getByRole('dialog',{name:'夜间散步',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'关闭',exact:true}).click()
  const arc=page.locator('.star-map').getByRole('button',{name:'在读书籍',exact:true})
  await arc.focus();await arc.press('Space')
  await expect(page.getByRole('dialog',{name:'在读书籍',exact:true})).toBeVisible()
})
