import { expect, test } from '@playwright/test'

for (const portal of ['vendors', 'admin'] as const) {
  test(`${portal} public pages do not expose a theme selector`, async ({ page }, testInfo) => {
    await page.route('**/api/v1/**', route => {
      const csrf = new URL(route.request().url()).pathname.endsWith('/csrf')
      return route.fulfill({
        status: csrf ? 200 : 401, contentType: 'application/json',
        body: JSON.stringify(csrf
          ? { data: { csrf_token: 'preview-fixture' }, meta: {}, errors: [] }
          : { data: null, meta: {}, errors: [{ code: 'UNAUTHENTICATED', message: 'Sign in to continue.' }] }),
      })
    })
    const origin = portal === 'vendors' ? 'http://127.0.0.1:4173' : 'http://127.0.0.1:4174'
    const paths = portal === 'vendors'
      ? ['/', '/login', '/register', '/forgot-password', '/accept-invite', '/register/google', '/verify-email']
      : ['/', '/login', '/accept-invite', '/forgot-password']
    for (const path of paths) {
      await page.goto(`${origin}${path}`)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      await expect(page.locator('.mp-theme-control')).toHaveCount(0)
      await expect(page.getByRole('group', { name: 'Appearance' })).toHaveCount(0)
      await expect(page.getByLabel('Color theme')).toHaveCount(0)
    }
    await page.goto(`${origin}/login`)
    await expect(page.getByRole('button', { name: portal === 'vendors' ? 'Sign in' : 'Sign in securely', exact: true })).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath(`${portal}-login.png`), fullPage: true })
  })

  test(`${portal} themes persist and adapt forms, navigation and dialogs`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await page.route('**/api/v1/**', async route => {
      const path = new URL(route.request().url()).pathname
      let data: unknown = { queued: true }
      if (path.endsWith('/csrf')) data = { csrf_token: 'preview-fixture' }
      if (path.endsWith('/profile')) data = {
        id: 'theme-preview', full_name: 'Theme preview', email: 'preview@example.test',
        account_type: portal === 'vendors' ? 'VENDOR' : 'ADMIN', account_status: 'ACTIVE', lock_version: 1,
        created_at: '2026-09-01T00:00:00Z', buyer_type: null, company_name: null,
        organization_name: portal === 'vendors' ? 'Preview hardware' : null,
        organization_id: null, membership_id: 'preview-membership', role: portal === 'vendors' ? 'STORE_STAFF' : 'ADMIN_SUPPORT',
        can_manage_staff: false, permissions: [],
      }
      if (path.endsWith('/security')) data = { totp_enrolled: portal === 'admin', recent_authentication_expires_at: null }
      if (path.endsWith('/sessions') || path.endsWith('/agreements')) data = []
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data, meta: {}, errors: [] }) })
    })
    await page.goto(portal === 'vendors' ? '/settings' : 'http://127.0.0.1:4174/workspace')
    const html = page.locator('html')
    await expect(page.getByRole('textbox', { name: 'Full name' })).toBeVisible()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    async function choose(value: string) {
      await page.getByRole('button', { name: 'Account profile options' }).click()
      const appearance = page.getByRole('group', { name: 'Appearance' })
      const label = value[0].toUpperCase() + value.slice(1)
      await appearance.getByText(label, { exact: true }).click()
      await expect(appearance.getByRole('radio', { name: label, exact: true })).toBeChecked()
      await page.screenshot({ path: testInfo.outputPath(`${portal}-appearance-${value}.png`) })
      await page.keyboard.press('Escape')
    }
    await page.getByRole('button', { name: 'Account profile options' }).click()
    const appearance = page.getByRole('group', { name: 'Appearance' })
    for (const option of await appearance.locator('.mp-theme-control__choice').all()) {
      const bounds = await option.boundingBox()
      expect(bounds?.width).toBeGreaterThanOrEqual(44)
      expect(bounds?.height).toBeGreaterThanOrEqual(44)
      expect(bounds?.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width)
    }
    await appearance.getByRole('radio', { name: 'System', exact: true }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(appearance.getByRole('radio', { name: 'Dark', exact: true })).toBeChecked()
    await page.keyboard.press('ArrowLeft')
    await expect(appearance.getByRole('radio', { name: 'Light', exact: true })).toBeChecked()
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(appearance.locator('input:focus-visible + .mp-theme-control__choice')).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(appearance.getByRole('radio', { name: 'System', exact: true })).toBeChecked()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    await page.keyboard.press('Escape')
    await page.getByRole('textbox', { name: 'Full name' }).fill('Unsaved theme draft')
    await choose('light')
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(page.getByRole('textbox', { name: 'Full name' })).toHaveValue('Unsaved theme draft')
    await page.emulateMedia({ colorScheme: 'light' })
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(html).toHaveAttribute('data-theme', 'light')
    await choose('dark')
    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    await expect(page.locator('.portal-workspace > header')).toHaveCSS('background-color', 'rgb(26, 36, 50)')
    await expect(page.getByRole('textbox', { name: 'Full name' })).toHaveCSS('color', 'rgb(241, 245, 249)')
    await choose('system')
    await page.getByRole('tab', { name: 'Security', exact: true }).click()
    await page.getByRole('textbox', { name: 'New email' }).fill('changed@example.test')
    await page.getByRole('button', { name: 'Send verification', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Confirm change primary email' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveCSS('background-color', 'rgb(26, 36, 50)')
    await page.screenshot({ path: testInfo.outputPath(`${portal}-dark.png`), fullPage: true })
    await page.emulateMedia({ colorScheme: 'light' })
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(dialog).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.screenshot({ path: testInfo.outputPath(`${portal}-light.png`), fullPage: true })
    await page.keyboard.press('Escape')
    await expect(page.getByRole('textbox', { name: 'New email' })).toHaveValue('changed@example.test')
  })
}
