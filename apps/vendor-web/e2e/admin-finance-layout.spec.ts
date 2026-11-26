import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { marketplacePaymentsFixture } from '../../admin-web/src/test/marketplace-payments-fixture'
import { geoDashboardFixture } from '../../admin-web/src/test/geo-dashboard-fixture'
import { FinanceKpisToJSON, GeoDashboardToJSON } from '@materyalph/api-client-ts'

const adminUrl = process.env.ADMIN_FINANCE_PREVIEW_URL ?? 'http://127.0.0.1:4174'

async function mockFinance(page: Page, payments = false, invoice: { state?: 'PAID' | 'DRAFT' | 'VOIDED'; readOnly?: boolean } = {}) {
  let walletReads = 0
  const statement = { id: '019d0000-0000-7000-8000-000000000001', reference: 'SAMPLE-STMT-202610-ABCD1234', vendor_name: 'BuildSphere Construction Supply', state: 'ISSUED', overdue: false,
    tax_breakdown: { commission_exclusive_centavos: 44645, vat_centavos: 5357, total_inclusive_centavos: 50002 },
    period_start: '2026-10-01', period_end: '2026-10-31', issued_on: '2026-11-01', due_on: '2026-11-15', charges_centavos: 52002, credits_centavos: 2000, paid_centavos: 0, outstanding_centavos: 50002, disputed_held_centavos: 0, lock_version: 1, sample_notice: 'SAMPLE / TEST', invoice_heading: 'Platform service invoice', invoice_message: '', email: { total: 1, sent: 1, failed: 0, queued: 0, blocked: 0 } }
  if (invoice.state) Object.assign(statement, { state: invoice.state, outstanding_centavos: 0, paid_centavos: invoice.state === 'PAID' ? 50002 : 0 })
  if (invoice.state === 'DRAFT') Object.assign(statement, { issued_on: '', due_on: '' })
  const writes: { body: Record<string, unknown>; key: string | undefined }[] = []
  await page.route('**/api/v1/**', async route => {
    const url = new URL(route.request().url())
    const path = url.pathname
    let data: unknown = []
    if (path.endsWith('/profile')) data = { id: 'finance-review', full_name: 'Finance Reviewer', account_type: 'ADMIN', account_status: 'ACTIVE', role: 'ADMIN_SUPERADMIN' }
    else if (path.endsWith('/auth/csrf')) data = { csrf_token: 'synthetic-finance-review' }
    else if (path.endsWith('/notifications/unread-count')) data = { count: 0 }
    else if (path.endsWith('/geo-analytics')) data = GeoDashboardToJSON(geoDashboardFixture())
    else if (path.endsWith('/geo-analytics/boundaries')) data = { type: 'FeatureCollection', features: [], missing_codes: [] }
    else if (path.endsWith('/admin/finance/xendit-wallet')) data = { environment: 'TEST', currency: 'PHP', balance_status: 'AVAILABLE', balance_centavos: ++walletReads === 1 ? 7073882 : 7074000, balance_checked_at: '2026-11-25T00:00:00Z', balance_error_code: null }
    else if (path.endsWith('/admin/finance/kpis') && payments) data = FinanceKpisToJSON(marketplacePaymentsFixture())
    else if (path.endsWith('/admin/finance/kpis')) data = { label: 'Recorded transactions', scenario: 'SAMPLE / TEST commission records.', period: { from: url.searchParams.get('from'), to: url.searchParams.get('to') }, commerce: [], counts: { draft_statements: 1, pending_commission_credits: 2 },
      finance: Object.entries({ earned_commission: 52002, fee_credits: 2000, refundable_credits: 4500, net_commission: 50002, fee_vat: 0, platform_revenue: 50002, processing_expense: 1050, net_platform_earnings: 48952, collected: 30000, refunded_commissions: 1000, net_collected: 29000, receivables: 21002, overdue: 5000, billed: 50002 }).map(([key, value]) => ({ key, label: key, value_centavos: value, definition: key })),
      trend_granularity: 'DAY', trend: [{ period: '2026-10-20', earned_centavos: 52002, credits_centavos: 0, collected_centavos: 0, refunded_centavos: 0, net_earnings_centavos: 50952, gmv_centavos: 0, buyer_payments_centavos: 0, buyer_refunds_centavos: 0 }, { period: '2026-10-21', earned_centavos: 0, credits_centavos: 2000, collected_centavos: 30000, refunded_centavos: 1000, net_earnings_centavos: -2000, gmv_centavos: 0, buyer_payments_centavos: 0, buyer_refunds_centavos: 0 }] }
    else if (path.endsWith('/commission-policies')) data = { current: { id: statement.id, version: 1, commission_basis_points: 200, rate_label: '2.00%', effective_from: '2026-10-01T00:00:00Z', status: 'CURRENT', terms_version: 2, terms_content: 'Versioned TEST commission terms.' }, latest_version: 1, can_manage: !invoice.readOnly, can_export: !invoice.readOnly, min_notice_days: 30, eligible_vendor_count: 128, versions: [] }
    else if (path.endsWith('/statements')) data = [statement]
    else if (path.endsWith('/statements/'+statement.id)) data = { ...statement, can_export: !invoice.readOnly, can_resend: !invoice.readOnly, issuance_origin: 'SYSTEM', issued_at: '2026-11-01T00:05:00+08:00', rate_breakdown: [{ rate_label: '2.00%', basis_centavos: 2600100, commission_centavos: 52002 }], lines: { items: [], meta: {} }, payments: { items: [], meta: {} }, emails: [{ id: 'email-1', type: 'STATEMENT_ISSUED', state: 'SENT', attempts: 1, created_at: '2026-11-01T00:05:00+08:00', sent_at: '2026-11-01T00:06:00+08:00' }] }
    else if (path.endsWith('/invoice') && route.request().method() === 'PUT') {
      const body = route.request().postDataJSON()
      writes.push({ body, key: route.request().headers()['idempotency-key'] })
      Object.assign(statement, body, { lock_version: 2 })
      data = statement
    }
    else if (path.endsWith('/commission-transactions')) data = [{ id: 'payment-1', reference: statement.reference, vendor_name: statement.vendor_name, purpose: 'PLATFORM_FEE_PAYMENT', account_scope: 'PLATFORM_ACCOUNT', status: 'PAID', total_centavos: 30000, refunded_centavos: 1000, net_collected_centavos: 29000, paid_at: '2026-11-02T03:00:00Z', evidence_origin: 'XENDIT_TEST', gateway_mode: 'XENDIT_TEST', channel_name: 'GCash' }]
    else if (path.endsWith('/channel-fees')) data = [
      ['GCASH', 'GCash', true], ['GRABPAY', 'GrabPay', true], ['MAYA', 'Maya', true], ['SHOPEEPAY', 'ShopeePay', true], ['CARDS', 'Credit or debit card', true],
      ['BANK_TRANSFER', 'Bank transfer', false], ['DIRECT_DEBIT', 'Online banking direct debit', false], ['OTC', 'Over-the-counter cash', false], ['QRPH', 'QR Ph', false],
    ].map(([code, display_name, enabled]) => ({ code, display_name, kind: 'EWALLET', version: 1, rate_ppm: 23000, fixed_centavos: 0, fee_vat_basis_points: 1200, rate_includes_vat: false,
      refund_supported: Boolean(enabled), enabled, disabled_reason: enabled ? null : 'REFUND_ROUTE_UNAVAILABLE', source_type: 'PUBLISHED', source_reference: 'Published TEST rates', effective_from: '2026-10-01T00:00:00Z' }))
    if (path.endsWith('/admin/finance/kpis') && url.searchParams.get('from')?.endsWith('-01-01') && url.searchParams.get('to')?.endsWith('-12-31')) {
      const year = url.searchParams.get('from')!.slice(0, 4)
      const annual = data as { finance: { key: string; value_centavos: number }[]; trend_granularity: string; trend: unknown[] }
      annual.finance = annual.finance.map(figure => ({ ...figure, value_centavos: year === '2026' ? ({ collected: 126000, refunded_commissions: 26000, net_collected: 100000 } as Record<string, number>)[figure.key] ?? figure.value_centavos : 0 }))
      annual.trend_granularity = 'MONTH'
      annual.trend = Array.from({ length: 12 }, (_, index) => ({ period: `${year}-${String(index + 1).padStart(2, '0')}-01`, earned_centavos: 0, credits_centavos: 0,
        collected_centavos: year === '2026' ? index === 9 ? 96000 : index === 10 ? 30000 : 0 : 0,
        refunded_centavos: year === '2026' ? index === 9 ? 25000 : index === 10 ? 1000 : 0 : 0,
        net_earnings_centavos: 0, gmv_centavos: 0, buyer_payments_centavos: 0, buyer_refunds_centavos: 0 }))
    }
    await route.fulfill({ json: { data, meta: { page: 1, has_more: false, total: Array.isArray(data) ? data.length : 1, ...(path.endsWith('/statements') ? { totals: { charges_centavos: 52002, credits_centavos: 2000, after_credits_centavos: 50002, outstanding_centavos: 50002 } } : {}) }, errors: [] } })
  })
  return writes
}

