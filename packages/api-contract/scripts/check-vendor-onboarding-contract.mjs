import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { parse } from 'yaml'

const root = fileURLToPath(new URL('../', import.meta.url))
const spec = parse(readFileSync(resolve(root, 'openapi.yaml'), 'utf8'))
assert.deepEqual(spec.components.schemas.VendorOnboardingStep.properties.progress_status.enum, ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'NOT_APPLICABLE'])
assert.match(spec.components.schemas.VendorOnboardingStep.properties.progress_status.description, /never Admin approval/)
let routes
if (process.argv[2]) routes = JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''))
else {
  const result = spawnSync('php', ['artisan', 'route:list', '--json', '--path=api/v1'], { cwd: resolve(root, '../../services/api'), encoding: 'utf8', timeout: 60000 })
  assert.equal(result.status, 0, 'Laravel route export failed; provide an isolated route:list --json export as the first argument.')
  routes = JSON.parse(result.stdout)
}

const actual = new Map(routes.flatMap(route => route.method.split('|').filter(method => method !== 'HEAD').map(method => [`${method} /${route.uri}`, route])))
const hasMiddleware = (route, ...names) => names.some(name => route.middleware.includes(name))
const phaseThreePaths = new Set([
  '/admin/dashboard',
  '/admin/dashboard/audit',
  '/vendor/onboarding',
  '/vendors/onboarding',
  '/vendors/onboarding/requirements',
  '/vendors/onboarding/verification',
  '/vendors/onboarding/verification/private-draft',
  '/vendors/onboarding/verification/submit',
  '/vendors/onboarding/verification/commission',
  '/vendors/onboarding/setup',
  '/vendors/onboarding/setup/complete',
  '/vendors/onboarding/welcome/dismiss',
  '/vendors/onboarding/address/geocode',
  '/vendors/onboarding/address/areas',
  '/vendors/onboarding/address/autocomplete',
  '/vendors/onboarding/address/place',
  '/vendors/onboarding/address/resolve',
  '/vendors/onboarding/address/pin',
  '/vendors/onboarding/store-email',
  '/vendors/onboarding/store-email/confirm',
  '/vendors/onboarding/documents',
  '/vendors/onboarding/documents/{fileId}/extract-identity',
  '/vendors/onboarding/documents/{fileId}/extract-business-evidence',
  '/vendors/onboarding/documents/pending/{requirementKey}',
  '/vendors/onboarding/media',
  '/vendors/onboarding/media/{mediaId}',
  '/vendors/onboarding/files/{fileId}',
  '/vendors/onboarding/payment-connection',
  '/vendors/onboarding/payment-connection/reconcile',
  '/vendors/onboarding/activation',
  '/vendors/account/invitations',
  '/admin/vendor-verification',
  '/admin/vendor-verification/{organizationId}',
  '/admin/vendor-verification/{organizationId}/requirements/{requirementKey}/decision',
  '/admin/vendor-verification/files/{fileId}',
  '/admin/vendor-verification/{organizationId}/restrict',
  '/admin/vendor-verification/{organizationId}/restore',
  '/vendor-onboarding-files/{fileId}/content',
  '/webhooks/xendit/account-verification',
])
const expected = new Set()

for (const path of ['/vendors/onboarding/address/autocomplete', '/vendors/onboarding/address/place', '/vendors/onboarding/address/pin']) {
  const operation = spec.paths[path].post
  assert.deepEqual(operation.security, [{ accessCookie: [], webCsrf: [] }])
  assert.ok(operation.responses['422'] && operation.responses['503'], `${path} must distinguish invalid selections from provider outages`)
}
assert.equal(spec.components.schemas.LocationSuggestionEnvelope.properties.data.maxItems, 5)
assert.deepEqual(spec.components.schemas.VendorAddressPlaceRequest.required, ['place_id', 'session_token'])
assert.match(spec.components.schemas.VendorOnboardingSnapshot.properties.verification.description, /address_map_preview.*resolution_expired/s)

