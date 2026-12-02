import { expect, test, type Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'

for (const theme of ['light', 'dark'] as const) {
  test(`Upload-first Store Verification works in ${theme} mode`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: theme === 'dark' ? 'reduce' : 'no-preference' })
    const files: Record<string, string> = {
      identity_evidence: '019b0000-0000-7000-8000-000000000001',
      business_registration: '019b0000-0000-7000-8000-000000000002',
      bir_cor: '019b0000-0000-7000-8000-000000000003',
      lgu_permit: '019b0000-0000-7000-8000-000000000004',
      identity_back_evidence: '019b0000-0000-7000-8000-000000000005',
    }
    const attached = new Set<string>()
    const resetKeys = new Set<string>()
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64')
    let savedState: Record<string, string[]> = {}
    let replacement = false
    const scans: Record<string, number> = {}
    let releaseFirstScan!: () => void
    const firstScan = new Promise<void>(resolve => { releaseFirstScan = resolve })
    let releaseRefreshScan!: () => void
    const refreshScan = new Promise<void>(resolve => { releaseRefreshScan = resolve })
    await page.route('**/api/v1/**', async route => {
      const path = new URL(route.request().url()).pathname
      if (path.endsWith('/extract-identity')) {
        expect(path.split('/').at(-2)).toBe(files.identity_evidence)
        const idType = route.request().postDataJSON().id_type
        expect(attached.has('identity_evidence')).toBe(true)
        if (idType !== 'PASSPORT') expect(attached.has('identity_back_evidence')).toBe(true)
        scans.identity_evidence = (scans.identity_evidence ?? 0) + 1
        await firstScan
        if (scans.identity_evidence === 2) await refreshScan
        await route.fulfill({ json: { data: { id: files.identity_evidence, file_id: files.identity_evidence, id_type: idType, source: 'OCR', provider: 'TESSERACT', status: 'EXTRACTED', confidence: 0.9, suggestions: { surname: 'DELA CRUZ', first_name: 'JUAN', id_number: replacement ? 'DEMO-5678' : 'DEMO-1234' } }, meta: {}, errors: [] } })
        return
      }
      if (path.endsWith('/extract-business-evidence')) {
        const fileId = path.split('/').at(-2)
        const key = Object.keys(files).find(key => files[key] === fileId) ?? ''
        scans[key] = (scans[key] ?? 0) + 1
        if (key === 'bir_cor' && scans[key] === 2) await refreshScan
        const suggestions = key === 'bir_cor'
          ? (replacement ? { tin: '123-456-780-000', vat_category: 'NON_VAT', bir_cor_reference: '001RC20250000000002' } : { tin: '123-456-789-000', vat_category: 'VAT', bir_cor_reference: '001RC20250000000001', trade_name: 'OCR Trade Name' })
          : key === 'business_registration' ? { registered_name: replacement ? 'Sample Construction Supply' : 'Sample Hardware' } : {}
        await route.fulfill({ json: { data: { file_id: fileId, requirement_key: key, status: key === 'lgu_permit' ? 'FAILED' : 'EXTRACTED', confidence: null, suggestions }, meta: {}, errors: [] } })
        return
      }
      if (path.endsWith('/documents')) {
        const key = route.request().postData()?.match(/name="requirement_key"\r\n\r\n(\w+)/)?.[1] ?? ''
        expect(files[key]).toBeDefined()
        attached.add(key)
        await route.fulfill({ status: 201, json: { data: { id: files[key], requirement_key: key, scan_state: 'CLEAN', status: 'PENDING_SUBMISSION' }, meta: {}, errors: [] } })
        return
      }
      if (path.endsWith(`/vendors/onboarding/files/${files.identity_evidence}`)) {
        const url = new URL(`/api/v1/vendor-onboarding-files/${files.identity_evidence}/content`, route.request().url())
        await route.fulfill({ json: { data: { url: url.href, expires_at: '2026-11-26T12:00:00Z' }, meta: {}, errors: [] } })
        return
      }
      if (path.endsWith(`/vendor-onboarding-files/${files.identity_evidence}/content`)) {
        await route.fulfill({ contentType: 'image/png', body: png })
        return
      }
      if (path.endsWith('/verification/private-draft')) {
        await route.fulfill({ json: { data: { identity_id_number: savedState.identity_id_number?.[0], tin: savedState.tin?.[0] }, meta: {}, errors: [] } })
        return
      }
      if (!path.endsWith('/onboarding') && !path.endsWith('/verification')) { await route.fallback(); return }
      if (route.request().method() === 'PATCH') {
        const update = route.request().postDataJSON()
        savedState = JSON.parse(update.form_state ?? '{}')
        for (const key of update.remove_pending_document_keys ?? []) {
          attached.delete(key)
          resetKeys.add(key)
        }
      }
      const { identity_id_number: idNumber, tin, ...visibleState } = savedState
      const savedPrivateFields = [...(idNumber?.[0] ? ['identity_id_number'] : []), ...(tin?.[0] ? ['tin'] : [])]
      const data = {
        step_completion: [], requirements: [], drafts: [], lock_version: 1, welcome_required: false,
        organization: { business_type: 'SOLE_PROPRIETORSHIP', lock_version: 1 },
        permissions: ['vendor.onboarding.manage', 'vendor.onboarding.submit', 'vendor.onboarding.private_documents'],
        verification: { status: 'IN_PROGRESS', form_state: { ...visibleState, saved_private_fields: savedPrivateFields, reset_evidence_keys: [...resetKeys] }, owner: { full_name: 'Sample Owner' }, privacy_notice: { version: 1, content: 'Sample privacy notice.' }, documents: [], pending_documents: [...attached].map(key => ({ file_id: files[key], requirement_key: key, original_name: `${key}.png`, byte_size: 500, scan_state: 'CLEAN' })) },
        setup: { status: 'IN_PROGRESS' }, activation: { status: 'NOT_READY' },
        sections: { STORE_VERIFICATION: { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'IN_PROGRESS', complete: 0, total: 1, progress: { complete: 0, total: 1 }, steps: [] }, STORE_SETUP: { key: 'STORE_SETUP', label: 'Store Setup', status: 'IN_PROGRESS', complete: 0, total: 1, progress: { complete: 0, total: 1 }, steps: [] } },
      }
      await route.fulfill({ json: { data, meta: {}, errors: [] } })
    })
    await page.goto('/onboarding/verification')
    const idType = page.getByRole('combobox', { name: 'Government ID type', exact: true })
    const surname = page.getByRole('textbox', { name: 'Surname', exact: true })
    const numberField = page.getByRole('textbox', { name: 'ID Number', exact: true })
    const tinField = page.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })
    await expect(idType).toBeVisible({ timeout: 15_000 })
    await expect(idType.locator('option[value="OTHER"]')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    await expect(surname).toBeHidden()
    await expect(tinField).toBeHidden()
    await expect(page.getByRole('group', { name: 'Business identity' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Store contact information' })).toBeVisible()
    await idType.selectOption('NATIONAL_ID')
    await expect(numberField).toBeHidden()
    await page.getByRole('group', { name: 'Registered Legal Identity' }).screenshot({ path: testInfo.outputPath(`uploads-${theme}.png`) })
    const evidence = [
      ['Select BIR Certificate of Registration (BIR Form 2303)', 'bir_cor'],
      ['Select DTI Registration', 'business_registration'],
      ["Select Business Permit (Mayor's Permit)", 'lgu_permit'],
    ]
    await page.getByLabel('Select ID Front').setInputFiles({ name: 'identity_evidence.png', mimeType: 'image/png', buffer: png })
    await expect(page.getByText('Upload ID Back to start scanning.')).toBeVisible()
    await expect(numberField).toBeHidden()
    expect(scans.identity_evidence).toBeUndefined()
    await page.getByLabel('Select ID Back').setInputFiles({ name: 'identity_back_evidence.png', mimeType: 'image/png', buffer: png })
    const idProgress = page.getByRole('status').filter({ hasText: 'Processing ID…' })
    await expect(idProgress.getByText(/back is included as supporting evidence/)).toBeVisible()
    const scanLine = idProgress.locator('.document-scan-line')
    await expect(scanLine).toHaveCount(1)
    await expect(scanLine).toHaveCSS('animation-name', theme === 'dark' ? 'none' : 'document-scan-sweep')
    await idProgress.screenshot({ path: testInfo.outputPath(`scan-${theme}.png`), animations: 'disabled' })
    releaseFirstScan()
    await expect(surname).toHaveValue('DELA CRUZ')
    await expect(numberField).toHaveValue('DEMO-1234')
    await expect(numberField).not.toBeEditable()
    await expect(tinField).toBeHidden()
    const legalIdentity = page.getByRole('group', { name: 'Registered Legal Identity' })
    await expect(legalIdentity.getByText('Matches scan')).toHaveCount(3)
    await surname.fill('SANTOS')
    await expect(legalIdentity.getByText('Differs from scan')).toBeVisible()
    await surname.fill('DELA CRUZ')
    await expect(legalIdentity.getByText('Differs from scan')).toHaveCount(0)
    expect(scans.identity_evidence).toBe(1)
    await surname.fill('SANTOS')
    for (const [label, key] of evidence) {
      await page.getByLabel(label!).setInputFiles({ name: `${key}.png`, mimeType: 'image/png', buffer: png })
    }
    await expect(surname).toBeVisible()
    await expect(surname).toHaveValue('SANTOS')
    await expect(page.getByRole('heading', { name: 'Authorized Representative and Authority to Act', exact: true })).toHaveCount(0)
    await expect(page.getByRole('checkbox', { name: 'Someone other than the proprietor represents the business' })).toHaveCount(0)
    await expect(page.getByRole('group', { name: 'Authorized Representative / Authorized Signatory' })).toHaveCount(0)
    await expect(numberField).toHaveValue('DEMO-1234')
    await expect(tinField).toHaveValue('123-456-789-000')
    await expect(tinField).toHaveAttribute('required', '')
    await expect(page.getByRole('radio', { name: 'VAT Registered', exact: true })).toBeChecked()
    const publicName = page.getByRole('textbox', { name: 'Public Store Name' })
    await expect(publicName).toHaveValue('')
    await publicName.fill('Manual Store Name')
    await expect(page.locator('#date_established')).toHaveCount(0)
    const permit = page.getByRole('group', { name: "Business Permit (Mayor's Permit)", exact: true })
    await expect(permit.getByRole('button', { name: /Upload another file/ })).toBeVisible()
    await expect(permit.getByRole('alert')).toContainText('Couldn’t read the required document details')
    await expect(permit.getByRole('button', { name: 'View saved document' })).toHaveCount(0)
    await expect(permit.getByText('No file selected')).toHaveCount(0)
    await expect.poll(() => [savedState.individual_surname, savedState.identity_id_number, savedState.tin, savedState.store_name]).toEqual([['SANTOS'], ['DEMO-1234'], ['123-456-789-000'], ['Manual Store Name']])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const tax = page.getByRole('group', { name: 'Tax Information' })
    const referenceField = tax.getByLabel('BIR Certificate of Registration (BIR Form 2303) No.')
    await expect(referenceField).not.toBeEditable()
    const tin = await tinField.boundingBox()
    const vat = await tax.getByRole('group', { name: 'Value Added Tax Registration Status' }).boundingBox()
    const reference = await referenceField.boundingBox()
    const certificate = await tax.getByRole('heading', { name: 'BIR Certificate of Registration (BIR Form 2303)', exact: true }).boundingBox()
    expect(vat!.y).toBeGreaterThan(tin!.y + tin!.height)
    expect(reference!.y).toBeGreaterThan(vat!.y + vat!.height)
    expect(reference!.x).toBe(tin!.x)
    if (page.viewportSize()!.width >= 768) expect(certificate!.x).toBeGreaterThan(tin!.x + tin!.width)
    else expect(certificate!.y).toBeGreaterThan(reference!.y + reference!.height)
    await numberField.click({ force: true })
    await expect(numberField).not.toBeFocused()
    await page.locator('label[for="identity_id_number"]').click({ force: true })
    await expect(numberField).not.toBeFocused()
    await expect(numberField).toHaveAttribute('tabindex', '-1')
    await expect(numberField).toHaveValue('DEMO-1234')
    await referenceField.click({ force: true })
    await expect(referenceField).not.toBeFocused()
    await page.locator('label[for="bir_cor_reference"]').click({ force: true })
    await expect(referenceField).not.toBeFocused()
    await expect(referenceField).toHaveAttribute('tabindex', '-1')
    await expect(referenceField).toHaveValue('001RC20250000000001')
    await expect.poll(() => savedState.bir_cor_reference).toEqual(['001RC20250000000001'])
    await tax.screenshot({ path: testInfo.outputPath(`tax-${theme}.png`) })
    await page.getByRole('group', { name: 'Business and Compliance Evidence' }).screenshot({ path: testInfo.outputPath(`business-evidence-${theme}.png`) })
    await page.getByRole('group', { name: 'Government-Issued Identification' }).screenshot({ path: testInfo.outputPath(`id-review-${theme}.png`) })
    await page.reload()
    await expect(page.getByText('Processing ID…')).toBeVisible()
    await expect(numberField).toHaveValue('DEMO-1234')
    await expect(tinField).toHaveValue('123-456-789-000')
    await expect(legalIdentity.getByText('Matches scan')).toHaveCount(0)
    await expect(referenceField).toHaveValue('001RC20250000000001')
    await expect(referenceField).not.toBeEditable()
    releaseRefreshScan()
    await expect.poll(() => scans).toEqual({ identity_evidence: 2, bir_cor: 2, business_registration: 2, lgu_permit: 2 })
    const idCard = page.getByRole('group', { name: 'ID Front', exact: true })
    const viewSaved = idCard.getByRole('button', { name: 'View saved document' })
    await viewSaved.click()
    const preview = page.getByRole('dialog', { name: 'Document preview' })
    await expect(preview.getByRole('img', { name: 'identity_evidence.png' })).toHaveJSProperty('naturalWidth', 1)
    await expect(preview.getByRole('link', { name: 'Download document' })).toHaveAttribute('download', 'identity_evidence.png')
    await page.keyboard.press('Escape')
    await expect(preview).toBeHidden()
    await expect(viewSaved).toBeFocused()

    await page.getByRole('group', { name: 'ID Back', exact: true }).getByRole('button', { name: 'Remove' }).click()
    await expect(numberField).toBeHidden()
    await expect(page.locator('[name="identity_id_number"]')).toHaveJSProperty('readOnly', false)
    await expect(page.locator('[name="identity_id_number"]')).toHaveJSProperty('tabIndex', 0)
    await expect(surname).toBeHidden()
    await expect.poll(() => [attached.has('identity_evidence'), attached.has('identity_back_evidence')]).toEqual([false, false])
    await tax.getByRole('button', { name: 'Remove' }).click()
    await expect(tinField).toBeHidden()
    await expect(referenceField).toHaveJSProperty('readOnly', false)
    await expect(referenceField).toHaveJSProperty('tabIndex', 0)
    await expect.poll(() => attached.has('bir_cor')).toBe(false)
    await expect(publicName).toHaveValue('Manual Store Name')
    await page.reload()
    await expect(numberField).toBeHidden()
    await expect(tinField).toBeHidden()
    await expect(publicName).toHaveValue('Manual Store Name')
    await expect.poll(() => scans).toEqual({ identity_evidence: 2, bir_cor: 2, business_registration: 3, lgu_permit: 3 })

    replacement = true
    for (const [label, key] of [['Select ID Front', 'identity_evidence'], ['Select ID Back', 'identity_back_evidence'], evidence[0]!]) {
      await page.getByLabel(label!).setInputFiles({ name: `replacement_${key}.png`, mimeType: 'image/png', buffer: png })
    }
    await expect(numberField).toHaveValue('DEMO-5678')
    await expect(numberField).not.toBeEditable()
    await expect(surname).toHaveValue('DELA CRUZ')
    await expect(tinField).toHaveValue('123-456-780-000')
    await expect(referenceField).toHaveValue('001RC20250000000002')
    await expect(referenceField).not.toBeEditable()
    await expect(page.getByRole('radio', { name: 'Non-VAT Registered', exact: true })).toBeChecked()
    await expect(publicName).toHaveValue('Manual Store Name')
    await expect.poll(() => scans).toEqual({ identity_evidence: 3, bir_cor: 3, business_registration: 3, lgu_permit: 3 })

    await idType.selectOption('PASSPORT')
    await expect(numberField).toBeHidden()
    await expect(page.getByLabel('Select ID Back')).toHaveCount(0)
    await expect.poll(() => [attached.has('identity_evidence'), attached.has('identity_back_evidence')]).toEqual([false, false])
    await page.getByLabel('Select ID Front').setInputFiles({ name: 'passport.png', mimeType: 'image/png', buffer: png })
    await expect(numberField).toHaveValue('DEMO-5678')
    await expect.poll(() => scans.identity_evidence).toBe(4)

    await page.getByRole('radio', { name: 'Corporation', exact: true }).check()
    await expect(page.getByRole('group', { name: 'Authorized Representative / Authorized Signatory' }).getByRole('combobox', { name: 'Government ID type' })).toHaveValue('')
    await expect(numberField).toBeHidden()
    await expect(tinField).toBeHidden()
    await expect(publicName).toBeVisible()
    await expect(publicName).toHaveValue('')
    await expect(page.getByRole('region', { name: 'Store contact information' })).toBeVisible()
    await expect.poll(() => attached.size).toBe(0)
    await page.getByLabel('Select SEC Registration').setInputFiles({ name: 'registration.png', mimeType: 'image/png', buffer: png })
    await expect(page.getByRole('textbox', { name: 'Registered Business Name' })).toHaveValue('Sample Construction Supply')
    await expect(publicName).toHaveValue('')
  })
}

test('Store Operation schedule stays readable at every viewport', async ({ page }, testInfo) => {
  await page.goto('/onboarding/setup')
  await page.getByRole('button', { name: '4 Store Operation' }).click()
  const schedule = page.getByRole('region', { name: 'Weekly operating schedule' })
  await expect(schedule).toBeVisible()
  await page.getByRole('combobox', { name: 'Monday status' }).selectOption('OPEN')
  await page.getByLabel('Monday opening time').fill('08:00')
  await page.getByLabel('Monday closing time').fill('17:00')
  await page.getByRole('checkbox', { name: 'Tuesday', exact: true }).check()
  await page.getByRole('button', { name: 'Apply to Selected Days' }).click()
  await expect(page.getByLabel('Tuesday opening time')).toHaveValue('08:00')
  await page.getByRole('combobox', { name: 'Sunday status' }).selectOption('CLOSED')
  await expect(page.getByLabel('Sunday opening time')).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  const fields = await schedule.locator('input[type="time"], select').evaluateAll(elements => elements.map(element => {
    const rect = element.getBoundingClientRect()
    return { left: rect.left, right: rect.right, height: rect.height }
  }))
  for (const field of fields) {
    expect(field.left).toBeGreaterThanOrEqual(0)
    expect(field.right).toBeLessThanOrEqual(page.viewportSize()!.width)
    expect(field.height).toBeGreaterThanOrEqual(44)
  }
  await schedule.screenshot({ path: testInfo.outputPath('store-operation.png') })
})

const reviewedCor = { id: 'cor-version', requirement_key: 'bir_cor', status: 'CHANGES_REQUIRED', version: 1, scan_state: 'CLEAN', original_name: 'reviewed-cor.pdf', file_id: 'reviewed-cor' }
const reviewedRepresentativeId = { id: 'representative-version', requirement_key: 'representative_identity', status: 'CHANGES_REQUIRED', version: 1, scan_state: 'CLEAN', original_name: 'representative.pdf', file_id: 'reviewed-representative' }

test.beforeEach(async ({ page }) => {
  let commissionAccepted = false
  let xenditConnected = false
  await page.route('**/api/v1/**', async route => {
    const path = new URL(route.request().url()).pathname
    let data: unknown = {}
    if (path.endsWith('/verification/commission')) {
      expect(route.request().postDataJSON()).toMatchObject({ organization_lock_version: 1, agreement_version_id: '01990000-0000-7000-8000-000000000001', accepted: true })
      commissionAccepted = true
    }
    if (path.endsWith('/payment-connection')) { xenditConnected = true; data = { status: 'CONNECTED_TEST', environment: 'TEST' } }
    if (path.endsWith('/auth/csrf')) data = { csrf_token: randomUUID() }
    if (path.endsWith('/profile')) data = { id: 'preview-account', full_name: 'Vendor Owner', email: 'owner@example.test', account_type: 'VENDOR', account_status: 'ACTIVE', lock_version: 1, created_at: '2026-09-01T00:00:00Z', role: 'OWNER' }
    if (path.endsWith('/onboarding/setup') || path.endsWith('/onboarding') || path.endsWith('/verification') || path.endsWith('/verification/commission') || path.includes('/documents/pending/')) data = {
      step_completion: [], requirements: [], drafts: [], lock_version: 1,
      organization: { store_name: 'Sample Building Supply', registered_name: 'Sample Building Supply', business_type: 'CORPORATION', store_email: 'store@example.test', store_email_verified: true, lock_version: 1 },
      welcome_required: false, permissions: ['vendor.onboarding.manage', 'vendor.onboarding.submit', 'vendor.payment.configure'],
      verification: { status: 'IN_PROGRESS', commission_terms: { can_accept: true, accepted: commissionAccepted, agreement: { id: '01990000-0000-7000-8000-000000000001', version: 1, content: ('Published TEST/DEMO commission terms. Vendor-paid 2% on completed materials after discounts excluding materials VAT. Monthly billing and credits follow the versioned policy.\n\n').repeat(12) } }, privacy_notice: { version: 1, content: 'Published TEST privacy notice.' }, representative: { id_type: 'PASSPORT' }, documents: [{ id: 'registration-version', requirement_key: 'business_registration', document_type: 'SEC_REGISTRATION', status: 'APPROVED', version: 1, scan_state: 'CLEAN', original_name: 'registration.pdf', file_id: 'private-cross-vendor' }, reviewedCor, reviewedRepresentativeId], address: { city_municipality: 'Sample City', province: 'Sample Province' } },
      setup: { status: 'IN_PROGRESS', payment: xenditConnected ? { connection_status: 'CONNECTED_TEST', environment: 'TEST', account_suffix: '8763' } : null, profile: { public_store_name: 'Sample Building Supply', description: 'Construction materials for projects of every size.', public_email: 'store@example.test', public_phone: '+639170000000' }, media: [{ kind: 'BANNER', file_id: 'banner', alt_text: 'Sample store banner' }, { kind: 'LOGO', file_id: 'logo', alt_text: 'Sample store logo' }] },
      activation: { status: 'NOT_READY' }, sections: {
        STORE_VERIFICATION: { key: 'STORE_VERIFICATION', label: 'Store Verification', status: 'IN_PROGRESS', complete: 0, total: 10, progress: { complete: 0, total: 10 }, steps: [] },
        STORE_SETUP: { key: 'STORE_SETUP', label: 'Store Setup', status: 'IN_PROGRESS', complete: 0, total: 6, progress: { complete: 0, total: 6 }, steps: [] },
      },
    }
    if (path.endsWith('/media')) data = { file_id: 'vehicle-image' }
    if (path.includes('/files/')) data = { url: `http://127.0.0.1:4173/preview-media/${path.includes('banner') ? 'banner' : 'logo'}.svg`, expires_at: '2026-09-20T15:00:00Z' }
    if (path.includes('/files/vehicle-image')) data = { url: `${new URL(route.request().url()).origin}/api/v1/vendor-onboarding-files/vehicle-image/content` }
    if (path.endsWith('/vendor-onboarding-files/vehicle-image/content')) {
      await route.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aM1sAAAAASUVORK5CYII=', 'base64') })
      return
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data, meta: {}, errors: [] }) })
  })
  await page.route('**/preview-media/*.svg', async route => {
    const banner = route.request().url().includes('banner')
    await route.fulfill({ contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${banner ? 900 : 200}" height="${banner ? 300 : 200}" viewBox="0 0 ${banner ? '900 300' : '200 200'}"><rect width="100%" height="100%" fill="#334155"/><text x="50%" y="55%" text-anchor="middle" font-size="${banner ? 44 : 64}" font-family="sans-serif" fill="white">${banner ? 'SAMPLE BUILDING SUPPLY' : 'SB'}</text></svg>` })
  })
})

