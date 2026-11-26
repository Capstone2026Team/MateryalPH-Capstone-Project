import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { parse } from 'yaml'

const spec = parse(readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'))
const models = spec.components.schemas
const retired = /^\/(?:admin\/finance\/(?:withholding|remittances|tax-|evidence)|admin\/reports\/tax|vendor\/finance\/threshold-payments)/
assert.equal(Object.keys(spec.paths).some(path => retired.test(path)), false)
assert.deepEqual(spec.paths['/admin/finance/review-items'].get.parameters.find(parameter => parameter.name === 'kind').schema.enum,
  ['FEE_OVERPAYMENT', 'LATE_CAPTURE_COMPENSATION', 'PAYMENT_MISMATCH', 'REFUND_MISMATCH', 'REFUND_EXCEPTION', 'PAID_FEE_CREDIT_PAYABLE', 'STATEMENT_OVERDUE', 'FEE_CREDIT_PROPOSAL'])
for (const field of ['tax_profile', 'threshold', 'withholding_arrangement']) assert.equal(field in models.VendorFinanceOverview.properties, false)
for (const name of ['VendorEarnings', 'VendorEarningsTrendFigures', 'VendorEarningsTrendPoint', 'VendorEarningsTrendChange']) {
  for (const field of ['simulated_cwt_centavos', 'estimated_remittance_cash_centavos', 'remittance_collections_centavos', 'remittance_refunds_centavos']) assert.equal(field in models[name].properties, false)
}
const registration = models.VendorVerificationDraft.properties.tax_profile.properties
for (const field of ['declaration_year', 'tax_relief_claimed', 'withholding_scenario']) assert.equal(field in registration, false)
for (const field of ['tin', 'vat_category', 'bir_cor_reference']) assert.equal(field in registration, true)
const { VendorFinanceApi, AdminFinanceApi, AdminFinanceOperationsApi, VendorEarningsFromJSON, VendorFinanceOverviewFromJSON } = createRequire(import.meta.url)('../generated/typescript/dist/index.js')
assert.equal(VendorFinanceApi.prototype.getVendorThresholdPayments, undefined)
assert.equal(AdminFinanceApi.prototype.listWithholdingAccumulators, undefined)
assert.equal(AdminFinanceOperationsApi.prototype.approveRemittanceReconciliation, undefined)
const earnings = VendorEarningsFromJSON({ online_collections_centavos: 75000, breakdown: { sales: {}, physical: {}, online: { payments: 1, principal_paid_centavos: 100000, refunded_principal_centavos: 25000 } }, products: { items: [] }, trend: { points: [], previous: null } })
assert.equal(earnings.onlineCollectionsCentavos, 75000)
assert.equal(earnings.breakdown.online.principalPaidCentavos - earnings.breakdown.online.refundedPrincipalCentavos, earnings.onlineCollectionsCentavos)
assert.equal('simulatedCwtCentavos' in earnings, false)
const overview = VendorFinanceOverviewFromJSON({ notices: [] })
assert.equal('threshold' in overview, false)
console.log('Withholding retirement contract passed: retired routes, clients, declaration fields and cash revenue projection.')
