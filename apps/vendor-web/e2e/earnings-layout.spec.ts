import { fileURLToPath } from 'node:url'
import { tutorialWallet } from './fixtures/tutorial-finance'
import { expectPortalCardDesign } from './fixtures/card-design'
import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Layout evidence for Earnings: cards with their calculation lines, the product list and the top sellers.
// Every API call is mocked with realistic values so the review needs no backend.
const days = Array.from({ length: 15 }, (_, index) => new Date(Date.UTC(2026, 9, 2 + index)).toISOString().slice(0, 10))
const wave = (scale: number) => days.map((_, index) => (index % 5 === 3 ? scale * 2 : index % 4 === 0 ? 0 : Math.round(scale * ((index * 7) % 5) / 4)))
const figures = {
  commercial_sales_centavos: wave(25000), online_collections_centavos: wave(25000), online_refunds_centavos: days.map(() => 0), buyer_processing_fees_centavos: wave(600),
  physical_collections_centavos: days.map(() => 0), earned_commission_centavos: days.map(() => 0),
}
const delivery = 42825
const products = [
  ['Portland Cement Type I 40kg', 'Cement and Concrete', 'CEM-40', 6, 53000], ['Deformed Steel Bar 10mm × 6m', 'Steel and Rebar', 'RB-10', 4, 31275], ['Concrete Hollow Block 4"', 'Masonry', null, 3, 17200],
  ['Marine Plywood 3/4" 4×8', 'Lumber and Wood', 'PLY-34', 2, 12850], ['Washed Sand (per cu.m.)', 'Aggregates', null, 2, 9400], ['GI Tie Wire #16', 'Steel and Rebar', 'GI-16', 1, 5400],
  ['Roofing Nails 2.5"', 'Hardware', null, 1, 3100], ['PVC Pipe 2" × 3m', 'Plumbing', 'PVC-2', 1, 2750], ['Common Wire Nails 3"', 'Hardware', null, 1, 2300], ['Cement Mixer Rental', 'Equipment', null, 1, 1800],
  ['Sandpaper 80 grit', 'Hardware', null, 1, 900], ['Paint Brush 4"', 'Paint', null, 1, 650],
].map(([name, category, sku, orders, value], index) => ({ listing_id: `0192a000-0000-7000-8000-0000000000${String(index + 10)}`, name, category, sku, orders, value_centavos: value, vat_centavos: Math.round(Number(value) * 12 / 112), delivery_centavos: index === 0 ? delivery : 0, total_centavos: Number(value) + (index === 0 ? delivery : 0) }))
const productValue = products.reduce((sum, item) => sum + item.value_centavos, 0)
const earnings = {
  demo: true, environment: 'TEST', notice: 'Internal Operational Report — Not a Tax Invoice. Cash receipts do not equal taxable income; this does not replace your books or BIR returns.',
  commercial_sales_centavos: productValue + delivery, included_vat_centavos: 9177, online_collections_centavos: productValue + delivery, online_refunds_centavos: 73272, buyer_processing_fees_centavos: 3397,
  physical_collections_centavos: 0,
  earned_commission_centavos: 0, estimated_commission_centavos: 2000, unpaid_statements_centavos: 0,
  breakdown: {
    sales: { orders: 14, materials_before_discount_centavos: productValue + 5000, vendor_discounts_centavos: 5000, materials_after_discount_centavos: productValue, delivery_centavos: delivery, refunds_centavos: 0 },
    online: { payments: 15, principal_paid_centavos: productValue + delivery + 71000, refunded_principal_centavos: 71000 },
    physical: { records: 0, cash_on_delivery_centavos: 0, in_store_centavos: 0 },
  },
  products: { total: products.length, truncated: false, items: products },
  trend: { granularity: 'DAY', timezone: 'Asia/Manila', from: days[0], to: days.at(-1), days: days.length, points: days.map((date, index) => ({ date, ...Object.fromEntries(Object.entries(figures).map(([key, values]) => [key, values[index]])) })), previous: null },
}

