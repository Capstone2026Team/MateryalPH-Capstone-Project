import { formatPesoCentavos } from '@materyalph/web-ui'
import type { VendorEarnings } from '../lib/finance-api'

/** One explanation per figure, reused by its overview card, chart and calculation rows. */
export function earningsCalculations(data: VendorEarnings) {
  const comparison = <p>Dates use Asia/Manila. The comparison uses the preceding period of the same length; a percentage is unavailable when the previous total is zero.</p>
  return {
    commercialSales: <>
      <p>Earnings = materials − discounts + delivery − completed refunds. VAT is included. Cancelled and fully refunded sales contribute zero.</p>
      <p>Uses the order’s first confirmation date, exactly like Earnings on the Dashboard. The same dates show the same sales total. This is before platform commission charges and business costs.</p>
      <p>Includes Online, Cash on Delivery and In-Store sales. E-wallet transaction fees are excluded.</p>
      {comparison}
    </>,
    productSales: <>
      <p>Product values are after discounts and include VAT, before partial refunds. Uses the same confirmed orders and dates as Earnings.</p>
      <p>Product sales value + delivery − completed refunds = earnings. Cancelled and fully refunded sales are left out.</p>
      <p>Each product row separates Product prices, Delivery fee and Total. For reporting, each order’s delivery fee is split proportionally by product sales value, rounded to centavos so the shares add up exactly. When all products are fully discounted, delivery is split equally. This does not change the order’s saved prices or delivery fee.</p>
      <p>Row totals are before partial refunds. The summary above includes completed refunds and covers all products in the selected dates, including products on other pages or outside the top-products list.</p>
      <p>Product share is its sales value divided by total product sales value. A share is unavailable when the total is zero.</p>
    </>,
    onlineCollections: <>
      <p>Verified online payment principal − confirmed refunds of that principal, using the original payment date. E-wallet transaction fees are shown separately and are never store revenue.</p>
      <p>Refunded money is not counted as paid. Confirmed online refunds for these payment dates total <strong>{formatPesoCentavos(data.onlineRefundsCentavos)}</strong>, including refunded E-wallet transaction fees. Pending or failed refunds remain counted.</p>
      {comparison}
    </>,
    physicalCollections: <>
      <p>Cash on Delivery + In-Store Payment receipts recorded by your store, counted on the date received.</p>
      <p>Cash entered at delivery or pickup by the Owner, Store Manager or Store Staff counts at once. Cash reported by Fulfillment Staff counts once one of them confirms it.</p>
      <p>Cash still owed on delivered or picked-up orders is shown beside the recorded total and is never counted as collected. Cash receipts do not equal taxable income.</p>
      {comparison}
    </>,
    salesChart: <>
      <p>Earnings use the order’s first confirmation date, matching the Dashboard. Online collections use the verified payment date; physical collections use the recorded receipt date.</p>
      <p>Sales and collections can fall on different days. They are separate measures and must not be added together. Online collections exclude confirmed refunded principal and E-wallet transaction fees.</p>
      {comparison}
    </>,
  }
}
