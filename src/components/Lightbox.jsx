import { useEffect, useRef } from 'react'
import Photo from './Photo.jsx'

export default function Lightbox({ photos, current, onChange, onClose }) {
  const dialog = useRef(null)
  const touch = useRef(null)
  const last = useRef(current.id)
  const index = photos.indexOf(current)
  const go = (step) => onChange(photos[(index + step + photos.length) % photos.length])

  useEffect(() => { last.current = current.id }, [current])

  useEffect(() => {
    const el = dialog.current
    el.showModal()
    document.documentElement.classList.add('locked')
    return () => {
      document.documentElement.classList.remove('locked')
      el.close()
      // Return to the thumbnail of the photo that was open last.
      document.getElementById(`photo-${last.current}`)?.focus()
    }
  }, [])

  // Load the neighbours so stepping through feels immediate.
  useEffect(() => {
    for (const step of [1, -1]) {
      const p = photos[(index + step + photos.length) % photos.length]
      new Image().src = `/photos/${p.id}-2000.webp`
    }
  }, [index, photos])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(1)
    if (e.key === 'ArrowLeft') go(-1)
  }
  const onTouchEnd = (e) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
  }

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={current.title}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onKeyDown={onKeyDown}
      onTouchStart={(e) => {
        const t = e.touches
        touch.current = t.length === 1 ? { x: t[0].clientX, y: t[0].clientY } : null
      }}
      onTouchEnd={onTouchEnd}
    >
      <figure>
        <div className="stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <Photo key={current.id} photo={current} eager />
        </div>
        <figcaption>
          <p aria-live="polite">
            <strong>{current.title}</strong>
            {current.credit && <span>Photo by {current.credit}</span>}
          </p>
          <div>
            <span>{index + 1} of {photos.length}</span>
            <button onClick={() => go(-1)}>Previous</button>
            <button onClick={() => go(1)}>Next</button>
            <button onClick={onClose}>Close</button>
          </div>
        </figcaption>
      </figure>
    </dialog>
  )
}
