import { expect, test } from '@playwright/test'

const methods = [
  { fulfillment: 'PICKUP', payment: 'ONLINE', fulfillmentLabel: 'Self-Pickup', paymentLabel: 'Online payment' },
  { fulfillment: 'DELIVERY', payment: 'ONLINE', fulfillmentLabel: 'Site Delivery', paymentLabel: 'Online payment' },
  { fulfillment: 'DELIVERY', payment: 'CASH_ON_DELIVERY', fulfillmentLabel: 'Site Delivery', paymentLabel: 'Cash on Delivery' },
  { fulfillment: 'PICKUP', payment: 'IN_STORE', fulfillmentLabel: 'Self-Pickup', paymentLabel: 'In-Store Payment' },
] as const
const groups = [
  { key: 'NEW', label: 'New requests', state: 'AWAITING_VENDOR_CONFIRMATION' },
  { key: 'WAITING_ON_BUYER', label: 'Waiting on Buyer', state: 'AWAITING_BUYER_APPROVAL' },
  { key: 'AWAITING_PAYMENT', label: 'Awaiting payment', state: 'AWAITING_PAYMENT' },
  { key: 'CONFIRMED', label: 'Processing', state: 'PROCESSING' },
  { key: 'CLOSED', label: 'Closed', state: 'COMPLETED' },
] as const

