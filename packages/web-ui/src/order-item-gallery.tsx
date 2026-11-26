import { useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { VendorOrderItemPreview } from '@materyalph/api-client-ts'
import { MaterialThumbnail } from './material-thumbnail'
import './order-card.css'

/** Current validated listing photos, with all controls and captions inside the photo frame. */
export function OrderItemGallery({ items }: { items: VendorOrderItemPreview[] }) {
  const id = useId()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const index = Math.max(0, items.findIndex(item => item.id === selectedId))
  const current = items[index]
  const total = items.length
  const multiple = total > 1

  function move(direction: number) {
    if (multiple) setSelectedId(items[(index + direction + total) % total]!.id)
  }
  if (!current) return null

  return <section className="mp-order-gallery" aria-label="Order item photos" onKeyDown={event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  }}>
    <div id={`${id}-photo`} className="mp-order-gallery__photo" data-stacked={multiple || undefined} title={current.displayName}
      onTouchStart={event => { const point = event.touches[0]; touch.current = point ? { x: point.clientX, y: point.clientY } : null }}
      onTouchEnd={event => {
        const point = event.changedTouches[0]
        const start = touch.current
        touch.current = null
        if (!start || !point) return
        const delta = point.clientX - start.x
        if (Math.abs(delta) >= 40 && Math.abs(delta) > Math.abs(point.clientY - start.y)) move(delta < 0 ? 1 : -1)
      }}>
      <MaterialThumbnail url={current.image?.url} alt={current.image?.altText || current.displayName} size="xl" />
      {multiple && <>
        <div className="mp-order-gallery__controls" role="group" aria-label="Browse order items">
          <button type="button" aria-label="Previous item photo" aria-controls={`${id}-photo`} onClick={() => move(-1)}><ChevronLeft size={24} aria-hidden="true" /></button>
          <span className="mp-order-gallery__counter tabular-nums">{index + 1} / {total}</span>
          <button type="button" aria-label="Next item photo" aria-controls={`${id}-photo`} onClick={() => move(1)}><ChevronRight size={24} aria-hidden="true" /></button>
        </div>
        <p className="mp-order-gallery__caption" title={current.displayName}>{current.displayName}</p>
      </>}
    </div>
    <span role="status" className="sr-only">{current.displayName}, item {index + 1} of {total}</span>
  </section>
}
