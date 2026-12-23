import { useEffect, useRef, useState } from 'react'

/**
 * Listing photos are remote, so three things can go wrong: a slow load, a dead
 * or missing URL, and a cached image finishing before React attaches `onLoad`.
 * Fades in on load; falls back to a laterite-toned gradient on error or missing
 * src so a broken image never leaves a blank hole in a dark page.
 */
export function SmartImage({ src, alt, className = '', sizes, priority = false, ...rest }) {
  const imgRef = useRef(null)
  const [state, setState] = useState(src ? 'loading' : 'error')

  useEffect(() => {
    if (!src) {
      setState('error')
      return
    }

    const img = imgRef.current
    if (img?.complete) {
      setState(img.naturalWidth > 0 ? 'loaded' : 'error')
      return
    }

    setState('loading')
  }, [src])

  if (!src || state === 'error') {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-[linear-gradient(150deg,#2a1a14_0%,#3d2419_45%,#1a1210_100%)] ${className}`}
        {...rest}
      />
    )
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onLoad={() => setState('loaded')}
      onError={() => setState('error')}
      className={`${className} transition-opacity duration-700 ease-out ${
        state === 'loaded' ? 'opacity-100' : 'opacity-0'
      }`}
      {...rest}
    />
  )
}
