import { Check, Link2, Store } from 'lucide-react'
import type { ReactNode } from 'react'
import { ServiceLogo } from './service-consoles'
import './xendit-brand.css'

/** Reuse the locally bundled Xendit brand mark in its original provider color. */
export function XenditLogo() {
  return <span className="mp-xendit-logo" role="img" aria-label="Xendit logo"><ServiceLogo service="xendit" /></span>
}

/** The account association is independent of whether the provider grants balance-read access. */
export function XenditConnectionGraphic({ state, accountLabel = 'Your store', accountIcon = <Store size={23} aria-hidden="true" /> }: { state: 'connected' | 'pending' | 'disconnected'; accountLabel?: string; accountIcon?: ReactNode }) {
  const connected = state === 'connected'
  return <div className="mp-xendit-link" data-state={state} role="img" aria-label={connected ? `${accountLabel} is connected to Xendit TEST` : state === 'pending' ? `${accountLabel} is awaiting Xendit confirmation` : `${accountLabel} is not connected to Xendit`}>
    <div className="mp-xendit-link-node"><span className="mp-xendit-store-mark">{accountIcon}</span><span>{accountLabel}</span></div>
    <div className="mp-xendit-link-line"><span>{connected ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}</span></div>
    <div className="mp-xendit-link-node"><XenditLogo /><span>Xendit</span></div>
  </div>
}