assert.deepEqual(spec.components.schemas.GovernmentIdType.enum, ['NATIONAL_ID', 'DRIVERS_LICENSE', 'PASSPORT', 'UMID'])
assert.deepEqual(spec.components.schemas.VendorIdentityExtraction.properties.status.enum, ['EXTRACTED', 'FAILED', 'UNAVAILABLE', 'UNSUPPORTED'])
assert.equal(spec.components.schemas.VendorIdentitySuggestions.additionalProperties, false)
assert.ok(!('raw_text' in spec.components.schemas.VendorIdentitySuggestions.properties))
assert.deepEqual(spec.paths['/vendors/onboarding/documents/{fileId}/extract-identity'].post.security, [{ accessCookie: [], webCsrf: [] }])
const idExtraction = spec.paths['/vendors/onboarding/documents/{fileId}/extract-identity'].post
assert.match(idExtraction.description, /two-sided ID needs an uploaded, safe back/)
assert.match(idExtraction.description, /Passports require the data page/)
assert.ok(idExtraction.responses['409'])
assert.deepEqual(spec.components.schemas.VendorVerificationDraft.properties.remove_pending_document_keys.items.enum, [
  'identity_evidence', 'identity_back_evidence', 'representative_identity', 'representative_identity_back', 'authority_to_act', 'bir_cor', 'business_registration', 'lgu_permit',
])
assert.equal(spec.components.schemas.VendorDocumentUpload.properties.draft_lock_version.minimum, 0)
const privateDraft = spec.paths['/vendors/onboarding/verification/private-draft'].get
assert.deepEqual(privateDraft.security, [{ accessCookie: [] }])
assert.equal(privateDraft.responses['200'].headers['Cache-Control'].schema.const, 'no-store, private')
assert.deepEqual(Object.keys(spec.components.schemas.VendorVerificationPrivateDraft.properties), ['identity_id_number', 'representative_id_number', 'tin'])
assert.equal(spec.components.schemas.VendorVerificationPrivateDraft.additionalProperties, false)
assert.deepEqual(spec.paths['/vendors/onboarding/documents/{fileId}/extract-business-evidence'].post.security, [{ accessCookie: [], webCsrf: [] }])
assert.deepEqual(spec.components.schemas.VendorBusinessEvidenceExtraction.properties.requirement_key.enum, ['bir_cor', 'business_registration', 'lgu_permit'])
assert.equal(spec.components.schemas.VendorBusinessEvidenceSuggestions.additionalProperties, false)
assert.ok(!('document_number' in spec.components.schemas.VendorBusinessEvidenceSuggestions.properties))
assert.match(spec.paths['/vendors/onboarding/documents/{fileId}/extract-business-evidence'].post.description, /Layouts that omit VAT classification/)
const evidenceDocument = spec.components.schemas.AdminVendorVerificationDetail.properties.documents.items
assert.match(evidenceDocument.description, /ocr_document_number, a nullable string/)
const adminScan = evidenceDocument.properties.ocr_fields
assert.equal(adminScan.additionalProperties, false)
for (const key of ['id_number', 'tin', 'raw_text']) assert.ok(!(key in adminScan.properties))
for (const key of ['id_number_last4', 'tin_last4']) assert.equal(adminScan.properties[key].maxLength, 4)
for (const key of ['issue_date', 'expiration_date']) {
  assert.deepEqual(adminScan.properties[key], { type: 'string', format: 'date' })
  assert.ok(!(key in spec.components.schemas.VendorBusinessEvidenceSuggestions.properties))
}
const verificationSubmit = spec.paths['/vendors/onboarding/verification/submit'].post
assert.match(verificationSubmit.description, /require complete, readable OCR/)
assert.ok(verificationSubmit.responses['422'])

for (const [path, method] of [['/stores', 'get'], ['/stores/{storeId}/profile', 'get']]) {
  const operation = spec.paths[path]?.[method]
  assert.ok(operation, `Public Store path missing from OpenAPI: ${path}`)
  const route = actual.get(`GET /api/v1${path}`)
  assert.ok(route, `Laravel public Store route missing: ${path}`)
  assert.ok(!hasMiddleware(route, 'auth:api', 'Illuminate\\Auth\\Middleware\\Authenticate:api'), `Public Store route unexpectedly requires a Vendor session: ${path}`)
  const ref = operation.responses?.['200']?.content?.['application/json']?.schema?.$ref
  assert.ok(spec.components.schemas[ref?.split('/').at(-1)], `Public Store response envelope missing: ${path}`)
}
assert.equal(spec.components.schemas.VendorSetupDraft.properties.operating_schedule.minItems, 7)
assert.equal(spec.components.schemas.VendorSetupDraft.properties.operating_schedule.maxItems, 7)
assert.deepEqual(spec.components.schemas.VendorSetupDraft.properties.public_store_name.type, ['string', 'null'])
assert.match(spec.components.schemas.VendorSetupDraft.properties.public_store_name.description, /required for Store Setup completion/)
assert.match(spec.paths['/vendors/onboarding/verification/submit'].post.description, /before revalidating transient map/)
assert.deepEqual(spec.components.schemas.StoreOperatingDay.properties.status.enum, ['OPEN', 'CLOSED'])
assert.equal(spec.components.schemas.VendorOnboardingSnapshot.properties.setup.properties.operating_schedule.items.$ref, '#/components/schemas/StoreOperatingDay')

