import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { FinanceKpisToJSON } from '@materyalph/api-client-ts'
import { marketplacePaymentsFixture } from '../../admin-web/src/test/marketplace-payments-fixture'
import { tutorialEarnings, tutorialFinance } from './fixtures/tutorial-finance'

const linkedAccount = { status: 'AVAILABLE', account_id: 'business_test_abc123', business_name: 'BuildSphere Construction Supply', email: 'store@example.test', type: 'OWNED', country: 'PH', provider_status: 'LIVE', created_at: '2026-09-25T00:00:00Z', connected_at: '2026-09-25T00:00:00Z', verified_at: '2026-11-24T00:00:00Z' }
const paymentChannels = [
  { code: 'GCASH', display_name: 'GCash', rate_label: '2.3% + 12% VAT on the fee', available: true },
  { code: 'GRABPAY', display_name: 'GrabPay', rate_label: '2% + 12% VAT on the fee', available: true },
  { code: 'MAYA', display_name: 'Maya', rate_label: '1.8% + 12% VAT on the fee', available: true },
  { code: 'SHOPEEPAY', display_name: 'ShopeePay', rate_label: '2% + 12% VAT on the fee', available: true },
  { code: 'CARDS', display_name: 'Credit or debit card', rate_label: '3.2% + ₱10.00 + 12% VAT on the fee', available: true },
  { code: 'BANK_TRANSFER', display_name: 'Bank transfer', rate_label: '0%', available: false },
  { code: 'DIRECT_DEBIT', display_name: 'Online banking direct debit', rate_label: '0%', available: false },
  { code: 'OVER_THE_COUNTER', display_name: 'Over-the-counter cash', rate_label: '0%', available: false },
  { code: 'QRPH', display_name: 'QR Ph', rate_label: '0%', available: false },
].map(channel => ({ ...channel, refund_supported: channel.available, unavailable_reason: channel.available ? null : 'REFUND_ROUTE_UNAVAILABLE' }))

