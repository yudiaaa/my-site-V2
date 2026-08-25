import { useSyncExternalStore } from 'react'

function subscribe(query, callback) {
  const media = window.matchMedia(query)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

function getSnapshot(query) {
  return window.matchMedia(query).matches
}

function getServerSnapshot() {
  return false
}

/**
 * Subscribe to a CSS media query.
 */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (callback) => subscribe(query, callback),
    () => getSnapshot(query),
    getServerSnapshot,
  )
}

export function useIsDesktop() {
  return useMediaQuery('(min-width: 1024px)')
}

export function useIsMobile() {
  return useMediaQuery('(max-width: 1023px)')
}
