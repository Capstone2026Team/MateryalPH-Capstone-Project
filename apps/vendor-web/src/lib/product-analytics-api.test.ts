import { afterEach, expect, test, vi } from 'vitest'
import { getProductAnalytics, getProductAnalyticsDetail, getProductSummaries } from './product-analytics-api'

afterEach(() => vi.restoreAllMocks())

test('listing summaries deserialize product rating averages, counts and unavailable ratings', async () => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async request => new Response(JSON.stringify(String(request).endsWith('/auth/csrf')
    ? { data: { csrf_token: 'test-csrf' }, meta: {}, errors: [] }
    : { data: { period: { days: 30, from: '2026-10-01', to: '2026-10-30', timezone: 'Asia/Manila' }, items: [
      { listing_id: 'rated', views: 0, previous_views: 0, viewers: 0, orders: 0, conversion: { percent: null, numerator: 0, denominator: 0 }, daily_views: [], product_rating: { average: '4.75', count: 12, label: '4.75 of 5' } },
      { listing_id: 'unavailable', views: 0, previous_views: 0, viewers: 0, orders: 0, conversion: { percent: null, numerator: 0, denominator: 0 }, daily_views: [], product_rating: null },
    ] }, meta: {}, errors: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
  const result = await getProductSummaries(['rated', 'unavailable'])
  expect(result.items[0]!.productRating).toEqual({ average: '4.75', count: 12, label: '4.75 of 5' })
  expect(result.items[1]!.productRating).toBeNull()
})

test('All requests complete history without a numeric date limit and preserves sort, pagination and listing scope', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async request => {
    if (String(request).endsWith('/auth/csrf')) return new Response(JSON.stringify({ data: { csrf_token: 'test-csrf' }, meta: {}, errors: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    throw new Error('Synthetic transport observation')
  })
  await expect(getProductAnalytics('all', 'orders', 2)).rejects.toThrow()
  await expect(getProductAnalyticsDetail('listing-1', 'all')).rejects.toThrow()
  await expect(getProductAnalytics(90)).rejects.toThrow()
  await expect(getProductSummaries(['listing-1'])).rejects.toThrow()
  const urls = fetch.mock.calls.filter(([request]) => !String(request).endsWith('/auth/csrf')).map(([request]) => new URL(String(request)))
  expect(urls).toHaveLength(4)
  for (const url of urls.slice(0, 2)) {
    expect(url.searchParams.get('all_time')).toBe('true')
    for (const boundary of ['days', 'from', 'to']) expect(url.searchParams.has(boundary)).toBe(false)
  }
  expect(urls[0]!.searchParams.get('sort')).toBe('orders')
  expect(urls[0]!.searchParams.get('page')).toBe('2')
  expect(urls[1]!.pathname).toBe('/api/v1/vendor/product-analytics/listings/listing-1')
  expect(urls[2]!.searchParams.get('days')).toBe('90')
  expect(urls[3]!.searchParams.get('days')).toBe('30')
  for (const url of urls.slice(2)) expect(url.searchParams.has('all_time')).toBe(false)
})