for (const path of phaseThreePaths) {
  const item = spec.paths[path]
  assert.ok(item, `Phase 3 path missing from OpenAPI: ${path}`)
  for (const [method, operation] of Object.entries(item)) {
    if (! ['get', 'post', 'patch', 'delete'].includes(method)) continue
    const key = `${method.toUpperCase()} /api/v1${path}`
    expected.add(key)
    const route = actual.get(key)
    assert.ok(route, `Laravel route missing from Phase 3 contract: ${key}`)

    const webhook = path.startsWith('/webhooks/')
    if (! webhook) {
      assert.ok(hasMiddleware(route, 'auth:api', 'Illuminate\\Auth\\Middleware\\Authenticate:api'), `Passport guard missing: ${key}`)
      const privateStream = path === '/vendor-onboarding-files/{fileId}/content'
      const admin = path.startsWith('/admin/')
      const audience = admin ? 'ADMIN' : 'VENDOR'
      const transport = 'WEB'
      assert.ok(privateStream
        ? hasMiddleware(route, 'account.access', 'App\\Http\\Middleware\\RequireAccountAccess')
        : hasMiddleware(route, `account.access:${audience}`, `App\\Http\\Middleware\\RequireAccountAccess:${audience}`), `Portal authorization missing: ${key}`)
      assert.ok(hasMiddleware(route, `auth.transport:${transport}`, `App\\Http\\Middleware\\SetAuthTransport:${transport}`), `Transport guard missing: ${key}`)
      if (path !== '/vendor-onboarding-files/{fileId}/content') assert.ok(hasMiddleware(route, 'web.csrf', 'App\\Http\\Middleware\\VerifyAccountCsrf'), `Web CSRF guard missing: ${key}`)
    }

    for (const response of Object.values(operation.responses)) {
      const responseSchema = response.content?.['application/json']?.schema
      if (! responseSchema) continue
      const reference = responseSchema.$ref
      assert.ok(reference, `${operation.operationId} needs a defined response envelope`)
      assert.ok(spec.components.schemas[reference.split('/').at(-1)], `${operation.operationId} references an unknown response schema`)
    }
  }
}

for (const key of actual.keys()) {
  if (/ \/api\/v1\/(vendor\/onboarding|vendors\/onboarding|admin\/vendor-verification|vendor-onboarding-files|webhooks\/xendit\/account-verification)/.test(key)) {
    assert.ok(expected.has(key), `Laravel Phase 3 route missing from OpenAPI: ${key}`)
  }
}

for (const path of [
  '/vendors/onboarding/verification/submit',
  '/vendors/onboarding/verification/commission',
  '/vendors/onboarding/setup/complete',
  '/vendors/onboarding/payment-connection',
  '/vendors/onboarding/activation',
  '/vendors/account/invitations',
  '/admin/vendor-verification/{organizationId}/requirements/{requirementKey}/decision',
  '/admin/vendor-verification/{organizationId}/restrict',
  '/admin/vendor-verification/{organizationId}/restore',
]) {
  const operation = spec.paths[path].post
  assert.ok(operation.parameters?.some(parameter => parameter.name === 'Idempotency-Key' && parameter.required), `${path} must require Idempotency-Key`)
}

const draft = spec.components.schemas.VendorVerificationDraft.properties
const tax = draft.tax_profile.properties
assert.equal(tax.owner_attested.deprecated, true)
assert.match(tax.owner_attested.description, /do not require it/)
assert.equal(tax.tin.pattern, '^(?:[0-9]{12,14}|[0-9]{3}-[0-9]{3}-[0-9]{3}-[0-9]{3,5})$')
assert.equal(tax.tin.writeOnly, true)
assert.equal(tax.branch_code, undefined)
assert.equal(tax.branch_code_length, undefined)
assert.equal(tax.head_office, undefined)
assert.equal(draft.representative.properties.id_number.writeOnly, true)
assert.deepEqual(spec.components.schemas.AdminVendorVerificationDecision.properties.authority_scopes.items.enum, ['TAX_DECLARATIONS', 'COMMISSION_AGREEMENT', 'PAYMENT_CONFIGURATION'])
assert.deepEqual(spec.components.schemas.AdminVendorVerificationDecision.properties.requirement_versions.additionalProperties, { type: 'integer', minimum: 1 })