const previousTotals = {
  commercial_sales_centavos: Math.round(earnings.commercial_sales_centavos / 1.124),
  online_collections_centavos: Math.round(earnings.online_collections_centavos / 0.968),
  online_refunds_centavos: 0, buyer_processing_fees_centavos: 0, physical_collections_centavos: 0,
  earned_commission_centavos: 0,
}
const previous = { from: '2026-09-17', to: '2026-10-01', totals: previousTotals,
  change_percent: { commercial_sales_centavos: 12.4, online_collections_centavos: -3.2, online_refunds_centavos: null, buyer_processing_fees_centavos: null, physical_collections_centavos: null,
    earned_commission_centavos: null } }

async function mock(page: Page, { singleProduct = false, longChannels = false } = {}) {
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname
    let data: unknown = {}
    if (path.endsWith('/profile')) data = { id: 'review', full_name: 'Store Owner', account_type: 'VENDOR', account_status: 'ACTIVE', role: 'OWNER' }
    else if (path.endsWith('/onboarding')) data = { step_completion: [], requirements: [], drafts: [], sections: {}, lock_version: 1, organization: { store_name: 'Sample Supply', lock_version: 1 }, welcome_required: false,
      permissions: ['portal.earnings', 'portal.wallet', 'portal.products', 'catalog.manage', 'finance.view'], verification: { status: 'APPROVED' }, setup: { status: 'COMPLETED' },
      activation: { status: 'ACTIVE', marketplace_discoverability_status: 'DISCOVERABLE', readiness: { ready: true, blockers: [] } } }
    else if (path.endsWith('/auth/csrf')) data = { csrf_token: 'review-csrf-token' }
    else if (path.endsWith('/vendor/finance/transactions')) data = []
    else if (path.endsWith('/vendor/finance/xendit-wallet')) data = tutorialWallet
    else if (path.endsWith('/vendor/finance/earnings')) data = { ...earnings, ...(singleProduct ? { products: { total: 1, truncated: false, items: [{ ...products[0], orders: 14, value_centavos: productValue, delivery_centavos: delivery, total_centavos: productValue + delivery }] } } : {}), trend: { ...earnings.trend, previous: new URL(route.request().url()).searchParams.has('from') ? previous : null } }
    else if (path.endsWith('/vendor/finance')) data = {
      xendit_connection: { status: 'CONNECTED_TEST', label: 'Connected — TEST', environment: 'TEST', account_contract: 'XENDIT_ACCOUNTS_V2', payment_api: 'XENDIT_PAYMENT_SESSIONS', last_reconciled_at: '2026-10-16T04:00:00Z', note: 'TEST connection from Store Setup. No live funds or production readiness.' },
      online_channels: { fee_note: 'E-wallet transaction fees use the configured DEMO rate.', channels: [
        { code: 'GCASH', display_name: 'GCash', available: true, refund_supported: true, rate_label: '2.3% + VAT on fee' },
        { code: 'MAYA', display_name: 'Maya', available: true, refund_supported: true, rate_label: '1.8% + VAT on fee' },
        { code: 'CARDS', display_name: 'Cards', available: true, refund_supported: true, rate_label: '3.2% + ₱10 + VAT on fee' },
        { code: 'QRPH', display_name: 'QR Ph', available: false, refund_supported: false, unavailable_reason: 'REFUND_ROUTE_UNAVAILABLE', rate_label: '0%' },
        ...(longChannels ? Array.from({ length: 6 }, (_, index) => ({ code: `SAMPLE_${index}`, display_name: `Sample payment channel ${index + 1}`, available: false, refund_supported: false, unavailable_reason: 'REFUND_ROUTE_UNAVAILABLE', rate_label: '0%' })) : []),
      ] }, notices: [],
    }
    else if (path.endsWith('/notifications/unread-count')) data = { count: 0 }
    await route.fulfill({ json: { data, meta: { last_page: 1 }, errors: [] } })
  })
}

