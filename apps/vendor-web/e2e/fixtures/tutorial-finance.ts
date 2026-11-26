export const tutorialEarnings = {
      demo: true, environment: 'TEST', commercial_sales_centavos: 157025, online_collections_centavos: 99925, physical_collections_centavos: 0,
      included_vat_centavos: 12236, buyer_processing_fees_centavos: 4152, online_refunds_centavos: 0, earned_commission_centavos: 0, estimated_commission_centavos: 0, unpaid_statements_centavos: 0,
      breakdown: { sales: { orders: 4, materials_before_discount_centavos: 114200, vendor_discounts_centavos: 0, materials_after_discount_centavos: 114200, delivery_centavos: 42825, refunds_centavos: 0 },
        online: { payments: 4, principal_paid_centavos: 99925, refunded_principal_centavos: 0 }, physical: { records: 0, cash_on_delivery_centavos: 0, in_store_centavos: 0 } },
      products: { total: 0, truncated: false, items: [] }, trend: { from: '2026-10-08', to: '2026-11-06', days: 30, granularity: 'DAY', timezone: 'Asia/Manila', points: [], previous: null },
    }

export const tutorialFinance = { demo_label: 'DEMO — No real funds or BIR filing', notices: [], xendit_connection: { status: 'CONNECTED_TEST', label: 'Connected — TEST', environment: 'TEST' }, online_channels: { provider_ready: true, channels: [] }, statements: { outstanding_centavos: 0 }, commission_terms: { accepted: true } }

export const tutorialCommission = { assessment_totals: { materials_value_centavos: 0, estimated_commission_centavos: 0, final_commission_centavos: 0 }, terms_accepted: true, assessments: [], current_policy: null, next_policy: null,
  current_month: { label: 'November 2026', ends_on: '2026-11-30', bills_at: '2026-11-30T16:05:00Z', accrued_centavos: 0, held_centavos: 0 },
  annual_payments: { label: '2026', starts_on: '2026-01-01', ends_on: '2026-12-31', resets_at: '2026-12-31T16:00:00Z', collected_centavos: 0, refunded_centavos: 0, net_collected_centavos: 0 },
  monthly_payments: { label: 'November 2026', starts_on: '2026-11-01', ends_on: '2026-11-30', resets_at: '2026-11-30T16:00:00Z', collected_centavos: 0, refunded_centavos: 0, net_collected_centavos: 0 },
  payment_history: { items: [], page: 1, per_page: 10, total: 0, has_more: false },
  summary: Object.fromEntries(['estimated', 'earned', 'credited', 'net_earned', 'unbilled', 'draft', 'outstanding', 'overdue', 'collected', 'refunded', 'net_collected'].map(key => [`${key}_centavos`, 0])),
}

export const tutorialWallet = { environment: 'TEST', currency: 'PHP', balance_status: 'AVAILABLE', balance_centavos: 157025, balance_checked_at: '2026-11-23T00:00:00Z', account_suffix: 'abc123', year: 2026, current_year: 2026, earliest_year: 2025, annual_earnings_centavos: 99925,
  months: Array.from({ length: 12 }, (_, index) => ({ month: `2026-${String(index + 1).padStart(2, '0')}`, earnings_centavos: index === 9 ? 99925 : 0, payment_count: index === 9 ? 4 : 0 })),
}