async function capture(page: Page, name: string) {
  await page.evaluate(() => { document.querySelectorAll('*').forEach(element => { if (element.scrollTop > 0) element.scrollTop = 0 }); window.scrollTo(0, 0) })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal page overflow').toBe(true)
  const directory = resolve('../../.tmp/admin-finance-review')
  mkdirSync(directory, { recursive: true })
  const viewport = page.viewportSize()!
  const height = await page.getByRole('main').evaluate(element => element.scrollHeight + 100)
  await page.setViewportSize({ width: viewport.width, height: Math.min(9000, Math.max(viewport.height, height)) })
  await page.screenshot({ path: resolve(directory, `${viewport.width}-${name}.png`), fullPage: true })
  await page.setViewportSize(viewport)
}

test('Admin Finance opens Commission management and retains transactions and Xendit Wallet', async ({ page }) => {
  const writes = await mockFinance(page)
  await page.goto(`${adminUrl}/finance`)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: 'Commission management', level: 1 })).toBeVisible()
  const navigation = main.getByRole('tablist', { name: 'Finance view', exact: true })
  await expect(navigation.getByRole('tab')).toHaveCount(2)
  await expect(navigation.getByRole('tab', { name: 'Finance overview', exact: true })).toHaveCount(0)
  await expect(navigation.getByRole('tab', { name: 'Commission management', selected: true })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Financial calculations', exact: true })).toHaveCount(0)
  await expect(main.getByRole('heading', { name: 'Commission terms', exact: true })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Commission credits', exact: true })).toBeVisible()
  await expect(main.getByText('TEST/DEMO billing', { exact: true })).toHaveCount(1)
  await expect(main.getByRole('button', { name: 'Last 30 days', exact: true })).toHaveCount(0)
  await expect(main.getByRole('region', { name: 'Monthly collections' }).getByRole('listitem')).toHaveCount(12)
  await main.getByRole('button', { name: 'How credits work: Commission credits', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Commission credits', exact: true })).toContainText('An unpaid bill is reduced.')
  await page.keyboard.press('Escape')
  const cards = main.locator('.mp-commission-policy-row > section')
  const policyBounds = (await cards.nth(0).boundingBox())!
  const termsBounds = (await cards.nth(1).boundingBox())!
  if ((await main.locator('.mp-commission-policy-row').boundingBox())!.width >= 480) expect(Math.abs(policyBounds.y - termsBounds.y)).toBeLessThan(2)
  else expect(termsBounds.y).toBeGreaterThanOrEqual(policyBounds.y + policyBounds.height)
  await expect(main.getByRole('heading', { name: 'Commission credit approvals' })).toHaveCount(0)
  await expect(main.getByRole('button', { name: 'Edit e-invoice' })).toHaveCount(0)
  const bills = main.getByRole('table', { name: 'Commission statements' })
  await expect(bills).toContainText('Commission before credits')
  await expect(bills).toContainText('Commission after credits')
  await expect(bills).toContainText('₱520.02')
  await capture(page, 'management')
  const detailTrigger = main.getByRole('button', { name: 'BuildSphere Construction Supply', exact: true })
  await detailTrigger.click()
  const detail = page.getByRole('dialog', { name: 'Commission statement', exact: true })
  await expect(detail.getByRole('article', { name: 'Commission invoice' })).toBeVisible()
  await expect(detail.getByLabel('Invoice totals')).toContainText('₱500.02')
  await detail.getByRole('tab', { name: 'Activity and emails', exact: true }).click()
  await expect(detail.getByRole('button', { name: 'Resend email', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(detailTrigger).toBeFocused()
  expect(writes).toHaveLength(0)
  await main.getByRole('tab', { name: 'Payments', exact: true }).click()
  const payments = main.getByRole('region', { name: 'Commission records' })
  await expect(payments.getByText('₱290.00', { exact: true })).toBeVisible()
  await expect(payments.getByRole('table', { name: 'Vendor commission payments' })).toContainText('BuildSphere Construction Supply')
  await main.getByText('Export', { exact: true }).click()
  await expect(main.getByRole('button', { name: 'Export PDF', exact: true })).toBeVisible()
  await expect(main.getByRole('button', { name: 'Export CSV', exact: true })).toBeVisible()
  await main.getByText('Export', { exact: true }).click()
  const filtered = page.waitForRequest(request => new URL(request.url()).pathname.endsWith('/commission-transactions') && new URL(request.url()).searchParams.get('statuses') === 'PAID_PARTIALLY_REFUNDED')
  await payments.locator('summary').filter({ hasText: 'Status' }).click()
  await payments.getByLabel('Partially refunded', { exact: true }).check()
  await filtered
  await payments.locator('summary').filter({ hasText: 'Status' }).click()
  await capture(page, 'commission-payments')
  await main.getByRole('tab', { name: 'Xendit Wallet', exact: true }).click()
  await expect(main.getByRole('heading', { name: 'Xendit connection', exact: true })).toBeVisible()
  await expect(main.getByRole('link', { name: /Open Xendit dashboard/ })).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(main.getByRole('button', { name: 'Refresh balance' })).toBeVisible()
  await capture(page, 'xendit')
})


for (const theme of ['light', 'dark'] as const) {
  test(`Admin monthly commission view is clear and filters records in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme })
    await page.clock.setFixedTime(new Date('2026-11-25T04:00:00Z'))
    await mockFinance(page)
    await page.goto(`${adminUrl}/finance`)
    const main = page.getByRole('main')
    const months = main.getByRole('region', { name: 'Monthly collections', exact: true })
    await expect(months.getByRole('listitem')).toHaveCount(12)
    await expect(months.locator('.mp-xendit-monthly-total strong')).toHaveText('₱1,000.00')
    await expect(months.getByRole('button', { name: 'November 2026', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(months.getByRole('button', { name: 'January 2026', exact: true })).toContainText('₱0.00')
    await expect(main.getByText('No comparison available', { exact: true })).toHaveCount(0)
    await expect(main.getByText('Credits applied', { exact: true })).toHaveCount(0)
    await expect(main.getByText(/Recovery every 5 minutes/)).toHaveCount(0)
    const layout = await main.locator('.mp-commission-overview').evaluate(element => {
      const primary = element.querySelector('.mp-commission-main')!.getBoundingClientRect()
      const monthly = element.querySelector('.mp-xendit-monthly')!.getBoundingClientRect()
      const policy = element.querySelector('.mp-commission-policy-row')!.getBoundingClientRect()
      const rate = element.querySelector('.mp-commission-rate-kpi')!.getBoundingClientRect()
      const terms = element.querySelector('[aria-label="Commission terms"]')!.getBoundingClientRect()
      return { width: element.getBoundingClientRect().width, main: { x: primary.x, y: primary.y, width: primary.width, height: primary.height }, months: { x: monthly.x, y: monthly.y }, policyWidth: policy.width, rate: { x: rate.x, y: rate.y, width: rate.width, height: rate.height }, terms: { x: terms.x, y: terms.y } }
    })
    if (layout.width >= 940) {
      expect(layout.months.x).toBeGreaterThanOrEqual(layout.main.x + layout.main.width)
      expect(Math.abs(layout.main.y - layout.months.y)).toBeLessThan(2)
    } else expect(layout.months.y).toBeGreaterThanOrEqual(layout.main.y + layout.main.height)
    if (layout.policyWidth >= 480) {
      expect(layout.terms.x).toBeGreaterThanOrEqual(layout.rate.x + layout.rate.width - 1)
      expect(Math.abs(layout.terms.y - layout.rate.y)).toBeLessThan(2)
    } else expect(layout.terms.y).toBeGreaterThanOrEqual(layout.rate.y + layout.rate.height)
    await capture(page, `monthly-commission-${theme}`)
    await main.getByRole('searchbox').fill('BuildSphere')
    const requests = Promise.all(['/admin/finance/kpis', '/statements', '/commission-transactions'].map(path => page.waitForRequest(request => {
      const url = new URL(request.url())
      return url.pathname.endsWith(path) && url.searchParams.get('from') === '2026-10-01' && url.searchParams.get('to') === '2026-10-31'
    })))
    await months.getByRole('button', { name: 'October 2026', exact: true }).focus()
    await page.keyboard.press('Enter')
    await requests
    await expect(main.getByRole('heading', { name: 'October 2026', exact: true })).toBeVisible()
    await expect(main.getByRole('searchbox')).toHaveValue('BuildSphere')
    await expect(months.getByRole('button', { name: 'October 2026', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await months.getByRole('button', { name: 'View full year', exact: true }).click()
    await expect(main.getByRole('heading', { name: 'Full year 2026', exact: true })).toBeVisible()
    await months.getByRole('combobox', { name: 'Collections year' }).selectOption('2025')
    await expect(months.getByRole('button', { name: 'January 2025', exact: true })).toBeVisible()
    await expect(months.locator('.mp-xendit-monthly-total strong')).toHaveText('₱0.00')
  })

  test(`Admin Xendit Wallet matches the Vendor layout in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme })
    await mockFinance(page)
    await page.goto(`${adminUrl}/finance?view=xendit`)
    const main = page.getByRole('main')
    const account = main.getByRole('region', { name: 'Xendit Wallet', exact: true })
    await expect(main.getByRole('heading', { name: 'Xendit Wallet', level: 1 })).toBeVisible()
    await expect(account.getByText('₱70,738.82', { exact: true })).toBeVisible()
    await expect(account.getByText('Platform account · TEST', { exact: true })).toBeVisible()
    await expect(account.getByText('Xendit balance', { exact: true })).toBeVisible()
    await expect(account.getByText('Connected — TEST', { exact: true })).toBeVisible()
    await expect(account.getByRole('link', { name: /Open Xendit dashboard/ })).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(main.getByRole('heading', { name: 'Payment breakdown', exact: true })).toHaveCount(0)
    await expect(main.getByRole('heading', { name: 'Cash revenue over time', exact: true })).toHaveCount(0)
    await expect(main.getByRole('heading', { name: 'Online payment channels', exact: true })).toBeVisible()
    const channels = main.getByRole('list', { name: 'Commission payment channels', exact: true })
    await expect(channels.getByRole('listitem')).toHaveCount(9)
    await expect(channels.getByText('Available', { exact: true })).toHaveCount(5)
    await expect(channels.getByText('Disabled', { exact: true })).toHaveCount(4)
    await expect(channels.getByText(/DEMO rate|VAT|%/)).toHaveCount(0)
    const figure = (await account.locator('.mp-xendit-wallet-balance').boundingBox())!
    const details = (await account.locator('.mp-xendit-wallet-account').boundingBox())!
    if (page.viewportSize()!.width >= 1100) {
      expect(Math.abs(figure.y - details.y)).toBeLessThan(2)
      expect(details.x).toBeGreaterThanOrEqual(figure.x + figure.width - 1)
    } else expect(details.y).toBeGreaterThanOrEqual(figure.y + figure.height - 1)
    await expect(main.getByRole('button', { name: 'Last 30 days', exact: true })).toHaveCount(0)
    await account.getByRole('button', { name: 'Refresh balance', exact: true }).click()
    await expect(account.getByText('₱70,740.00', { exact: true })).toBeVisible()
    await capture(page, `wallet-${theme}`)
  })
}

test('paid Admin invoices show a green check and remain read-only in Light and Dark', async ({ page }) => {
  const writes = await mockFinance(page, false, { state: 'PAID', readOnly: true })
  await page.goto(`${adminUrl}/finance?view=statements`)
  const trigger = page.getByRole('button', { name: 'BuildSphere Construction Supply', exact: true })
  await trigger.click()
  const detail = page.getByRole('dialog', { name: 'Commission statement', exact: true })
  const invoice = detail.getByRole('article', { name: 'Commission invoice', exact: true })
  await expect(invoice).toHaveAttribute('data-paid', 'true')
  await expect(invoice.getByText('Billed to', { exact: true })).toBeVisible()
  await expect(invoice.getByText('Paid in full', { exact: true })).toBeVisible()
  await expect(invoice.locator('.mp-invoice-title .lucide-circle-check')).toBeVisible()
  await expect(invoice.getByLabel('Invoice totals')).toContainText('-₱500.02')
  await expect(invoice.getByText('Commission excluding VAT', { exact: true }).locator('..')).toContainText('₱446.45')
  await expect(invoice.getByText('VAT on commission (12%)', { exact: true }).locator('..')).toContainText('₱53.57')
  await expect(detail.getByRole('button', { name: /^Pay / })).toHaveCount(0)
  await expect(detail.getByRole('button', { name: 'Export PDF', exact: true })).toHaveCount(0)
  const viewport = page.viewportSize()!
  const directory = resolve('../../.tmp/admin-commission-invoice-review')
  mkdirSync(directory, { recursive: true })
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    const contentWidth = (await detail.locator('.mp-commission-statement-detail').boundingBox())!.width
    await expect(invoice.getByRole('heading', { name: 'Commission invoice', exact: true })).toHaveCSS('font-size', contentWidth <= 639 ? '21px' : '24px')
    const fits = await detail.evaluate(element => element.scrollWidth <= element.clientWidth)
    expect(fits, `${colorScheme} invoice fits the drawer`).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.setViewportSize({ width: viewport.width, height: 1800 })
    await invoice.screenshot({ path: resolve(directory, `${viewport.width}-paid-${colorScheme}.png`) })
    await page.setViewportSize(viewport)
  }
  await detail.getByRole('tab', { name: 'Activity and emails', exact: true }).click()
  await expect(detail.getByRole('button', { name: 'Resend email', exact: true })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(writes).toHaveLength(0)
})

for (const state of ['DRAFT', 'VOIDED'] as const) {
  test(`zero-due ${state} Admin invoices keep their own status`, async ({ page }) => {
    await mockFinance(page, false, { state })
    await page.goto(`${adminUrl}/finance?view=statements`)
    await page.getByRole('button', { name: 'BuildSphere Construction Supply', exact: true }).click()
    const detail = page.getByRole('dialog', { name: 'Commission statement', exact: true })
    const invoice = detail.getByRole('article', { name: 'Commission invoice', exact: true })
    await expect(invoice).toHaveAttribute('data-paid', 'false')
    await expect(invoice.getByText(state === 'DRAFT' ? 'Preparing' : 'Voided', { exact: true })).toBeVisible()
    await expect(invoice.getByText('Paid in full', { exact: true })).toHaveCount(0)
    if (state === 'DRAFT') await expect(invoice.getByText('Set on issuance', { exact: true })).toBeVisible()
    await expect(detail.getByRole('button', { name: /^Pay / })).toHaveCount(0)
    expect(await detail.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
  })
}

test('Marketplace payments stay compact below the persistent geographic analytics workspace', async ({ page }) => {
  await mockFinance(page, true)
  const requests: URL[] = []
  page.on('request', request => { if (request.url().includes('/admin/finance/kpis')) requests.push(new URL(request.url())) })
  await page.goto(`${adminUrl}/analytics?view=payments&area=1300000000&categoryId=steel&from=2026-10-01&to=2026-10-31`)
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: 'Philippine geographic analytics', level: 1 })).toBeVisible()
  await expect(main.getByRole('region', { name: 'Philippines overview', exact: true })).toBeVisible()
  await expect(main.getByRole('tab', { name: 'Marketplace payments', selected: true })).toBeVisible()
  await expect(main.getByText(/Philippines-wide/)).toBeVisible()
  await expect(main.getByRole('heading', { name: 'Payment calculations', exact: true })).toBeVisible()
  const payments = main.getByRole('region', { name: 'Marketplace payment analytics' })
  await expect(payments.locator('.mp-metric-card')).toHaveCount(4)
  const summary = await payments.locator('.mp-analytics-summary').evaluate(element => ({
    width: element.getBoundingClientRect().width,
    cells: [...element.querySelectorAll('.mp-metric-card')].map(cell => ({ top: cell.getBoundingClientRect().top, height: cell.getBoundingClientRect().height })),
  }))
  if (summary.width >= 740) {
    expect(Math.max(...summary.cells.map(cell => cell.top)) - Math.min(...summary.cells.map(cell => cell.top))).toBeLessThan(2)
    expect(Math.max(...summary.cells.map(cell => cell.height))).toBeLessThan(160)
  } else if (summary.width >= 440) expect(summary.cells[0]!.top).toBe(summary.cells[1]!.top)
  await expect(main.getByRole('list', { name: 'Buyer payments per method' }).getByRole('listitem')).toHaveCount(3)
  await expect(main.getByRole('table', { name: 'Net Vendor collections calculation' })).toContainText('₱26,500.00')
  expect(requests.at(-1)!.searchParams.get('from')).toBe('2026-10-01')
  expect(requests.at(-1)!.searchParams.has('area')).toBe(false)
  expect(requests.at(-1)!.searchParams.has('categoryId')).toBe(false)
  await capture(page, 'marketplace-payments')
  await payments.screenshot({ path: test.info().outputPath('compact-marketplace-payments.png') })
  await main.getByRole('button', { name: /Oct 1.*Oct 31/ }).click()
  await page.getByLabel('From', { exact: true }).fill('2026-10-04')
  await page.getByLabel('To', { exact: true }).fill('2026-10-10')
  await page.getByRole('button', { name: 'Apply', exact: true }).click()
  await expect.poll(() => requests.at(-1)?.searchParams.get('from')).toBe('2026-10-04')
  const selected = new URL(page.url())
  expect(selected.searchParams.get('area')).toBe('1300000000')
  expect(selected.searchParams.get('categoryId')).toBe('steel')
  expect(selected.searchParams.get('view')).toBe('payments')
})
