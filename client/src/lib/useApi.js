import { useEffect, useState } from 'react'

/**
 * Small fetch-on-mount hook. `run` receives an AbortSignal, so navigating away
 * mid-request doesn't set state on an unmounted page.
 *
 *   const { data, error, loading } = useApi((signal) => api.stats(signal), [])
 */
export function useApi(run, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    let live = true

    setLoading(true)
    setError(null)

    run(controller.signal)
      .then((result) => {
        if (live) setData(result)
      })
      .catch((err) => {
        if (live && err.name !== 'AbortError') setError(err)
      })
      .finally(() => {
        if (live) setLoading(false)
      })

    return () => {
      live = false
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading, setData }
}
