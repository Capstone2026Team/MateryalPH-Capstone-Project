import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { parse } from 'yaml'

const spec = parse(readFileSync('openapi.yaml', 'utf8'))
const path = spec.paths['/vendor/finance/monthly-earnings'].get
assert.equal(path.operationId, 'getVendorMonthlyEarnings')
assert.deepEqual(path.parameters[0].schema, { type: 'integer', minimum: 2000, maximum: 2100 })
for (const status of ['200', '401', '403', '422']) assert.ok(path.responses[status])
assert.match(path.description, /Owner-only/)
assert.match(path.description, /no provider calls/)
const schema = spec.components.schemas.VendorMonthlyEarnings
assert.equal(schema.properties.months.minItems, 12)
assert.equal(schema.properties.months.maxItems, 12)
const month = schema.properties.months.items
for (const field of ['month', 'earnings_centavos', 'online_collections_centavos', 'physical_collections_centavos', 'payment_count']) assert.ok(month.required.includes(field))
const require = createRequire(import.meta.url)
const { VendorMonthlyEarningsFromJSON, VendorMonthlyEarningsToJSON } = require('../generated/typescript/dist/models/VendorMonthlyEarnings.js')
const fixture = { environment: 'TEST', currency: 'PHP', year: 2026, current_year: 2026, earliest_year: 2025, annual_earnings_centavos: 100000,
  months: Array.from({ length: 12 }, (_, index) => ({ month: `2026-${String(index + 1).padStart(2, '0')}`, earnings_centavos: index === 9 ? 100000 : 0,
    online_collections_centavos: index === 9 ? 75000 : 0, physical_collections_centavos: index === 9 ? 25000 : 0, payment_count: index === 9 ? 3 : 0 })) }
assert.deepEqual(VendorMonthlyEarningsToJSON(VendorMonthlyEarningsFromJSON(fixture)), fixture)
assert.ok(readFileSync('generated/typescript/src/apis/VendorFinanceApi.ts', 'utf8').includes('getVendorMonthlyEarnings'))
assert.ok(readFileSync('generated/dart/lib/src/api/vendor_finance_api.dart', 'utf8').includes('getVendorMonthlyEarnings'))
console.log('Monthly earnings contract and TypeScript round trip passed; Dart endpoint generated.')
