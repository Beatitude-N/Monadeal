'use client'

import { useState, useEffect } from 'react'
import { checkServerHealth, ServerHealthResponse } from '@/lib/server-health'

interface UseServerHealthOptions {
  /**
   * Whether to check server health on mount
   * @default true
   */
  checkOnMount?: boolean
  
  /**
   * Whether to show error UI when server is down
   * @default true
   */
  showError?: boolean
  
  /**
   * Interval in milliseconds to recheck server health (0 = no retry)
   * @default 0
   */
  retryInterval?: number
}

interface UseServerHealthReturn {
  isHealthy: boolean
  isChecking: boolean
  error: string | null
  lastCheck: Date | null
  checkHealth: () => Promise<void>
  serverInfo: ServerHealthResponse | null
}

/**
 * React hook to check backend server health
 * 
 * @example
 * ```tsx
 * const { isHealthy, isChecking, error } = useServerHealth()
 * 
 * if (!isHealthy && !isChecking) {
 *   return <div>Server is down: {error}</div>
 * }
 * ```
 */
export function useServerHealth(options: UseServerHealthOptions = {}): UseServerHealthReturn {
  const {
    checkOnMount = true,
    showError = true,
    retryInterval = 0,
  } = options

  const [isHealthy, setIsHealthy] = useState(false)
  const [isChecking, setIsChecking] = useState(checkOnMount)
  const [error, setError] = useState<string | null>(null)
  const [lastCheck, setLastCheck] = useState<Date | null>(null)
  const [serverInfo, setServerInfo] = useState<ServerHealthResponse | null>(null)

  const checkHealth = async () => {
    setIsChecking(true)
    setError(null)

    try {
      const result = await checkServerHealth()
      setServerInfo(result)
      setLastCheck(new Date())

      if (result.status === 'success') {
        setIsHealthy(true)
        setError(null)
      } else {
        setIsHealthy(false)
        setError(result.message)
      }
    } catch (err) {
      setIsHealthy(false)
      setError(err instanceof Error ? err.message : 'Unknown error')
      setServerInfo(null)
    } finally {
      setIsChecking(false)
    }
  }

  useEffect(() => {
    if (checkOnMount) {
      checkHealth()
    }
  }, [checkOnMount])

  // Setup retry interval if specified
  useEffect(() => {
    if (retryInterval > 0 && !isHealthy) {
      const interval = setInterval(() => {
        checkHealth()
      }, retryInterval)

      return () => clearInterval(interval)
    }
  }, [retryInterval, isHealthy])

  return {
    isHealthy,
    isChecking,
    error,
    lastCheck,
    checkHealth,
    serverInfo,
  }
}