async function mock(page: Page, audience: 'VENDOR' | 'ADMIN', balanceDenied = false) {
  const requested: string[] = []
  await page.route('**/api/v1/**', async route => {
    const url = new URL(route.request().url())
    requested.push(url.pathname)
    let data: unknown = {}
    if (url.pathname.endsWith('/profile')) data = { id: 'sample-account', full_name: 'Sample Owner', account_type: audience, account_status: 'ACTIVE', role: audience === 'VENDOR' ? 'OWNER' : 'ADMIN_SUPERADMIN' }
    else if (url.pathname.endsWith('/auth/csrf')) data = { csrf_token: 'synthetic-cash-revenue-review' }
    else if (url.pathname.endsWith('/notifications/unread-count')) data = { count: 0 }
    else if (url.pathname.endsWith('/onboarding')) data = { step_completion: [], requirements: [], drafts: [], sections: {}, lock_version: 1, organization: { store_name: 'Sample Supply', lock_version: 1 }, welcome_required: false,
      permissions: ['portal.wallet', 'portal.earnings', 'finance.view'], verification: { status: 'APPROVED' }, setup: { status: 'COMPLETED' },
      activation: { status: 'ACTIVE', marketplace_discoverability_status: 'DISCOVERABLE', readiness: { ready: true, blockers: [], rule_version: 'sample' } } }
    else if (url.pathname.endsWith('/vendor/finance/xendit-wallet')) data = { environment: 'TEST', currency: 'PHP', balance_status: balanceDenied ? 'UNAVAILABLE' : 'AVAILABLE', balance_error_code: balanceDenied ? 'XENDIT_BALANCE_ACCESS_REQUIRED' : null, balance_centavos: balanceDenied ? null : 157025, recorded_online_collections_centavos: 75000, balance_checked_at: balanceDenied ? null : '2026-11-23T00:00:00Z', account_suffix: 'abc123', year: 2026, current_year: 2026, earliest_year: 2025, annual_earnings_centavos: 75000, months: Array.from({ length: 12 }, (_, index) => ({ month: `2026-${String(index + 1).padStart(2, '0')}`, earnings_centavos: index === 9 ? 75000 : 0, payment_count: index === 9 ? 2 : 0 })) }
    else if (url.pathname.endsWith('/vendor/finance/monthly-earnings')) {
      const year = Number(url.searchParams.get('year') ?? 2026)
      data = { environment: 'TEST', currency: 'PHP', year, current_year: 2026, earliest_year: 2025, annual_earnings_centavos: year === 2026 ? 11853720 : 0,
        months: Array.from({ length: 12 }, (_, index) => ({ month: `${year}-${String(index + 1).padStart(2, '0')}`, earnings_centavos: year !== 2026 ? 0 : index === 9 ? 11750170 : index === 10 ? 103550 : 0,
          online_collections_centavos: year !== 2026 ? 0 : index === 9 ? 6567350 : index === 10 ? 103550 : 0, physical_collections_centavos: year === 2026 && index === 9 ? 5182820 : 0, payment_count: year !== 2026 ? 0 : index === 9 ? 14 : index === 10 ? 1 : 0 })) }
    }
    else if (url.pathname.endsWith('/vendor/finance/transactions')) data = []
    else if (url.pathname.endsWith('/vendor/finance/earnings')) data = { ...tutorialEarnings, online_collections_centavos: 75000,
      breakdown: { ...tutorialEarnings.breakdown, online: { payments: 2, principal_paid_centavos: 100000, refunded_principal_centavos: 25000 } },
      trend: { ...tutorialEarnings.trend, points: [{ date: '2026-10-20', commercial_sales_centavos: 100000, online_collections_centavos: 75000, online_refunds_centavos: 25000, buyer_processing_fees_centavos: 0, physical_collections_centavos: 0, earned_commission_centavos: 0 }] } }
    else if (url.pathname.endsWith('/vendor/finance/xendit-account/verify')) data = { account: { ...linkedAccount, account_id: 'independent_business_456', business_name: 'Independent Vendor Business', type: 'MANAGED', connected_at: null }, lock_version: 3 }
    else if (url.pathname.endsWith('/vendor/finance')) data = { ...tutorialFinance, online_channels: { provider_ready: true, fee_note: 'Buyers see the Payment Processing Fee before paying; it is the configured DEMO channel rate with no markup.', channels: paymentChannels } }
    else if (url.pathname.endsWith('/admin/finance/xendit-wallet')) data = { environment: 'TEST', currency: 'PHP', balance_status: 'AVAILABLE', balance_centavos: 7073882, balance_checked_at: '2026-11-25T00:00:00Z', balance_error_code: null }
    else if (url.pathname.endsWith('/channel-fees')) data = paymentChannels.map(channel => ({ code: channel.code, display_name: channel.display_name, enabled: channel.available, refund_supported: channel.refund_supported, disabled_reason: channel.unavailable_reason, version: 1, rate_ppm: 0, fixed_centavos: 0, fee_vat_basis_points: 1200, rate_includes_vat: false, source_reference: 'TEST' }))
    else if (url.pathname.endsWith('/admin/finance/kpis')) data = FinanceKpisToJSON(marketplacePaymentsFixture())
    if (url.pathname.endsWith('/vendor/finance/xendit-wallet')) data = { ...(data as object), account_details: linkedAccount }
    await route.fulfill({ json: { data, meta: {}, errors: [] } })
  })
  return requested
}

async function capture(page: Page, name: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const directory = fileURLToPath(new URL('../../../.tmp/xendit-cash-revenue-review', import.meta.url))
  mkdirSync(directory, { recursive: true })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: resolve(directory, `${name}-${page.viewportSize()!.width}.png`), fullPage: true })

}

