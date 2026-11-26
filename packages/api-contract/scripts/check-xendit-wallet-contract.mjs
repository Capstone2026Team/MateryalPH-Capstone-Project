import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'

const spec = parse(readFileSync('openapi.yaml', 'utf8'))
const operation = spec.paths['/vendor/finance/xendit-wallet'].get
assert.equal(operation.operationId, 'getVendorXenditWallet')
assert.deepEqual(operation.security, [{ accessCookie: [], webCsrf: [] }])
assert.deepEqual(operation.parameters.map(parameter => parameter.name), ['year'])
assert.equal(operation.parameters[0].schema.minimum, 2000)
assert.equal(operation.parameters[0].schema.maximum, 2100)
const schema = spec.components.schemas.VendorXenditWallet
assert.deepEqual(schema.properties.balance_status.enum, ['AVAILABLE', 'UNAVAILABLE', 'NOT_CONNECTED'])
assert.ok(schema.properties.balance_error_code.enum.includes('XENDIT_BALANCE_ACCESS_REQUIRED'))
assert.deepEqual(schema.properties.balance_centavos.type, ['integer', 'null'])
assert.ok(schema.required.includes('recorded_online_collections_centavos'))
assert.equal(schema.properties.recorded_online_collections_centavos.minimum, 0)
assert.equal(schema.properties.months.minItems, 12)
assert.equal(schema.properties.months.maxItems, 12)
assert.match(schema.properties.months.items.properties.earnings_centavos.description, /less completed principal refunds/)
assert.match(schema.properties.annual_earnings_centavos.description, /monthly net online principal/)
assert.deepEqual(schema.properties.months.items.required, ['month', 'earnings_centavos', 'payment_count'])
assert.equal(schema.properties.account_suffix.maxLength, 6)
const ts = readFileSync('generated/typescript/src/models/VendorXenditWallet.ts', 'utf8')
for (const field of ['balanceCentavos', 'balanceStatus', 'balanceErrorCode', 'recordedOnlineCollectionsCentavos', 'annualEarningsCentavos', 'accountSuffix', 'months']) assert.ok(ts.includes(field), field)
assert.ok(readFileSync('generated/typescript/src/apis/VendorFinanceApi.ts', 'utf8').includes('getVendorXenditWallet'))
assert.ok(readFileSync('generated/dart/lib/src/api/vendor_finance_api.dart', 'utf8').includes('getVendorXenditWallet'))
console.log('Xendit Wallet contract and generated TS/Dart clients passed.')
