import { useEffect, useRef, useState, useCallback } from 'react'

interface UseRefreshOptions {
  refreshInterval?: number
}

interface UseRefreshReturn {
  refresh: () => void
  lastUpdated: number | null
  isPaused: boolean
  togglePause: () => void
}

export function useRefresh({ refreshInterval = 300000 }: UseRefreshOptions = {}): UseRefreshReturn {
  const lastUpdatedRef = useRef<number | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [tick, setTick] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const refresh = useCallback(() => {
    lastUpdatedRef.current = Date.now()
    setTick((prev) => prev + 1)
  }, [])

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev)
  }, [])

  useEffect(() => {
    const shouldTick = !isPaused && document.visibilityState === 'visible'

    if (shouldTick && !intervalRef.current) {
      intervalRef.current = setInterval(() => {
        refresh()
      }, refreshInterval)
    } else if (!shouldTick && intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isPaused, refreshInterval, refresh])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refresh()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [refresh])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { refresh, lastUpdated: lastUpdatedRef.current, isPaused, togglePause }
}
