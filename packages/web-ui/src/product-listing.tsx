import { useState, type ReactNode } from 'react'
import { ImageOff, Package } from 'lucide-react'
import { PerformanceRating } from './store-performance-overview'
import { Button } from './button'
import './product-listing.css'

/** All-time product feedback, separate from the listing's period-based activity. */
export function ProductListingRating({ rating, loading = false, onRetry }: {
  rating?: { average: string | null; count: number } | null | undefined
  loading?: boolean
  onRetry?: (() => void) | undefined
}) {
  return <div className="mp-product-listing-rating" title="All-time Product Quality ratings">
    {loading ? <span className="text-text-secondary">Loading rating…</span> : rating == null ? <><span className="text-text-secondary">Rating unavailable</span>{onRetry && <span className="mp-card-action"><Button variant="quiet" onClick={onRetry} aria-label="Retry product ratings">Retry</Button></span>}</> : <>
      <PerformanceRating value={rating.average} label="Product rating (all time)" empty="No ratings yet" />
      {rating.count > 0 && <span className="mp-product-listing-rating-count">{rating.count.toLocaleString()} {rating.count === 1 ? 'rating' : 'ratings'}</span>}
    </>}
  </div>
}

/** Shared catalog card; callers retain routing, permissions and product data. */
export function ProductListingCard({ imageUrl, title, category, sku, rating, price, variants, status, compliance, stock, activity, actions }: {
  imageUrl?: string | null | undefined
  title: ReactNode
  category: string
  sku: string
  rating?: ReactNode
  price: ReactNode
  variants: ReactNode
  status: ReactNode
  compliance?: ReactNode
  stock: ReactNode
  activity?: ReactNode
  actions: ReactNode
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const unavailable = Boolean(imageUrl) && failedUrl === imageUrl
  const PhotoIcon = unavailable ? ImageOff : Package
  return <li className="mp-product-listing mp-card">
    <div className="mp-product-listing-photo">
      {imageUrl && !unavailable ? <img src={imageUrl} alt="" loading="lazy" onError={() => setFailedUrl(imageUrl)} />
        : <span className="mp-product-listing-placeholder"><PhotoIcon size={32} aria-hidden="true" />{unavailable ? 'Photo unavailable' : 'No photo yet'}</span>}
      <div className="mp-product-listing-status">{status}</div>
    </div>
    <div className="mp-product-listing-body">
      <div className="mp-product-listing-identity">
        <h3>{title}</h3>
        {rating}
        <p title={category}>{category}</p>
        <p className="mp-product-listing-sku" title={`SKU ${sku}`}>SKU <span>{sku}</span></p>
      </div>
      <div className="mp-product-listing-price"><p>{price}</p><span>{variants}</span></div>
      <div className="mp-product-listing-compliance">{compliance}</div>
    </div>
    <div className="mp-product-listing-footer">
      <div className="mp-product-listing-stock">{stock}</div>
      <div className="mp-card-action mp-product-listing-actions">{actions}</div>
    </div>
    {activity}
  </li>
}