async function capture(page: Page, name: string) {
  await expectPortalCardDesign(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal page scroll').toBe(true)
  const directory = fileURLToPath(new URL('../../../.tmp/analytics-review/earnings', import.meta.url))
  mkdirSync(directory, { recursive: true })
  // The portal scrolls inside its shell, so the evidence grows the viewport to the content height for one capture.
  const viewport = page.viewportSize()!
  const height = await page.evaluate(() => Math.max(...[...document.querySelectorAll('*')].map(element => element.scrollHeight)))
  await page.setViewportSize({ width: viewport.width, height: Math.min(9000, Math.max(viewport.height, height)) })
  await page.screenshot({ path: resolve(directory, `${viewport.width}-${name}.png`), fullPage: true })
  await page.setViewportSize(viewport)
}

test('Online payment channels move from Finance overview to Xendit Wallet', async ({ page }) => {
  await mock(page)
  await page.goto('/finance?from=2026-10-02&to=2026-10-16')
  await expect(page.getByRole('region', { name: 'Sales and collections', exact: true })).toBeVisible()
  const summary = page.getByRole('region', { name: 'At a glance', exact: true })
  await expect(summary).toHaveAttribute('data-density', 'compact')
  await expect(page.getByRole('tab', { name: 'Xendit & payment channels' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Xendit connection', exact: true })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Online payment channels' })).toHaveCount(0)
  await expect(summary.getByText('Balance', { exact: true })).toHaveCount(0)
  for (const name of ['Earnings calculation', 'Online collections calculation', 'Physical collections calculation']) await expect(page.getByRole('table', { name })).toBeVisible()
  await expect(page.getByRole('table', { name: 'Estimated remittance calculation' })).toHaveCount(0)
  await expect(page.getByText('View financial calculations', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Fees and deductions', { exact: true })).toHaveCount(0)
  await expect(page.getByLabel(/Chart details for/)).toHaveCount(0)
  await capture(page, 'finance-overview')
  const summaryBox = (await summary.boundingBox())!
  const metrics = await summary.locator(':scope > dl').all()
  const metricBoxes = await Promise.all(metrics.map(metric => metric.boundingBox()))
  const lastMetric = metricBoxes.at(-1)!
  expect(lastMetric!.x + lastMetric!.width, 'the summary has no unused fourth column').toBeCloseTo(summaryBox.x + summaryBox.width - 13, 0)
  if (summaryBox.width >= 600) {
    for (const box of metricBoxes) expect(box!.y, 'all three metrics share a row').toBeCloseTo(metricBoxes[0]!.y, 0)
  }
  await page.getByRole('tab', { name: 'Xendit Wallet', exact: true }).click()
  await expect(page).toHaveURL(/from=2026-10-02&to=2026-10-16&section=xendit/)
  const connection = page.getByRole('region', { name: 'Xendit Wallet', exact: true })
  await expect(connection.getByText('Xendit balance', { exact: true })).toBeVisible()
  await expect(connection.getByText('₱1,570.25', { exact: true })).toBeVisible()
  const months = page.getByRole('list', { name: 'Earnings for all months of 2026' })
  await expect(months.getByRole('listitem')).toHaveCount(12)
  const channels = page.getByRole('region', { name: 'Online payment channels', exact: true })
  await expect(channels).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Online payment channels', exact: true })).toHaveCount(1)
  const channelsBox = (await channels.boundingBox())!
  const connectionBox = (await connection.boundingBox())!
  expect(channelsBox.y, 'channels follow the Xendit revenue and connection panel').toBeGreaterThanOrEqual(connectionBox.y + connectionBox.height)
  expect(channelsBox.width, 'channels use the full Xendit report width').toBeCloseTo(connectionBox.width, 0)
  const channelList = page.getByRole('list', { name: 'Configured online channels' })
  const channelRows = await channelList.locator(':scope > li').all()
  if (channelsBox.width >= 600) {
    const first = (await channelRows[0]!.boundingBox())!
    const second = (await channelRows[1]!.boundingBox())!
    expect(second.x, 'channels use compact columns on wider screens').toBeGreaterThan(first.x + first.width)
    expect(second.y).toBeCloseTo(first.y, 0)
  }

  await expect(page.getByRole('heading', { name: 'Payment breakdown', exact: true })).toHaveCount(0)
  await expect(page.getByRole('combobox', { name: 'Earnings year' })).toBeVisible()
  await expect(connection.getByRole('link', { name: 'Manage connection' })).toHaveAttribute('href', '/onboarding/setup')
  await capture(page, 'xendit-wallet')
})

test('Legacy Earnings URLs retain period, comparisons, chart tables and the combined layout', async ({ page }) => {
  await mock(page)
  await page.goto('/finance/earnings?from=2026-10-02&to=2026-10-16')
  const summary = page.getByRole('region', { name: 'At a glance', exact: true })
  const heading = summary.getByRole('heading', { name: 'Sales overview' })
  const period = summary.getByText('Oct 2 – Oct 16', { exact: true })
  await expect(period).toBeVisible()
  if (page.viewportSize()!.width >= 768) {
    const titleBox = (await heading.boundingBox())!
    const periodBox = (await period.boundingBox())!
    expect(periodBox.x).toBeGreaterThan(titleBox.x + titleBox.width)
    expect(Math.abs(periodBox.y - titleBox.y)).toBeLessThan(8)
  }
  for (const value of ['+12.4%', '-3.2%', 'No comparison']) await expect(summary.getByText(value, { exact: true })).toBeVisible()
  const sales = page.getByRole('region', { name: 'Sales and collections', exact: true })
  await expect(sales.getByText('View as table', { exact: true })).toHaveCount(0)
  const accessibleTable = sales.getByRole('table', { name: 'Sales and collections per day' })
  await expect(accessibleTable.locator('..')).toHaveClass('sr-only')
  await expect(page.getByRole('heading', { name: 'Xendit connection', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Export PDF' })).toBeEnabled()
  await capture(page, 'earnings-trends')
})

test('finance preserves the original product card and separates each product row horizontally', async ({ page }) => {
  await mock(page, { singleProduct: true, longChannels: true })
  await page.goto('/finance')
  const product = page.getByRole('region', { name: 'Product sales value', exact: true })
  await expect(product).toBeVisible()
  await expect(page.getByText('Unpaid commission statements:', { exact: false })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'View statements', exact: true })).toHaveCount(0)
  for (const name of ['Deductions and commission', 'Deductions and fees']) await expect(page.getByRole('region', { name, exact: true })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Xendit Wallet', exact: true })).toHaveCount(0)
  const main = (await page.locator('.mp-finance-main').boundingBox())!
  let bottom: number | undefined
  for (const [chart, calculation] of [['Sales and collections', 'Financial calculations']]) {
    const chartBox = (await page.getByRole('region', { name: chart, exact: true }).boundingBox())!
    const calculationBox = (await page.getByRole('region', { name: calculation, exact: true }).boundingBox())!
    expect(chartBox.x).toBeCloseTo(main.x, 0)
    if (bottom !== undefined) expect(chartBox.y - bottom, 'report pairs retain the shared 12px gap').toBeCloseTo(12, 0)
    if (main.width >= 900) {
      expect(calculationBox.y, 'the chart and its calculation share a row').toBeCloseTo(chartBox.y, 0)
      expect(calculationBox.x - chartBox.x - chartBox.width, 'paired cards have a 12px gap').toBeCloseTo(12, 0)
      expect(calculationBox.height, 'paired cards align at the bottom').toBeCloseTo(chartBox.height, 0)
      expect(calculationBox.x + calculationBox.width).toBeCloseTo(main.x + main.width, 0)
    } else {
      expect(calculationBox.x).toBeCloseTo(main.x, 0)
      expect(calculationBox.y - chartBox.y - chartBox.height, 'narrow screens stack each pair in reading order').toBeCloseTo(12, 0)
      expect(calculationBox.width).toBeCloseTo(main.width, 0)
    }
    bottom = calculationBox.y + calculationBox.height
  }
  const productBox = (await product.boundingBox())!
  expect(productBox.y - bottom!, 'product sales follow the report pair with a 12px gap').toBeCloseTo(12, 0)
  expect(productBox.x).toBeCloseTo(main.x, 0)
  expect(productBox.width).toBeCloseTo(main.width, 0)
  const graph = page.getByRole('region', { name: 'Sales and collections', exact: true })
  await expect(graph.getByText('View as table', { exact: true })).toHaveCount(0)
  const graphBody = (await graph.locator('.mp-dashboard-panel-body').boundingBox())!
  const plot = (await graph.locator('.mp-trend-frame > svg').boundingBox())!
  expect(plot.height, 'the graph fills the available card height').toBeGreaterThan(176)
  expect(graphBody.y + graphBody.height - plot.y - plot.height, 'the graph ends at the card padding').toBeLessThanOrEqual(24)
  const listing = product.getByRole('table', { name: 'Product sales value', exact: true })
  await expect(product.getByLabel('Product sales value reconciliation')).toBeVisible()
  await expect(listing.locator('tfoot')).toHaveCount(0)
  await expect(listing.getByRole('row', { name: /^Delivery fees|^Product subtotal|^Overall total/ })).toHaveCount(0)
  const row = listing.getByRole('row', { name: /Portland Cement Type I 40kg/ })
  await expect(row).toHaveCount(1)
  const priceColumn = listing.getByRole('columnheader', { name: 'Product prices', exact: true })
  const deliveryColumn = listing.getByRole('columnheader', { name: 'Delivery fee', exact: true })
  const totalColumn = listing.getByRole('columnheader', { name: 'Total', exact: true })
  const priceBox = (await priceColumn.boundingBox())!
  const deliveryBox = (await deliveryColumn.boundingBox())!
  const totalBox = (await totalColumn.boundingBox())!
  expect(totalBox.y, 'product prices, delivery and total share one header row').toBeCloseTo(priceBox.y, 0)
  expect(deliveryBox.y).toBeCloseTo(priceBox.y, 0)
  expect(deliveryBox.x).toBeGreaterThan(priceBox.x)
  expect(totalBox.x).toBeGreaterThan(deliveryBox.x)
  const peso = (centavos: number) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(centavos / 100)
  await expect(row.getByRole('cell').nth(2)).toHaveText(peso(productValue))
  await expect(row.getByRole('cell').nth(3)).toHaveText(peso(delivery))
  await expect(row.getByRole('cell').nth(4)).toHaveText(peso(productValue + delivery))
  await expect(page.getByRole('region', { name: 'How these figures are calculated', exact: true })).toHaveCount(0)
  await capture(page, 'finance-no-gaps')
})

test('each figure opens dashboard-style calculation help without moving its card', async ({ page }) => {
  await mock(page)
  await page.goto('/finance')
  const summary = page.getByRole('region', { name: 'At a glance', exact: true })
  await expect(summary).toBeVisible()
  const height = (await summary.boundingBox())!.height
  for (const title of ['Earnings', 'Online collections', 'Physical collections']) {
    const trigger = summary.getByRole('button', { name: `How this is calculated: ${title}`, exact: true })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: title, exact: true })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('How this is calculated', { exact: true })).toBeVisible()
    const box = (await dialog.boundingBox())!
    const viewport = page.viewportSize()!
    expect(box.x).toBeGreaterThanOrEqual(12)
    expect(box.y).toBeGreaterThanOrEqual(12)
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width - 12)
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height - 12)
    expect((await summary.boundingBox())!.height).toBeCloseTo(height, 0)
    if (title === 'Earnings') {
      const directory = fileURLToPath(new URL('../../../.tmp/analytics-review/earnings', import.meta.url))
      mkdirSync(directory, { recursive: true })
      await page.screenshot({ path: resolve(directory, `${viewport.width}-calculation-help.png`) })
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  }
  const breakdown = page.getByLabel('Earnings summary', { exact: true })
  await breakdown.getByRole('button', { name: 'How this is calculated: Online collections', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Online collections', exact: true })).toContainText('original payment date')
  await page.getByRole('button', { name: 'Close calculation explanation' }).click()
  await page.getByRole('region', { name: 'Product sales value', exact: true }).getByRole('button', { name: 'How this is calculated: Product sales value', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Product sales value', exact: true })).toContainText('Product sales value + delivery − completed refunds = earnings')
  await page.getByRole('heading', { name: 'Product sales value', exact: true }).first().click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