console.log(`Phase 3 contract passed: ${expected.size} Vendor/Admin operations match Laravel routes; private tax, representative, and authority schemas verified.`)

for (const field of ['requirements', 'drafts', 'lock_version']) assert.ok(spec.components.schemas.VendorOnboardingSnapshot.required.includes(field), `Authoritative snapshot is missing ${field}`)
assert.deepEqual(spec.components.schemas.StoreActivationBlocker.required, ['key', 'condition', 'reason'])

assert.equal(spec.paths['/vendors/onboarding/address/areas'].get.operationId, 'searchVendorAddressAreas')
assert.equal(spec.paths['/vendors/onboarding/address/pin'].post.operationId, 'resolveVendorAddressPin')
assert.deepEqual(spec.components.schemas.VendorAddressSelection.anyOf.map(option => option.required), [['province', 'city_municipality', 'barangay'], ['province_code', 'city_code', 'psgc_code']])
assert.match(draft.address.description, /PSGC codes are optional/)
assert.ok(spec.components.schemas.VendorAddressSelection.properties.pin_token)
const { VendorAddressSelectionToJSON, VendorAddressSelectionFromJSON } = createRequire(import.meta.url)('../generated/typescript/dist/models/VendorAddressSelection.js')
const namedAddress = { province: 'Metro Manila', cityMunicipality: 'Quezon City', barangay: 'Alicia', street: '1 Test Street', postalCode: '1100', pinToken: 'fixture-pin' }
const namedWire = JSON.parse(JSON.stringify(VendorAddressSelectionToJSON(namedAddress)))
assert.deepEqual(namedWire, { province: 'Metro Manila', city_municipality: 'Quezon City', barangay: 'Alicia', pin_token: 'fixture-pin', street: '1 Test Street', postal_code: '1100' })
assert.equal(VendorAddressSelectionFromJSON(namedWire).cityMunicipality, namedAddress.cityMunicipality)

assert.equal(draft.classification.properties.custom_labels.items.maxLength, 60)
assert.equal(draft.classification.properties.custom_labels.type, 'array')

assert.equal(Object.hasOwn(draft, 'contacts'), false, 'Retired primary contacts must not be exposed')

assert.equal(spec.components.schemas.VendorDocument.properties.status.enum[0], 'PENDING_SUBMISSION')
assert.equal(spec.components.schemas.VendorDocument.properties.version.minimum, 0)
assert.ok(draft.form_state)

assert.equal(draft.classification.properties.custom_labels.items.minLength, 2)
assert.match(draft.address.description, /source MANUAL.*null coordinates/)

assert.deepEqual(spec.components.schemas.VendorCommissionAcceptance.required, ['organization_lock_version', 'agreement_version_id', 'accepted'])
assert.deepEqual(spec.components.schemas.VendorSetupComplete.required, ['organization_lock_version'])
assert.equal(spec.components.schemas.VendorSetupComplete.properties.commission_terms_accepted, undefined)

const vehicleSchema = spec.components.schemas.VendorSetupDraft.properties.vehicles
assert.equal(vehicleSchema.maxItems, undefined, 'Vehicle configurations must not have a fixed count cap')
for (const field of ['vehicle_category', 'vehicle_type', 'custom_type_name', 'brand', 'mixer_capacity_m3', 'image_file_id', 'active']) assert.ok(vehicleSchema.items.properties[field])
assert.ok(spec.components.schemas.VendorMediaUpload.properties.kind.enum.includes('VEHICLE_IMAGE'))
assert.match(spec.components.schemas.VendorSetupDraft.properties.delivery.properties.maximum_distance_km.description, /50 km/)

assert.equal(spec.components.schemas.VendorSetupDraft.properties.form_state.type, 'string')
assert.equal(spec.components.schemas.VendorSetupDraft.properties.form_state.maxLength, 65536)

