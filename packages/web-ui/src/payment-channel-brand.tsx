import { Banknote, CreditCard, Landmark, WalletCards } from 'lucide-react'
import gcash from './assets/payment-logos/gcash.png'
import grabpay from './assets/payment-logos/grabpay.png'
import maya from './assets/payment-logos/maya.png'
import shopeepay from './assets/payment-logos/shopeepay.png'
import qrph from './assets/payment-logos/qrph.png'
import visa from './assets/payment-logos/visa.png'
import mastercard from './assets/payment-logos/mastercard.png'
import jcb from './assets/payment-logos/jcb.png'

const brands: Record<string, { source: string; name: string }> = {
  GCASH: { source: gcash, name: 'GCash' },
  GRABPAY: { source: grabpay, name: 'GrabPay' },
  MAYA: { source: maya, name: 'Maya' },
  PAYMAYA: { source: maya, name: 'Maya' },
  SHOPEEPAY: { source: shopeepay, name: 'ShopeePay' },
  QRPH: { source: qrph, name: 'QR Ph' },
}

/** Bundled acceptance marks; generic payment categories retain category icons. */
export function PaymentChannelBrand({ code }: { code: string }) {
  const brand = brands[code]
  if (brand) return <span className="mp-payment-channel-brand" data-branded><img src={brand.source} alt={`${brand.name} logo`} width={80} height={50} /></span>
  if (code === 'CARD' || code === 'CARDS') return <span className="mp-payment-channel-brand mp-payment-channel-card-brands" data-branded>
    <img src={visa} alt="Visa logo" width={80} height={50} />
    <img src={mastercard} alt="Mastercard logo" width={80} height={50} />
    <img src={jcb} alt="JCB logo" width={80} height={50} />
  </span>
  const Icon = code === 'BANK_TRANSFER' || code === 'DIRECT_DEBIT' ? Landmark : code === 'OVER_THE_COUNTER' ? Banknote : code === 'CREDIT_CARD' ? CreditCard : WalletCards
  return <span className="mp-payment-channel-brand"><Icon size={24} aria-hidden="true" /></span>
}