test('verification steps reflow and keep only the selected requirement area visible', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/onboarding/verification')
  await expect(page.getByRole('heading', { name: 'Business Information', exact: true })).toBeVisible({ timeout: 15_000 })
  const businessTypes = page.getByRole('group', { name: 'Business Type', exact: true })
  await expect(businessTypes.getByRole('radio')).toHaveCount(4)
  await expect(businessTypes.getByRole('radio', { name: 'One Person Corporation (OPC)' })).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Sworn Declaration' })).toHaveCount(0)
  await expect(page.getByLabel('Declaration taxable year')).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Business and Compliance Evidence' })).toBeVisible()
  await assertStepperFits(page, 'Store Verification', 4)
  await page.screenshot({ path: testInfo.outputPath('verification-header.png') })
  const business = page.locator('#verification-draft')
  await expect(business.getByText('Verified', { exact: true })).toBeVisible()
  const email = business.getByRole('textbox', { name: 'Store email', exact: true })
  await expect(email).toHaveValue('store@example.test')
  await expect(email).toHaveAttribute('readonly', '')
  await expect(business.getByLabel('Email to verify')).toHaveCount(0)
  await expect(business.getByRole('button', { name: 'Send Code' })).toHaveCount(0)
  await business.screenshot({ path: testInfo.outputPath('business-information.png') })
  await page.getByRole('textbox', { name: 'Registered Business Name', exact: true }).scrollIntoViewIfNeeded()
  await page.screenshot({ path: testInfo.outputPath('verification-contact.png') })
  await page.getByRole('region', { name: 'Store contact information' }).scrollIntoViewIfNeeded()
  await page.screenshot({ path: testInfo.outputPath('verification-email.png') })
  const before = await email.boundingBox()
  const identity = (await business.getByRole('group', { name: 'Business identity', exact: true }).boundingBox())!
  const contacts = (await business.getByRole('region', { name: 'Store contact information', exact: true }).boundingBox())!
  const businessType = (await business.getByRole('group', { name: 'Business Type', exact: true }).boundingBox())!
  expect(contacts.x).toBe(identity.x)
  expect(contacts.width).toBe(identity.width)
  expect(identity.y).toBeGreaterThan(businessType.y + businessType.height)
  expect(businessType.y).toBeGreaterThan(contacts.y + contacts.height)
  const phone = business.getByRole('textbox', { name: 'Store phone' })
  expect((await phone.boundingBox())!.y).toBeGreaterThan(before!.y + before!.height)
  await business.getByRole('button', { name: 'Change', exact: true }).click()
  await expect(email).toBeEditable()
  await expect(email).toBeFocused()
  const sendCode = business.getByRole('button', { name: 'Send Code' })
  await expect(sendCode).toBeVisible()
  const after = await email.boundingBox()
  expect(after!.width).toBe(before!.width)
  expect(after!.height).toBe(before!.height)
  const action = (await sendCode.boundingBox())!
  if (page.viewportSize()!.width >= 768) {
    expect(action.y).toBeCloseTo(after!.y, 0)
    expect(action.x).toBeGreaterThan(after!.x + after!.width)
  } else {
    expect(action.y).toBeGreaterThan(after!.y + after!.height)
    expect(action.width).toBeCloseTo(after!.width, 0)
  }
  await email.fill('replacement@example.test')
  await expect(business.getByText('Verified', { exact: true })).toHaveCount(0)
  await business.screenshot({ path: testInfo.outputPath('business-information-editing.png') })
  await page.route('**/api/v1/vendors/onboarding/store-email', route => route.fulfill({
    status: 202,
    json: { data: { sent: true, expires_at: '2026-09-22T12:00:00Z' }, meta: {}, errors: [] },
  }))
  await sendCode.click()
  const code = business.getByRole('textbox', { name: 'Six-digit code' })
  const feedback = business.getByText('Verification code sent. Expires at Sep 22, 2026, 8:00 PM (Asia/Manila).', { exact: true })
  await expect(code).toBeVisible()
  await expect(feedback).toBeVisible()
  const codeBounds = (await code.boundingBox())!
  const feedbackBounds = (await feedback.boundingBox())!
  expect(feedbackBounds.y).toBeGreaterThan(codeBounds.y + codeBounds.height)
  expect((await phone.boundingBox())!.y).toBeGreaterThan(feedbackBounds.y + feedbackBounds.height)
  expect((await business.getByRole('group', { name: 'Business identity', exact: true }).boundingBox())!.height).toBe(identity.height)
  await business.getByRole('region', { name: 'Store contact information' }).screenshot({ path: testInfo.outputPath('verification-email-code.png') })
  await email.fill('store@example.test')
  await expect(code).toBeHidden()

  await page.screenshot({ path: testInfo.outputPath('verification-business-type.png'), fullPage: true })
  await page.getByRole('textbox', { name: 'Company registered name' }).fill('Retained draft name')
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Registered Business Address', exact: true })).toBeFocused()
  await expect(page.getByRole('textbox', { name: 'Company registered name' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Find your business', exact: true })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('verification-address.png'), fullPage: true })
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Company registered name' })).toHaveValue('Retained draft name')
  await expect(page.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })).toBeVisible()
  await assertStepperFits(page, 'Store Verification', 4)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: testInfo.outputPath('verification-tax-header.png') })
  await page.getByRole('button', { name: '4 Privacy, Review and Submit' }).click()
  await expect(page.getByRole('checkbox', { name: /I acknowledge/ })).toBeVisible()
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Submit for Admin Review' })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Save verification draft' })).toHaveCount(0)
  await expect(page.getByRole('checkbox', { name: /I acknowledge/ })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  expect(errors).toEqual([])
})