test('Vendor wallet shows the linked account balance and payment channels', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const requested = await mock(page, 'VENDOR')
  await page.goto('/finance?section=xendit')
  const wallet = page.getByRole('region', { name: 'Xendit Wallet', exact: true })
  await expect(wallet.getByText('₱1,570.25', { exact: true })).toBeVisible()
  await expect(wallet.getByText('Xendit balance', { exact: true })).toBeVisible()
  await expect(wallet.getByText('MateryalPH online collections', { exact: true })).toHaveCount(0)
  await expect(wallet.getByText('₱750.00', { exact: true })).toHaveCount(0)
  await expect(wallet.getByText('••••••abc123', { exact: true })).toBeVisible()
  await wallet.getByRole('button', { name: 'Show account ID', exact: true }).focus()
  await wallet.getByRole('button', { name: 'Show account ID', exact: true }).press('Enter')
  await expect(wallet.getByText('business_test_abc123', { exact: true })).toBeVisible()
  await expect(wallet.getByRole('button', { name: 'Hide account ID', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await wallet.getByRole('button', { name: 'Hide account ID', exact: true }).click()
  await expect(wallet.getByText('••••••abc123', { exact: true })).toBeVisible()
  await expect(wallet.getByText('BuildSphere Construction Supply', { exact: true })).toBeVisible()
  await expect(wallet.getByRole('link', { name: /Open Xendit dashboard/ })).toHaveAttribute('href', 'https://dashboard.xendit.co/login')
  await expect(wallet.getByRole('button', { name: 'Manage Xendit account' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Monthly earnings', exact: true })).toHaveCount(0)
  const channels = page.getByRole('region', { name: 'Online payment channels', exact: true })
  await expect(channels.getByRole('listitem')).toHaveCount(9)
  await expect(channels.getByText('Available', { exact: true })).toHaveCount(5)
  await expect(channels.getByText('Disabled', { exact: true })).toHaveCount(4)
  await expect(channels.getByText(/Payment Processing Fee|VAT|DEMO rate/)).toHaveCount(0)
  await expect(channels.getByText('Not offered: no approved refund route', { exact: true })).toHaveCount(4)
  const { firstRow, secondRow, width } = await channels.evaluate(element => {
    const rows = element.querySelectorAll('li')
    const first = rows[0]!.getBoundingClientRect()
    const second = rows[1]!.getBoundingClientRect()
    return { firstRow: { x: first.x, y: first.y, width: first.width, height: first.height }, secondRow: { x: second.x, y: second.y }, width: element.querySelector('.mp-payment-channel-set')!.getBoundingClientRect().width }
  })
  if (width >= 760) {
    expect(secondRow.x).toBeGreaterThan(firstRow.x + firstRow.width)
    expect(secondRow.y).toBeCloseTo(firstRow.y, 0)
    expect(firstRow.height).toBeLessThanOrEqual(80)
  } else {
    expect(secondRow.y).toBeGreaterThanOrEqual(firstRow.y + firstRow.height)
  }
  for (const brand of ['GCash', 'GrabPay', 'Maya', 'ShopeePay', 'QR Ph', 'Visa', 'Mastercard', 'JCB']) {
    const logo = channels.getByRole('img', { name: `${brand} logo`, exact: true })
    await expect(logo).toBeVisible()
    await expect(logo).toHaveJSProperty('complete', true)
    expect(await logo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await expect(page.getByRole('heading', { name: 'Payment breakdown', exact: true })).toHaveCount(0)
  await expect(page.getByText('Cash revenue after refunds', { exact: true })).toHaveCount(0)
  await expect(wallet.getByText(/DEMO — No real funds/)).toBeVisible()
  expect(requested.some(path => /threshold|remittance|withholding/.test(path))).toBe(false)
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', await page.locator('body').evaluate(node => node.clientWidth))
  await capture(page, 'vendor-wallet')
  const channelScreenshots = fileURLToPath(new URL('../../../.tmp/payment-channel-compact-review', import.meta.url))
  await channels.screenshot({ path: resolve(channelScreenshots, `payment-channels-light-${page.viewportSize()!.width}.png`) })
  await page.emulateMedia({ colorScheme: 'dark' })
  await channels.screenshot({ path: resolve(channelScreenshots, `payment-channels-dark-${page.viewportSize()!.width}.png`) })
  await page.emulateMedia({ colorScheme: 'light' })
  await wallet.getByRole('button', { name: 'Manage Xendit account' }).click()
  const manager = page.getByRole('dialog', { name: 'Manage Xendit account', exact: true })
  await expect(manager.getByText('business_test_abc123', { exact: true })).toBeVisible()
  await expect(manager.getByText(/TEST sub-accounts cannot log in directly/)).toHaveCount(0)
  await expect(manager.getByRole('link', { name: /Open Xendit dashboard/ })).toHaveCount(0)
  await capture(page, 'vendor-xendit-account-manage')
  await manager.getByLabel('New Xendit account ID').fill('independent_business_456')
  await manager.getByRole('button', { name: 'Verify account', exact: true }).click()
  await expect(manager.getByText('Independent Vendor Business')).toBeVisible()
  await expect(manager.getByRole('heading', { name: 'Account verified by Xendit' })).toBeFocused()
  await expect(manager.getByText('Independent Vendor Business')).toBeInViewport()
  await expect(manager.getByRole('button', { name: 'Confirm account change' })).toBeEnabled()
  await expect(manager.getByText(/Balances are not transferred/)).toBeVisible()
  await capture(page, 'vendor-xendit-account-review')
  await manager.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(manager).toHaveCount(0)
  await expect(wallet.getByRole('button', { name: 'Manage Xendit account' })).toBeFocused()
  expect(errors).toEqual([])
})

test('Vendor wallet explains denied balance access and retains the linked account design', async ({ page }) => {
  await mock(page, 'VENDOR', true)
  await page.goto('/finance?section=xendit')
  const wallet = page.getByRole('region', { name: 'Xendit Wallet', exact: true })
  await expect(wallet.getByText('Balance access needs attention', { exact: true })).toBeVisible()
  await expect(wallet.getByText('Unavailable', { exact: true })).toBeVisible()
  await expect(wallet.getByText('Connected — TEST', { exact: true })).toBeVisible()
  await expect(wallet.getByRole('img', { name: 'Your store is connected to Xendit TEST' })).toBeVisible()
  await expect(wallet.getByRole('img', { name: 'Xendit logo', exact: true }).first()).toBeVisible()
  await expect(wallet.getByText('₱0.00', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Monthly earnings', exact: true })).toHaveCount(0)
  await capture(page, 'vendor-wallet-access')
})

test('Admin Wallet shows the platform provider balance and channels without cash revenue reports', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const requested = await mock(page, 'ADMIN')
  await page.goto(`${process.env.ADMIN_FINANCE_PREVIEW_URL ?? 'http://127.0.0.1:4174'}/finance?view=xendit`)
  const wallet = page.getByRole('region', { name: 'Xendit Wallet', exact: true })
  await expect(wallet.getByText('₱70,738.82', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Open Xendit dashboard/ })).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(page.getByRole('button', { name: 'Refresh balance', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Online payment channels', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Payment breakdown', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Last 30 days', exact: true })).toHaveCount(0)
  await expect(page.getByText(/Withholding tax|Gross-remittance threshold|Platform tax records/i)).toHaveCount(0)
  expect(requested.filter(path => path.endsWith('/finance/kpis'))).toHaveLength(0)
  expect(requested.filter(path => path.endsWith('/finance/xendit-wallet'))).toHaveLength(1)
  expect(requested.some(path => /threshold|remittance|withholding/.test(path))).toBe(false)
  await capture(page, 'admin')
  expect(errors).toEqual([])
})


for (const colorScheme of ['light', 'dark'] as const) test(`Finance overview monthly online and physical earnings in ${colorScheme}`, async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  await page.emulateMedia({ colorScheme })
  await page.clock.setFixedTime(new Date('2026-11-24T04:00:00Z'))
  const reportRequests: URL[] = []
  page.on('request', request => { const url = new URL(request.url()); if (/\/vendor\/finance\/(earnings|transactions)$/.test(url.pathname)) reportRequests.push(url) })
  const requested = await mock(page, 'VENDOR')
  await page.goto('/finance?from=2026-10-08&to=2026-10-10')
  const monthly = page.getByRole('region', { name: 'Monthly earnings', exact: true })
  const months = monthly.getByRole('list', { name: 'Earnings for all months of 2026' })
  await expect(months.getByRole('listitem')).toHaveCount(12)
  const october = months.getByRole('listitem').filter({ has: page.getByRole('button', { name: 'October 2026', exact: true }) })
  for (const amount of ['₱117,501.70', '₱65,673.50', '₱51,828.20']) await expect(october.getByText(amount, { exact: true })).toBeVisible()
  await expect(october.getByRole('button').getByText('14 payments', { exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Sales and collections', exact: true })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Financial calculations', exact: true })).toBeVisible()
  const summary = page.getByRole('region', { name: 'At a glance', exact: true })
  const main = (await summary.boundingBox())!
  const calendar = (await monthly.boundingBox())!
  const layout = (await page.locator('.mp-finance-earnings-layout').boundingBox())!
  if (layout.width >= 960) {
    expect(calendar.x).toBeGreaterThanOrEqual(main.x + main.width)
    expect(Math.abs(calendar.y - main.y)).toBeLessThan(2)
    expect(await months.evaluate(list => getComputedStyle(list).gridTemplateColumns.split(' ').length)).toBeGreaterThanOrEqual(3)
  } else expect(main.y).toBeGreaterThanOrEqual(calendar.y + calendar.height)
  if (main.width >= 480) {
    const metrics = await summary.locator(':scope > dl').evaluateAll(cards => cards.map(card => { const box = card.getBoundingClientRect(); return { x: box.x, y: box.y, width: box.width } }))
    expect(metrics).toHaveLength(3)
    expect(metrics[0]!.x).toBeLessThan(metrics[1]!.x)
    expect(metrics[1]!.x).toBeLessThan(metrics[2]!.x)
    expect(Math.abs(metrics[0]!.y - metrics[2]!.y)).toBeLessThan(2)
    expect(Math.abs(metrics[0]!.width - metrics[2]!.width)).toBeLessThan(2)
  }
  const selected = months.getByRole('button', { name: 'October 2026', exact: true })
  const current = months.getByRole('button', { name: 'November 2026', exact: true })
  await expect(selected).toHaveAttribute('aria-pressed', 'true')
  await expect(current).toHaveAttribute('aria-current', 'date')
  await expect(current).toHaveAttribute('aria-pressed', 'false')
  expect((await selected.boundingBox())!.height).toBeLessThan(180)
  const overflowingTiles = await months.getByRole('button').evaluateAll(buttons => buttons.filter(button => button.scrollWidth > button.clientWidth || [...button.querySelectorAll('span')].some(span => span.scrollWidth > span.clientWidth)).map(button => button.getAttribute('aria-label')))
  expect(overflowingTiles, 'month labels, amounts and payment counts fit inside their tiles').toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await expect(page.getByRole('button', { name: /Last 30 days|Oct 8, 2026/ })).toHaveCount(0)
  await expect(summary.getByText('October 2026', { exact: true })).toBeVisible()
  expect(requested.some(path => path.endsWith('/xendit-wallet'))).toBe(false)
  const viewport = page.viewportSize()!
  await page.setViewportSize({ width: viewport.width, height: Math.max(viewport.height, Math.ceil(layout.y + layout.height + 24)) })
  await capture(page, `vendor-monthly-${colorScheme}`)
  await page.setViewportSize(viewport)
  await current.focus()
  await current.press('Enter')
  await expect(current).toHaveAttribute('aria-pressed', 'true')
  await expect(selected).toHaveAttribute('aria-pressed', 'false')
  await expect(summary.getByText('November 2026', { exact: true })).toBeVisible()
  for (const endpoint of ['earnings', 'transactions']) {
    await expect.poll(() => reportRequests.filter(url => url.pathname.endsWith(`/${endpoint}`)).at(-1)?.searchParams.get('from')).toBe('2026-11-01')
    expect(reportRequests.filter(url => url.pathname.endsWith(`/${endpoint}`)).at(-1)?.searchParams.get('to')).toBe('2026-11-30')
  }
  const currentColors = await current.evaluate(button => ({ background: getComputedStyle(button).backgroundColor, text: getComputedStyle(button.querySelector('.mp-xendit-selected-month')!).color }))
  expect(currentColors.text).toBe('rgb(255, 255, 255)')
  await monthly.getByRole('button', { name: 'View full year' }).click()
  await expect(summary.getByText('Full year 2026', { exact: true })).toBeVisible()
  await expect(current).toHaveAttribute('aria-pressed', 'false')
  const currentBackground = await current.evaluate(button => getComputedStyle(button).backgroundColor)
  expect(currentBackground).not.toBe(currentColors.background)
  await monthly.getByRole('combobox', { name: 'Earnings year' }).selectOption('2025')
  await expect(monthly.getByRole('list', { name: 'Earnings for all months of 2025' }).getByRole('listitem')).toHaveCount(12)
  await expect(page).toHaveURL(/year=2025&month=all/)
  await expect(summary.getByText('Full year 2025', { exact: true })).toBeVisible()
  for (const endpoint of ['earnings', 'transactions']) {
    await expect.poll(() => reportRequests.filter(url => url.pathname.endsWith(`/${endpoint}`)).at(-1)?.searchParams.get('from')).toBe('2025-01-01')
    expect(reportRequests.filter(url => url.pathname.endsWith(`/${endpoint}`)).at(-1)?.searchParams.get('to')).toBe('2025-12-31')
  }
  const exportRequests: { type: string; filters: Record<string, unknown> }[] = []
  await page.route('**/api/v1/vendor/reports', async route => {
    exportRequests.push(route.request().postDataJSON())
    await route.fulfill({ status: 503, json: { data: null, meta: {}, errors: [{ code: 'REPORT_UNAVAILABLE', message: 'Export is temporarily unavailable.' }] } })
  })
  await page.getByRole('button', { name: 'Export PDF', exact: true }).first().click()
  await expect.poll(() => exportRequests.length).toBe(1)
  expect(exportRequests[0]).toMatchObject({ type: 'EARNINGS', filters: { from: '2025-01-01', to: '2025-12-31' } })
  const paymentReport = page.getByRole('region', { name: 'Payments', exact: true })
  await paymentReport.getByRole('button', { name: 'Export PDF', exact: true }).click()
  await expect.poll(() => exportRequests.length).toBe(2)
  expect(exportRequests[1]).toMatchObject({ type: 'TRANSACTION_HISTORY', filters: { tab: 'PAYMENTS', from: '2025-01-01', to: '2025-12-31' } })
  expect(pageErrors).toEqual([])
})
