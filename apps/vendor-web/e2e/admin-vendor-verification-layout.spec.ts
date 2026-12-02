import { expect, test } from '@playwright/test'

test('admin verification keeps decision fields inside the panel and reviews the address under business information', async ({ page }) => {
  const requirements = ['business_information', 'registered_business_address', 'identity_evidence', 'business_registration']
  await page.route('https://maps.googleapis.com/**', route => route.abort())
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname
    let data: unknown = {}
    if (path.endsWith('/profile')) data = { id: 'sample-admin', full_name: 'Sample Admin', account_type: 'ADMIN', account_status: 'ACTIVE', role: 'ADMIN_SUPERADMIN' }
    else if (path.endsWith('/notifications/unread-count')) data = { count: 0 }
    else if (path.endsWith('/admin/vendor-verification/sample-case')) {
      data = {
        organization: { store_name: 'Sample Supply', business_type: 'SOLE_PROPRIETORSHIP', verification_status: 'PENDING_VERIFICATION', activation_status: 'NOT_READY' },
        sections: { STORE_VERIFICATION: requirements.map(key => ({ key, label: key, level: 'REQUIRED', status: 'PENDING_VERIFICATION', lock_version: 1 })) },
        address: { formatted_address: 'Quezon City, Metro Manila', latitude: 14.65, longitude: 121.03 },
        legal_identity: { first_name: 'Juan', surname: 'Dela Cruz' },
      }
    }
    await route.fulfill({ json: { data, meta: {}, errors: [] } })
  })

  await page.goto(`${process.env.ADMIN_FINANCE_PREVIEW_URL ?? 'http://127.0.0.1:4174'}/vendor-verification/sample-case`)
  const checklist = page.getByRole('region', { name: 'Verification requirements' })
  const decision = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Record decision', exact: true }) })
  await expect(checklist.getByRole('button', { name: 'Review DTI Registration' })).toBeVisible()
  await expect(checklist.getByRole('button', { name: 'Review Registered business address' })).toHaveCount(0)
  await decision.getByRole('combobox', { name: 'Expiration', exact: true }).selectOption('DATE')
  const fieldBounds = await decision.evaluate(panel => {
    const bounds = panel.getBoundingClientRect()
    return Array.from(panel.querySelectorAll('input, select, textarea'), control => {
      const field = control.getBoundingClientRect()
      return { width: field.width, left: field.left - bounds.left, right: bounds.right - field.right }
    })
  })
  expect(fieldBounds).toHaveLength(8)
  for (const field of fieldBounds) {
    expect(field.width).toBeGreaterThan(0)
    expect(field.left).toBeGreaterThanOrEqual(0)
    expect(field.right).toBeGreaterThanOrEqual(0)
  }
  await expect(decision.getByLabel('Expiration date', { exact: true })).toBeVisible()

  await checklist.getByRole('button', { name: 'Review Business information' }).click()
  const business = page.locator('section[aria-labelledby="review-information-title"]')
  await expect(business.getByRole('heading', { name: 'Business information', exact: true })).toBeFocused()
  const address = business.locator('section[aria-labelledby="registered-business-address-title"]')
  await expect(address.getByText('Quezon City, Metro Manila')).toBeVisible()
  await expect(address.getByText('14.65', { exact: true })).toBeVisible()
})