const connectPayment = spec.paths['/vendors/onboarding/payment-connection'].post
assert.equal(connectPayment.operationId, 'connectVendorPayment')
assert.match(connectPayment.description, /POST \/v2\/accounts/)
assert.equal(connectPayment.requestBody, undefined, 'Provider IDs and invitations must never be client supplied')
assert.ok(connectPayment.responses['503'])
assert.deepEqual(spec.components.schemas.XenditAccountVerificationWebhook.required, ['event', 'created', 'data'])
assert.deepEqual(spec.components.schemas.XenditAccountVerificationWebhook.properties.event.enum, ['account.registered', 'account.activated'])

assert.deepEqual(spec.components.schemas.VendorPaymentOnboarding.required, ['status', 'environment'])
assert.deepEqual(spec.components.schemas.VendorPaymentOnboarding.properties.status.enum, ['NOT_CONNECTED', 'CONNECTING', 'PENDING', 'CONNECTED_TEST', 'CONNECTION_FAILED'])
assert.equal(spec.components.schemas.VendorPaymentOnboarding.properties.invitation_url, undefined)

// Team monitoring counts all matching historical records, with bounded windows and safe detail fields.
const tracking = spec.paths['/vendors/account/activity'].get
assert.deepEqual(tracking.parameters.map(parameter => parameter.name), ['page', 'member_id', 'role', 'days', 'category', 'from', 'to'])
assert.deepEqual(tracking.parameters.find(parameter => parameter.name === 'days').schema.enum, [7, 30, 90])
const trackingMeta = spec.components.schemas.VendorTeamActivityEnvelope.properties.meta
for (const field of ['total', 'total_events', 'succeeded_events', 'failed_events', 'categories']) assert(trackingMeta.required.includes(field))
for (const field of ['category', 'correlation_id']) assert(spec.components.schemas.VendorTeamActivity.required.includes(field))
assert(!('body' in spec.components.schemas.VendorTeamActivity.properties))
console.log('Team tracking contract passed: filters, complete summaries, attribution and private-content boundary.')

// Role statistics: one member at a time, optional role groups, peso values only when visible, no message content.
const performance = spec.paths['/vendors/account/activity/performance'].get
assert.deepEqual(performance.parameters.map(parameter => [parameter.name, parameter.required]), [['member_id', true], ['from', false], ['to', false]])
const performanceSchema = spec.components.schemas.VendorTeamPerformance
assert.deepEqual(performanceSchema.required, ['member_id', 'role', 'timezone', 'sales_value_visible', 'activity', 'trend'])
for (const group of ['sales', 'quotations', 'orders', 'disputes', 'inventory', 'fulfillment']) assert(group in performanceSchema.properties && !performanceSchema.required.includes(group))
assert(!spec.components.schemas.VendorTeamSalesPerformance.required.includes('value_centavos'))
assert.deepEqual(performanceSchema.properties.trend.properties.metric.enum, ['SALES', 'INVENTORY_UPDATES', 'HANDOVERS', 'ACTIONS'])
for (const name of ['VendorTeamSalesPerformance', 'VendorTeamFulfillmentPerformance']) for (const field of ['body', 'buyer_name', 'buyer_id']) assert(!(field in spec.components.schemas[name].properties))
console.log('Team performance contract passed: member scope, role groups, Owner-only peso values and content boundary.')

// Draft selection, activation intent and current new-order availability are separate contracts.
assert.equal(spec.components.schemas.VendorSetupDraft.properties.vendor_delivery_enabled.type, 'boolean')
const deliverySetup = spec.components.schemas.VendorDeliverySetup
for (const field of ['fulfillment_method', 'staff_ready', 'vehicle_ready', 'pickup_location_ready', 'service_settings_ready', 'ready', 'enabled', 'available', 'active_delivery_obligations']) {
  assert(deliverySetup.required.includes(field))
}
assert.equal(spec.components.schemas.VendorOnboardingSnapshot.properties.setup.properties.delivery_setup.$ref, '#/components/schemas/VendorDeliverySetup')
assert.equal(spec.components.schemas.FleetVehicleListMeta.properties.delivery_setup.$ref, '#/components/schemas/VendorDeliverySetup')
const eligibility = readFileSync(resolve(root, '../../services/api/app/Domain/Vendors/VendorDeliveryEligibility.php'), 'utf8')
for (const rule of ["'FULFILLMENT'", "'m.status', 'ACTIVE'", "'u.account_status', 'ACTIVE'", "'m.deleted_at'", 'configuredVehiclesQuery', 'ACTIVE_DELIVERY_OBLIGATIONS']) assert(eligibility.includes(rule))
console.log('Vendor Delivery contract passed: draft activation and live staff/vehicle readiness are explicit.')
