'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { getClient } from '@/data/clients'
import { testimonialsByClient } from '@/data/testimonials'

const voices = Object.entries(testimonialsByClient).map(([id, testimonial]) => ({
  client: getClient(id),
  testimonial,
}))

export default function Voices() {
  const track = useRef(null)
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)

  // How many pages there are depends on how many fit, which depends on the
  // viewport — so it is measured rather than assumed.
  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    setPages(Math.max(1, Math.round(el.scrollWidth / el.clientWidth)))
    setPage(Math.round(el.scrollLeft / el.clientWidth))
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    el.addEventListener('scroll', measure, { passive: true })
    return () => { ro.disconnect(); el.removeEventListener('scroll', measure) }
  }, [measure])

  const goTo = (n) => {
    const el = track.current
    if (!el) return
    const clamped = Math.max(0, Math.min(n, pages - 1))
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(page + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(page - 1) }
  }

  return (
    <div className="vx" role="group" aria-roledescription="carousel" aria-label="Client testimonials">
      <div className="vx-track" ref={track} tabIndex={0} onKeyDown={onKey}>
        {voices.map(({ client, testimonial }) => (
          <figure className="vx-item" key={client.id} style={{ '--accent': client.accent }}>
            <span className="vx-wash" aria-hidden="true" />
            <blockquote className="vx-q">{testimonial.quote}</blockquote>
            <figcaption className="vx-foot">
              <span className="vx-plate" style={{ background: client.ground }}>
                <img src={client.logo} alt="" data-shape={client.shape} loading="lazy" decoding="async" />
              </span>
              <span className="vx-who">
                <span className="vx-name">{testimonial.name}</span>
                <span className="mono vx-role">{testimonial.role} · {client.name}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Hidden when everything already fits — controls that page through one
          page are furniture pretending to be a control. */}
      {pages > 1 && (
        <div className="vx-bar">
          <div className="vx-dots">
            {Array.from({ length: pages }, (_, n) => (
              <button key={n} type="button" className="vx-dot" data-on={n === page || undefined}
                aria-label={`Go to page ${n + 1} of ${pages}`} aria-current={n === page ? 'true' : undefined}
                onClick={() => goTo(n)} />
            ))}
          </div>
          <div className="vx-nav">
            <button type="button" className="vx-btn" aria-label="Previous testimonials"
              disabled={page === 0} onClick={() => goTo(page - 1)}>
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" fill="none"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" className="vx-btn" aria-label="Next testimonials"
              disabled={page >= pages - 1} onClick={() => goTo(page + 1)}>
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