test('saved fulfillment and payment methods stay readable in every order tab and theme', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const historicalRequests: string[] = []
  page.on('request', request => { if (request.url().includes('/historical-photo')) historicalRequests.push(request.url()) })
  await page.route('https://example.test/**', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#e2e8f0"/><path d="M20 90L90 20M30 100L100 30M40 110L110 40" stroke="#64748b" stroke-width="8"/></svg>' }))
  await page.route('**/api/v1/**', async route => {
    const url = new URL(route.request().url())
    let data: unknown = {}
    let meta: unknown = {}
    if (url.pathname.endsWith('/profile')) data = { id: 'order-badges', full_name: 'Order preview', account_type: 'VENDOR', account_status: 'ACTIVE', role: 'OWNER' }
    if (url.pathname.endsWith('/onboarding')) data = {
      step_completion: [], requirements: [], drafts: [], sections: {}, lock_version: 1,
      organization: { store_name: 'Sample Supply', lock_version: 1 }, permissions: ['portal.orders'], welcome_required: false,
      verification: { status: 'APPROVED' }, setup: { status: 'COMPLETED' },
      activation: { status: 'ACTIVE', marketplace_discoverability_status: 'DISCOVERABLE', readiness: { ready: true, blockers: [] } },
    }
    if (url.pathname.endsWith('/vendor/orders')) {
      const group = groups.find(item => item.key === url.searchParams.get('group')) ?? groups[0]
      data = methods.map((method, index) => ({
        id: `method-${index}`, reference: `ORD-METHOD-${index}`, vendor: { id: 'vendor-layout', name: 'Sample Supply' },
        submitted_at: '2026-11-23T01:00:00Z', procurement_type: index % 2 ? 'PROJECT_BASED' : 'ITEM_BASED', confirmation_source: 'MANUAL',
        states: [
          { family: 'ORDER', state: group.key === 'CLOSED' && index % 2 ? 'CANCELLED' : group.state },
          { family: 'PAYMENT', state: 'NOT_REQUIRED' }, { family: 'FULFILLMENT', state: 'NOT_STARTED' },
          { family: 'REFUND', state: 'NOT_REQUESTED' }, { family: 'DISPUTE', state: 'NONE' },
        ],
        fulfillment_method: method.fulfillment, payment_method: method.payment, line_count: index === 0 ? 2 : 1,
        first_line: { display_name: 'Rerolled steel bar', image: { url: 'https://example.test/historical-photo.svg', alt_text: 'Historical photo' } },
        item_previews: [
          { id: `line-${index}-steel`, display_name: 'Rerolled steel bar', image: index === 0 ? { url: 'https://example.test/current-steel.svg', alt_text: 'Current steel photo' } : null },
          ...(index === 0 ? [{ id: 'line-cement', display_name: 'Portland cement', image: { url: 'https://example.test/current-cement.svg', alt_text: 'Current cement photo' } }] : []),
        ],
        materials_centavos: 28550, delivery_centavos: 0,
        commercial_total_centavos: 28550, delivery_pending: false, deadline: null, expected_fulfillment_date: null,
        buyer: { display_name: 'Sample Buyer' }, primary_action: 'NONE', nrpc_indicator: false,
      }))
      meta = { group: group.key, counts: Object.fromEntries(groups.map(item => [item.key, methods.length])), page: 1, per_page: 20, total: methods.length, has_more: false, current_as_of: '2026-11-23T02:00:00Z' }
    }
    await route.fulfill({ json: { data, meta, errors: [] } })
  })

  await page.goto('/orders?date_label=All+dates')
  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: theme })
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    for (const group of groups) {
      await page.getByRole('tab', { name: new RegExp(`^${group.label}\\s+4$`) }).click()
      const list = page.getByRole('list', { name: group.label })
      for (const [index, method] of methods.entries()) {
        const card = list.getByRole('article', { name: `ORD-METHOD-${index}`, exact: true })
        const badges = card.getByRole('group', { name: 'Fulfillment and payment' })
        await expect(badges.getByText(method.fulfillmentLabel, { exact: true })).toBeVisible()
        await expect(badges.getByText(method.paymentLabel, { exact: true })).toBeVisible()
        await expect(badges.locator('svg[aria-hidden="true"]')).toHaveCount(2)
        // A method badge must never imply that this NOT_REQUIRED payment is verified paid.
        await expect(card.getByText('Payment: No payment due', { exact: true })).toBeVisible()
        expect(await badges.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
        if (index === 0) {
          await expect(card.getByRole('heading', { name: 'Rerolled steel bar Portland cement' })).toBeVisible()
          const gallery = card.getByRole('region', { name: 'Order item photos' })
          await gallery.getByRole('button', { name: 'Next item photo' }).click()
          await expect(gallery.getByRole('img', { name: 'Current cement photo' })).toBeVisible()
          await expect(gallery.getByText('2 / 2')).toBeVisible()
          expect(await gallery.locator('.mp-order-gallery__photo').evaluate(frame => {
            const bounds = frame.getBoundingClientRect()
            return ['.mp-order-gallery__caption', '.mp-order-gallery__counter'].every(selector => {
              const caption = frame.querySelector(selector)!.getBoundingClientRect()
              return caption.left >= bounds.left && caption.right <= bounds.right && caption.top >= bounds.top && caption.bottom <= bounds.bottom
            })
          })).toBe(true)
          await gallery.getByRole('button', { name: 'Previous item photo' }).click()
          await expect(gallery.getByRole('img', { name: 'Current steel photo' })).toBeVisible()
        }
      }
    }

    const colors = await page.getByRole('group', { name: 'Fulfillment and payment' }).evaluateAll(groups => groups.map(group =>
      Array.from(group.children).map(badge => {
        const style = getComputedStyle(badge)
        const luminance = (color: string) => {
          const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => {
            const channel = value / 255
            return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4
          })
          return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722
        }
        const values = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a)
        return { background: style.backgroundColor, contrast: (values[0] + .05) / (values[1] + .05) }
      }),
    ))
    for (const pair of colors) for (const badge of pair) expect(badge.contrast).toBeGreaterThanOrEqual(4.5)
    expect(colors[0][0].background).not.toBe(colors[1][0].background)
    expect(new Set([colors[0][1].background, colors[2][1].background, colors[3][1].background]).size).toBe(3)
    const headers = page.getByRole('article').locator('header')
    expect(await headers.nth(0).evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(await headers.nth(1).evaluate(element => getComputedStyle(element).backgroundColor))
    const image = page.getByRole('region', { name: 'Order item photos' }).first().getByTestId('material-thumbnail')
    expect((await image.boundingBox())!.width).toBeGreaterThanOrEqual(112)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(historicalRequests).toEqual([])
    await page.screenshot({ path: testInfo.outputPath(`order-methods-${theme}.png`), fullPage: true })
  }
})