test('setup previews media and switches every operational section without page overflow', async ({ page }, testInfo) => {
  await page.goto('/onboarding/setup')
  const preview = page.getByRole('complementary', { name: 'Store Profile Preview' })
  await expect(preview.getByRole('img', { name: 'Sample store banner' })).toBeVisible()
  await expect(preview.getByRole('img', { name: 'Sample store logo' })).toBeVisible()
  await expect(preview.getByText('Store location', { exact: true })).toHaveCount(0)
  await expect(preview.locator('dl')).toHaveCount(0)
  await page.getByRole('textbox', { name: 'Public store name' }).fill('Updated Supply Store')
  await expect(page.getByRole('textbox', { name: 'Public email' })).toHaveCount(0)
  await expect(page.getByRole('textbox', { name: 'Public phone' })).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
  const nameBox = await page.getByRole('textbox', { name: 'Public store name' }).boundingBox()
  const descriptionBox = await page.getByRole('textbox', { name: 'Store description' }).boundingBox()
  expect(nameBox?.width).toBe(descriptionBox?.width)
  await expect(preview.getByRole('heading', { name: 'Updated Supply Store' })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('setup-public-preview.png'), fullPage: true })
  await assertStepperFits(page, 'Store Setup', 5)
  await expect(page.getByLabel('Upload image')).toHaveCount(2)
  // Keep this layout check separate from the autosave/navigation race covered below.
  await expect(page.getByText('Saved', { exact: true })).toBeVisible()
  const labels = ['Fulfillment Configuration', 'Xendit TEST Connection', 'Store Operation', 'Review and Complete']
  for (const label of labels) {
    await page.getByRole('button', { name: 'Next', exact: true }).click()
    await expect(page.locator('#onboarding-section-title')).toHaveText(label)
    await expect(preview).not.toBeVisible()
    if (label === 'Fulfillment Configuration') {
      await expect(page.getByRole('radio', { name: 'No', exact: true })).toBeVisible()
      await expect(page.getByRole('group', { name: 'Services Capability' })).toBeVisible()
      await expect(page.getByRole('textbox', { name: 'Vehicle Name' })).toHaveCount(0)
      await page.getByRole('radio', { name: 'Self-Pickup Only', exact: true }).check()
      await expect(page.getByRole('region', { name: 'Delivery Configuration' })).toHaveCount(0)
      await page.getByRole('radio', { name: 'Vendor Delivery Only', exact: true }).check()
      await expect(page.getByRole('spinbutton', { name: 'Delivery radius (km)' })).toHaveCount(0)
      await expect(page.getByRole('spinbutton', { name: 'Vehicle maximum distance (km)' })).toHaveCount(0)
      await page.getByRole('combobox', { name: 'Vehicle Category' }).selectOption('TRUCK')
      await expect(page.getByRole('textbox', { name: 'Vehicle Name' })).toHaveCount(0)
      await page.getByRole('combobox', { name: 'Vehicle Type' }).selectOption('FLATBED_TRUCK')
      await expect(page.getByRole('textbox', { name: 'Vehicle Name' })).toBeVisible()
      await page.getByRole('textbox', { name: 'Vehicle Name' }).fill('Store truck')
      const selectImage = page.getByRole('button', { name: 'Select image', exact: true })
      await expect(selectImage).toBeVisible()
      // Measure every box in one frame, in page coordinates, so scrolling after the fill cannot skew the comparison.
      const handles = await Promise.all([
        page.getByRole('combobox', { name: 'Vehicle Category' }),
        page.getByRole('combobox', { name: 'Vehicle Type' }),
        page.getByRole('textbox', { name: 'Vehicle Brand' }),
        selectImage,
      ].map(locator => locator.elementHandle()))
      const [categoryBox, typeBox, brandBox, imageBox] = await page.evaluate(elements => elements.map(element => {
        const box = element!.getBoundingClientRect()
        return { x: box.x + scrollX, y: box.y + scrollY, width: box.width, height: box.height }
      }), handles)
      if (page.viewportSize()!.width >= 640) {
        expect(Math.abs(typeBox!.y - categoryBox!.y)).toBeLessThan(2)
        expect(typeBox!.x).toBeGreaterThan(categoryBox!.x + categoryBox!.width)
      } else {
        expect(typeBox!.y).toBeGreaterThan(categoryBox!.y + categoryBox!.height)
        expect(Math.abs(typeBox!.x - categoryBox!.x)).toBeLessThan(2)
      }
      if (page.viewportSize()!.width >= 768) expect(imageBox!.x).toBeGreaterThan(categoryBox!.x + categoryBox!.width)
      else expect(imageBox!.y).toBeGreaterThan(brandBox!.y + brandBox!.height)
      await expect(page.getByRole('region', { name: 'Vehicle 1 delivery rates' })).toContainText('Delivery rate calculator')
      await page.screenshot({ path: testInfo.outputPath('vehicle-upload-placeholder.png'), fullPage: true })

      await expect(page.getByLabel('Available for delivery')).toHaveCount(0)
      await expect(page.getByText(/Configured delivery coverage/)).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Save setup draft' })).toHaveCount(0)
      await page.getByRole('textbox', { name: 'Base Fee (₱)', exact: true }).fill('500')
      await page.getByRole('textbox', { name: 'Per-Kilometer Rate (₱/km)', exact: true }).fill('25.50')
      await page.getByRole('spinbutton', { name: 'Sample delivery distance (km)' }).fill('10')
      await page.getByRole('spinbutton', { name: 'Total vehicle trips' }).fill('2')
      await expect(page.getByText(/Estimated delivery charge/)).toContainText('1,510.00')
      await page.getByLabel('Vehicle Image', { exact: true }).setInputFiles({ name: 'vehicle.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aM1sAAAAASUVORK5CYII=', 'base64') })
      await expect(page.getByRole('img', { name: 'Vehicle image preview: Store truck' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Change image', exact: true })).toBeVisible()
      await expect(page.getByText(/Image preview unavailable/)).toHaveCount(0)
      await page.screenshot({ path: testInfo.outputPath('delivery-calculator-preview.png'), fullPage: true })

      await page.getByRole('radio', { name: 'Self-Pickup Only', exact: true }).check()
      await expect(page.getByRole('textbox', { name: 'Vehicle Name' })).toHaveCount(0)
      await page.getByRole('radio', { name: 'Both (Self-Pickup & Vendor Delivery)', exact: true }).check()
      await expect(page.getByRole('textbox', { name: 'Vehicle Name' })).toHaveValue('Store truck')
      await page.getByRole('combobox', { name: 'Vehicle Type' }).selectOption('CONCRETE_MIXER')
      await expect(page.getByRole('spinbutton', { name: 'Mixer Capacity (m³)' })).toBeVisible()
      await expect(page.getByRole('spinbutton', { name: 'Cargo Length (m)' })).toHaveCount(0)
    }
    if (label === 'Store Operation') {
      for (const day of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']) {
        await page.getByRole('combobox', { name: `${day} status` }).selectOption('CLOSED')
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  }
  await expect(page.getByRole('button', { name: 'Complete Store Setup' })).toBeDisabled()
  await page.getByRole('button', { name: '1 Public Store Profile' }).click()
  await expect(page.getByRole('textbox', { name: 'Public store name' })).toHaveValue('Updated Supply Store')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('button', { name: '2 Fulfillment Configuration' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#onboarding-section-title')).toBeFocused()
  await page.screenshot({ path: testInfo.outputPath('setup-fulfillment.png'), fullPage: true })
})

async function assertStepperFits(page: Page, area: string, count: number) {
  const nav = page.getByRole('navigation', { name: `${area} steps` })
  const buttons = nav.getByRole('button')
  await expect(buttons).toHaveCount(count)
  const geometry = await nav.evaluate(el => {
    const list = el.querySelector('ol')!
    const bounds = list.getBoundingClientRect()
    return { overflow: list.scrollWidth > list.clientWidth, rows: [...el.querySelectorAll('button')].map(button => {
      const box = button.getBoundingClientRect()
      return { top: box.top, height: box.height, fits: box.left >= bounds.left && box.right <= bounds.right + 1, fontSize: parseFloat(getComputedStyle(button).fontSize) }
    }) }
  })
  expect(geometry.overflow).toBe(false)
  for (const row of geometry.rows) { expect(row.fits).toBe(true); expect(row.fontSize).toBeGreaterThanOrEqual(14) }
  if (page.viewportSize()!.width >= 1024) {
    expect(new Set(geometry.rows.map(row => row.top)).size).toBe(1)
    expect(new Set(geometry.rows.map(row => row.height)).size).toBe(1)
  }
  // The page names its area; the former Onboarding area tabs were removed (2026-10-19).
  await expect(page.getByRole('heading', { name: area, exact: true }).first()).toBeVisible()
}


test('Business Information email lifecycle, validation, guards and evidence stay recoverable', async ({ page }, testInfo) => {
  let requested = 0
  let confirmed = 0
  let conflict = 'RESOURCE_VERSION_CONFLICT'
  const drafts: Record<string, unknown>[] = []
  await page.route('**/api/v1/vendors/onboarding/store-email', async route => {
    requested++
    await route.fulfill({ status: requested === 1 ? 503 : 200, contentType: 'application/json', body: JSON.stringify(requested === 1 ? { errors: [{ code: 'MAIL_UNAVAILABLE', message: 'Email delivery unavailable. Retry.' }] } : { data: { sent: true, expires_at: '2026-09-22T12:00:00Z' }, meta: {}, errors: [] }) })
  })
  await page.route('**/api/v1/vendors/onboarding/store-email/confirm', async route => {
    confirmed++
    const email = route.request().postDataJSON().email
    await route.fulfill({ status: confirmed === 1 ? 422 : 200, contentType: 'application/json', body: JSON.stringify(confirmed === 1 ? { errors: [{ code: 'OTP_INVALID_OR_EXPIRED', message: 'Invalid or expired code. Try again.' }] } : { data: { step_completion: [], requirements: [], drafts: [{ workstream: 'STORE_VERIFICATION', lock_version: 3 }], lock_version: 9, organization: { business_type: 'CORPORATION', store_email: email, store_email_verified: true, store_name: 'Sample Building Supply', lock_version: 9 }, permissions: ['vendor.onboarding.manage'], verification: { status: 'IN_PROGRESS', representative: { id_type: 'PASSPORT' }, documents: [reviewedCor, reviewedRepresentativeId] }, setup: { status: 'IN_PROGRESS' }, sections: {}, activation: { status: 'NOT_READY' }, welcome_required: false }, meta: {}, errors: [] }) })
  })
  await page.route('**/api/v1/vendors/onboarding/verification', async route => {
    drafts.push(route.request().postDataJSON())
    await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ errors: [{ code: conflict, message: 'Stale record' }] }) })
  })
  await page.route('**/api/v1/vendors/onboarding/files/private-cross-vendor', async route => route.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ errors: [{ code: 'FORBIDDEN', message: 'This evidence is unavailable to your account.' }] }) }))
  await page.goto('/onboarding/verification')
  await page.getByRole('group', { name: 'Business and Compliance Evidence' }).getByRole('button', { name: 'View submitted document' }).click()
  // The server's reason is shown for evidence another account owns.
  await expect(page.getByRole('alert').filter({ hasText: 'This evidence is unavailable to your account.' }).first()).toBeVisible()
  // A forbidden response is treated as access denial: private snapshots clear, then Try again reloads the form.
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByLabel('Relationship to the business')).toBeVisible()
  for (const role of ['EMPLOYEE', 'ACCOUNTANT', 'AUTHORIZED_REPRESENTATIVE', 'OFFICER']) {
    await page.getByLabel('Relationship to the business').selectOption(role)
    await expect(page.getByRole('checkbox', { name: 'Use accepted registration evidence for this officer' })).toHaveCount(role === 'OFFICER' ? 1 : 0)
  }
  await expect(page.locator('input[name="store_email"]')).toHaveCount(1)
  const email = page.getByRole('textbox', { name: 'Store email', exact: true })
  const contacts = page.getByRole('region', { name: 'Store contact information' })
  const original = await email.boundingBox()
  await page.getByRole('button', { name: 'Change', exact: true }).click()
  expect((await email.boundingBox())!.width).toBe(original!.width)
  await email.fill('replacement@example.test')
  await expect(contacts.getByText('Verified', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Send Code', exact: true }).click()
  await expect(page.getByText('Email delivery unavailable. Retry.')).toBeVisible()
  await page.getByRole('button', { name: 'Send Code', exact: true }).click()
  await page.getByRole('textbox', { name: 'Six-digit code' }).fill('123456')
  await page.getByRole('button', { name: 'Confirm email', exact: true }).click()
  await expect(page.getByText('Invalid or expired code. Try again.')).toBeVisible()
  await email.fill('changed@example.test')
  await expect(page.getByRole('textbox', { name: 'Six-digit code' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Send Code', exact: true }).click()
  await page.getByRole('textbox', { name: 'Six-digit code' }).fill('123456')
  await page.getByRole('button', { name: 'Confirm email', exact: true }).click()
  await expect(email).toHaveAttribute('readonly', '')
  await expect(contacts.getByText('Verified', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Change', exact: true }).click()
  await email.fill('pending@example.test')
  await expect(contacts.getByText('Verified', { exact: true })).toHaveCount(0)
  const tin = page.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })
  await tin.fill('123-456-789-000')
  for (const label of ['Sole Proprietorship', 'Partnership', 'Corporation', 'Cooperative']) {
    await page.getByRole('radio', { name: label, exact: true }).check()
    await expect(page.getByRole('group', { name: 'Authorized Representative / Authorized Signatory' })).toHaveCount(label === 'Sole Proprietorship' ? 0 : 1)
    await expect(page.getByRole('textbox', { name: 'Company registered name' })).toHaveCount(0)
    await expect(page.getByRole('textbox', { name: 'Surname', exact: true })).toHaveCount(0)
  }
  await page.getByRole('radio', { name: 'Corporation', exact: true }).check()
  await expect(page.getByText('Updating applicable requirements…')).toHaveCount(0)
  await expect(tin).toBeHidden()
  await page.getByRole('button', { name: 'Finish Later' }).click()
  const stale = page.getByText('This draft changed in another session. Reload the latest version before saving again. Your unsaved edits are still on this page.')
  await expect(stale).toBeVisible()
  // Autosave may send earlier drafts; Finish Later sends the latest one.
  expect(drafts.at(-1)).toMatchObject({ lock_version: 9, draft_lock_version: 3 })
  expect(drafts.at(-1)).toMatchObject({ remove_pending_document_keys: expect.arrayContaining(['bir_cor', 'representative_identity', 'business_registration']) })
  expect(JSON.parse(String(drafts.at(-1)!.form_state))).toMatchObject({ tin: [''] })
  conflict = 'STALE_VERSION'
  // Settle any earlier autosave and scrolling before counting this explicit retry.
  const finishLater = page.getByRole('button', { name: 'Finish Later' })
  await finishLater.click({ trial: true })
  const saves = drafts.length
  await finishLater.click()
  await expect(stale).toBeVisible()
  await expect.poll(() => drafts.length).toBe(saves + 1)
  await assertStepperFits(page, 'Store Verification', 4)
  await page.screenshot({ path: testInfo.outputPath('business-information-evidence.png'), fullPage: true })
})


test('tax information uses one combined TIN and reviews COR beside tax identity', async ({ page }) => {
  await page.goto('/onboarding/verification')
  const panel = page.getByRole('group', { name: 'Tax Information', exact: true })
  await expect(page.getByText('Office & Branch Details')).toHaveCount(0)
  await expect(panel.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)', exact: true })).toBeVisible()
  await page.getByRole('radio', { name: 'VAT Registered', exact: true }).check()
  await page.getByRole('radio', { name: 'Non-VAT Registered', exact: true }).check()
  await expect(panel.getByText('Withholding information · FIN-04A')).toHaveCount(0)
  await expect(panel.getByText(/Verified VAT status:/)).toHaveCount(0)
  const cor = panel.locator('input[type=file]')
  await cor.setInputFiles({ name: 'registration.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test attachment') })
  await expect(panel.getByRole('button', { name: 'Preview document', exact: true })).toBeVisible()
  await expect(panel.getByRole('button', { name: 'Upload reviewed file' })).toHaveCount(0)
  await panel.getByRole('button', { name: 'Remove' }).click()
  await expect(panel.getByRole('button', { name: 'Preview document', exact: true })).toHaveCount(0)
  await expect(panel.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)', exact: true })).toBeHidden()
})


test('supplier custom categories can be added and removed without duplicate subtitles', async ({ page }, testInfo) => {
  await page.goto('/onboarding/verification')
  await page.getByRole('button', { name: '3 Supplier Type / Classification' }).click()
  await expect(page.getByRole('heading', { name: 'Supplier Type / Classification', exact: true })).toBeVisible()
  await expect(page.getByText('Supplier classification', { exact: true })).toHaveCount(0)
  await page.getByRole('checkbox', { name: /^Other Category/ }).check()
  const input = page.getByRole('textbox', { name: 'Other category', exact: true })
  await input.fill('Acoustic panels')
  await page.getByRole('button', { name: 'Add category', exact: true }).click()
  await input.fill('Reclaimed bricks')
  await input.press('Enter')
  await expect(page.getByRole('list', { name: 'Added custom categories' }).getByRole('listitem')).toHaveCount(2)
  await page.getByRole('button', { name: 'Remove Acoustic panels' }).click()
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Remove Reclaimed bricks' })).toBeVisible()
  let classification: unknown
  await page.route('**/vendors/onboarding/verification', async route => {
    classification = JSON.parse(route.request().postDataJSON().form_state)
    await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ errors: [{ code: 'STALE_VERSION', message: 'Reload before saving.' }] }) })
  })
  await page.getByRole('radio', { name: 'Specialized Supplier' }).check()
  await page.getByRole('button', { name: 'Finish Later' }).click()
  await expect.poll(() => classification).toMatchObject({ supplier_type: ['SPECIALIZED_SUPPLIER'], niches: ['Other Category'], custom_labels: ['Reclaimed bricks'] })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('supplier-classification.png'), fullPage: true })
})


