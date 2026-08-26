import { useState } from 'react'

/**
 * Listing photos are remote, so two things can go wrong: a slow load and a dead
 * URL. Fades in on load; falls back to a laterite-toned gradient on error so a
 * broken image never leaves a white hole in a dark page.
 */
export function SmartImage({ src, alt, className = '', sizes, priority = false, ...rest }) {
  const [state, setState] = useState('loading')

  if (state === 'error') {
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
