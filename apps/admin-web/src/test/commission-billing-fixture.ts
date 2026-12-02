import type { AdminCommissionBillingReport } from '@materyalph/api-client-ts'

export function commissionBillingFixture(year: number): AdminCommissionBillingReport {
  return {
    year,
    refundsOwedCentavos: 0,
    pendingCreditCount: 0,
    months: Array.from({ length: 12 }, (_, index) => ({
      month: `${year}-${String(index + 1).padStart(2, '0')}`,
      billedCentavos: 0,
      outstandingCentavos: 0,
      overdueCentavos: 0,
      creditsCentavos: 0,
      collectedCentavos: 0,
      refundedCentavos: 0,
    })),
  }
}