test('pending evidence stays in its card and tax details wait for a replacement scan', async ({ page }, testInfo) => {
  await page.goto('/onboarding/verification')
  await page.getByRole('radio', { name: 'Sole Proprietorship', exact: true }).check()
  await expect(page.getByRole('textbox', { name: 'Registered Business Name', exact: true })).toHaveCount(0)
  await page.getByRole('combobox', { name: 'Government ID type', exact: true }).selectOption('DRIVERS_LICENSE')
  const input = page.getByLabel('Select ID Front', { exact: true })
  const chooseFile = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Choose file for ID Front', exact: true }).click()
  const longName = 'business-identification-'.repeat(9) + '.png'
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64')
  await (await chooseFile).setFiles({ name: longName, mimeType: 'image/png', buffer: png })
  await expect(page.getByAltText('ID Front selected preview')).toBeVisible()
  await expect(page.getByText(longName, { exact: false })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Upload reviewed file' })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await input.setInputFiles({ name: 'replacement.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test preview') })
  await expect(page.getByText('replacement.pdf', { exact: false })).toBeVisible()
  await expect(page.getByAltText('ID Front selected preview')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Replace file for ID Front', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Preview document', exact: true }).click()
  const preview = page.getByRole('dialog', { name: 'Document preview' })
  await expect(preview.locator('iframe[title="replacement.pdf"]')).toHaveAttribute('src', /^blob:/)
  await preview.getByRole('button', { name: 'Close preview', exact: true }).click()
  await page.getByRole('button', { name: 'Remove', exact: true }).click()
  await expect(page.getByText('replacement.pdf', { exact: false })).toHaveCount(0)
  const tin = page.getByRole('textbox', { name: 'Taxpayer Identification Number (TIN)' })
  const bir = page.getByRole('heading', { name: 'BIR Certificate of Registration (BIR Form 2303)', exact: true })
  const references = page.getByLabel('BIR Certificate of Registration (BIR Form 2303) No.', { exact: true })
  await expect(references).toBeHidden()
  await expect(tin).toBeHidden()
  await page.getByLabel('Select BIR Certificate of Registration (BIR Form 2303)', { exact: true }).setInputFiles({ name: longName, mimeType: 'image/png', buffer: png })
  await expect(references).toBeHidden()
  await expect(tin).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await bir.scrollIntoViewIfNeeded()
  await page.screenshot({ path: testInfo.outputPath('pending-evidence-tax-layout.png') })
})


