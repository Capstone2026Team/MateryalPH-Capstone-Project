import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { parse } from 'yaml'

const spec = parse(readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'))
const schemas = spec.components.schemas
assert.deepEqual(schemas.CommissionStatementTaxBreakdown.type, ['object', 'null'])
assert.ok(schemas.FeeStatementDetail.required.includes('tax_breakdown'))
assert.equal(schemas.FeeStatementDetail.properties.tax_breakdown.$ref, '#/components/schemas/CommissionStatementTaxBreakdown')
const admin = spec.paths['/admin/finance/statements/{statementId}'].get.responses['200'].content['application/json'].schema
assert.equal(admin.properties.data.properties.tax_breakdown.$ref, '#/components/schemas/CommissionStatementTaxBreakdown')
const require = createRequire(import.meta.url)
const { CommissionStatementTaxBreakdownFromJSON, CommissionStatementTaxBreakdownToJSON, FeeStatementDetailFromJSON, FeeStatementDetailToJSON, GetAdminCommissionStatement200ResponseFromJSON } = require('../generated/typescript/dist/index.js')
for (const tax of [null, { commission_exclusive_centavos: 17857, vat_centavos: 2143, total_inclusive_centavos: 20000 }, { commission_exclusive_centavos: 20000, vat_centavos: 0, total_inclusive_centavos: 20000 }]) {
  assert.deepEqual(CommissionStatementTaxBreakdownToJSON(CommissionStatementTaxBreakdownFromJSON(tax)), tax)
  const vendor = FeeStatementDetailFromJSON({ tax_breakdown: tax, lines: [], payments: [], channels: [] })
  assert.deepEqual(FeeStatementDetailToJSON(vendor).tax_breakdown, tax)
  const adminResponse = GetAdminCommissionStatement200ResponseFromJSON({ data: { tax_breakdown: tax } })
  assert.deepEqual(adminResponse.data.taxBreakdown, vendor.taxBreakdown)
}
console.log('Commission VAT contract passed: both portals, VAT-inclusive centavos, recorded zero VAT and unavailable history.')
