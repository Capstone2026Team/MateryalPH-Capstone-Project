import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { AdminFinanceOperationsApi, AdminXenditWalletFromJSON, Configuration } from '../generated/typescript/dist/index.js'

const spec = parse(readFileSync('openapi.yaml', 'utf8'))
const operation = spec.paths['/admin/finance/xendit-wallet'].get
assert.equal(operation.operationId, 'getAdminXenditWallet')
assert.deepEqual(operation.security, [{ accessCookie: [], webCsrf: [] }])
assert.equal(operation.parameters, undefined, 'The platform account is never selected by the caller')
const schema = spec.components.schemas.AdminXenditWallet
assert.deepEqual(schema.properties.balance_centavos.type, ['integer', 'null'])
assert.equal(schema.properties.balance_centavos.minimum, undefined, 'Provider balances can be negative')
assert.deepEqual(schema.properties.balance_status.enum, ['AVAILABLE', 'UNAVAILABLE'])
assert.deepEqual(schema.properties.environment.enum, ['TEST'])
assert.deepEqual(schema.properties.currency.enum, ['PHP'])
const base = { environment: 'TEST', currency: 'PHP', balance_status: 'AVAILABLE', balance_checked_at: '2026-11-25T00:00:00Z', balance_error_code: null }
for (const amount of [0, -1234, 7073882]) {
  const api = new AdminFinanceOperationsApi(new Configuration({ basePath: 'https://example.invalid/api/v1', fetchApi: async (url, init) => {
    assert.equal(new URL(url).pathname, '/api/v1/admin/finance/xendit-wallet')
    assert.equal(new URL(url).search, '')
    assert.equal(init.method, 'GET')
    return new Response(JSON.stringify({ data: { ...base, balance_centavos: amount }, meta: {}, errors: [] }), { headers: { 'Content-Type': 'application/json' } })
  } }))
  const response = await api.getAdminXenditWallet()
  assert.equal(response.data.balanceCentavos, amount)
  assert.equal(response.data.balanceCheckedAt.toISOString(), base.balance_checked_at.replace('Z', '.000Z'))
}
const unavailable = AdminXenditWalletFromJSON({ ...base, balance_status: 'UNAVAILABLE', balance_centavos: null, balance_checked_at: null, balance_error_code: 'XENDIT_BALANCE_ACCESS_REQUIRED' })
assert.equal(unavailable.balanceCentavos, null)
assert.equal(unavailable.balanceCheckedAt, null)
assert.equal(unavailable.balanceErrorCode, 'XENDIT_BALANCE_ACCESS_REQUIRED')
assert.ok(readFileSync('generated/dart/lib/src/api/admin_finance_operations_api.dart', 'utf8').includes('getAdminXenditWallet'))
assert.ok(readFileSync('generated/dart/lib/src/model/admin_xendit_wallet.g.dart', 'utf8').includes('balanceCentavos'))
console.log('Admin Wallet contract passed: platform-only GET, TEST/PHP, exact centavos, null failures and generated TS/Dart clients.')