test('commission panel is above Privacy with explicit scroll-gated acceptance and absent from setup', async ({ page }, testInfo) => {
  await page.goto('/onboarding/verification')
  await page.getByRole('button', { name: '4 Privacy, Review and Submit' }).click()
  const commission = page.getByRole('region', { name: 'Commission Terms', exact: true })
  await expect(commission).toBeVisible()
  const privacy = page.getByRole('heading', { name: 'Privacy Notice', exact: true })
  expect((await commission.boundingBox())!.y).toBeLessThan((await privacy.boundingBox())!.y)
  const checkbox = commission.getByRole('checkbox')
  await expect(checkbox).not.toBeChecked()
  await expect(checkbox).toBeDisabled()
  await commission.getByText('Read the full commission terms').click()
  const reader = commission.getByRole('region', { name: 'Current commission agreement' })
  await reader.evaluate(element => { element.scrollTop = element.scrollHeight; element.dispatchEvent(new Event('scroll', { bubbles: true })) })
  await expect(checkbox).toBeEnabled()
  await checkbox.check()
  await commission.getByRole('button', { name: 'Accept commission terms' }).click()
  await expect(commission.getByRole('status')).toHaveText('Current commission terms accepted for this organization.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('commission-panel.png'), fullPage: true })
  await page.goto('/onboarding/setup')
  await expect(page.getByRole('navigation', { name: 'Store Setup steps' }).getByRole('button')).toHaveCount(5)
  await expect(page.getByRole('heading', { name: 'Commission Terms', exact: true })).toHaveCount(0)
})


test('Xendit panel connects inline and preserves connection on reload', async ({ page }, testInfo) => {
  await page.goto('/onboarding/setup')
  await page.getByRole('button', { name: '3 Xendit TEST Connection' }).click()
  const panel = page.getByRole('region', { name: 'Xendit connection', exact: true })
  await expect(panel.getByText(/Xendit will not send a Vendor registration invitation in TEST/)).toBeVisible()
  await expect(panel.getByRole('textbox')).toHaveCount(0)
  await panel.getByRole('button', { name: 'Connect Xendit' }).click()
  await expect(panel.getByText('Xendit — Connected', { exact: true })).toBeVisible()
  await expect(panel.getByText('The xenPlatform TEST sub-account is connected. You can now proceed to the next step.')).toBeVisible()
  expect(page.context().pages()).toHaveLength(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('xendit-connection.png'), fullPage: true })
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.locator('#onboarding-section-title')).toHaveText('Store Operation')
  await page.reload()
  await page.getByRole('button', { name: '3 Xendit TEST Connection' }).click()
  await expect(panel.getByText('Xendit — Connected', { exact: true })).toBeVisible()
})

test('Xendit panel handles provider failure and retry', async ({ page }) => {
  await page.route('**/api/v1/vendors/onboarding/payment-connection', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ data: null, meta: {}, errors: [{ code: 'PROVIDER_UNAVAILABLE', message: 'MateryalPH could not connect your store to Xendit. Please try again.' }] }) }), { times: 1 })
  await page.goto('/onboarding/setup')
  await page.getByRole('button', { name: '3 Xendit TEST Connection' }).click()
  const panel = page.getByRole('region', { name: 'Xendit connection', exact: true })
  await panel.getByRole('button', { name: 'Connect Xendit' }).click()
  await expect(panel.getByRole('alert')).toContainText('Please try again.')
  await expect(panel.getByText('Not Connected', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await panel.getByRole('button', { name: 'Connect Xendit' }).click()
  await expect(panel.getByText('Xendit — Connected', { exact: true })).toBeVisible()
})

test('browser history saves drafts, retains failed edits and resumes saved progress', async ({ page }, testInfo) => {
  const saved = {
    lock_version: 1, step_completion: [], requirements: [], drafts: [],
    organization: { store_name: 'History Supply', lock_version: 1 }, welcome_required: false,
    permissions: ['vendor.onboarding.manage', 'vendor.onboarding.submit'],
    verification: { status: 'NOT_STARTED' },
    setup: { status: 'IN_PROGRESS', profile: { public_store_name: 'History Supply', description: 'Original description' } },
    activation: { status: 'NOT_READY', readiness: { ready: false, blockers: [] } }, sections: {},
  }
  let attempts = 0
  await page.route(/\/api\/v1\/vendors?\/onboarding$/, route => route.fulfill({ json: { data: saved, meta: {}, errors: [] } }))
  await page.route('**/api/v1/vendors/onboarding/setup', async route => {
    attempts++
    if (attempts === 1) {
      await route.fulfill({ status: 503, json: { data: null, meta: {}, errors: [{ code: 'SERVICE_UNAVAILABLE', message: 'Draft saving is temporarily unavailable.' }] } })
      return
    }
    const input = route.request().postDataJSON()
    saved.setup.profile.description = input.description
    saved.setup.profile.public_store_name = input.public_store_name
    saved.organization.lock_version++
    saved.lock_version++
    await route.fulfill({ json: { data: saved, meta: {}, errors: [] } })
  })
  await page.goto('/dashboard')
  await page.getByRole('link', { name: 'Continue Store Setup', exact: true }).click()
  const description = page.getByRole('textbox', { name: 'Store description' })
  await description.fill('Keep these edits through browser history')
  await page.goBack()
  await expect(page.getByText(/Draft saving is temporarily unavailable/)).toBeVisible()
  await expect(description).toHaveValue('Keep these edits through browser history')
  await page.getByRole('button', { name: 'Retry save' }).click()
  await expect(page.getByText('Saved', { exact: true })).toBeVisible()
  await page.goBack()
  await expect(page.getByText('Limited-Access Vendor Dashboard')).toBeVisible()
  await page.goForward()
  await expect(description).toHaveValue('Keep these edits through browser history')
  await page.reload()
  await expect(description).toHaveValue('Keep these edits through browser history')
  expect(attempts).toBe(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('resumed-setup.png'), fullPage: true })
})
