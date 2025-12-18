'use client'

import { useServerHealth } from '@/hooks/useServerHealth'
import { AlertCircle, RefreshCw, Server } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getServerUrl } from '@/lib/server-health'

interface ServerHealthCheckProps {
  /**
   * Whether to block the app when server is down
   * @default true
   */
  blocking?: boolean
  
  /**
   * Auto-retry interval in milliseconds (0 = no retry)
   * @default 5000
   */
  retryInterval?: number
}

/**
 * Component that checks if the backend server is running
 * Shows an error screen if the server is not accessible
 * 
 * This ensures the frontend cannot run without the backend server
 */
export default function ServerHealthCheck({ 
  blocking = true,
  retryInterval = 5000 
}: ServerHealthCheckProps) {
  const { isHealthy, isChecking, error, checkHealth, serverInfo } = useServerHealth({
    checkOnMount: true,
    retryInterval: blocking ? retryInterval : 0,
  })

  // If server is healthy, don't render anything
  if (isHealthy) {
    return null
  }

  // If still checking on initial load, show loading state
  if (isChecking && !error) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
        <div className="glass-card rounded-xl p-8 max-w-md w-full mx-4 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-monad-purple/20 flex items-center justify-center animate-pulse">
              <Server className="h-8 w-8 text-monad-purple" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-2">Connecting to Server</h2>
          <p className="text-muted-foreground mb-4">
            Checking backend server status...
          </p>
          <div className="flex justify-center">
            <RefreshCw className="h-5 w-5 animate-spin text-monad-purple" />
          </div>
        </div>
      </div>
    )
  }

  // If server is down and blocking is enabled, show error screen
  if (!isHealthy && blocking) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
        <div className="glass-card rounded-xl p-8 max-w-md w-full mx-4">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold mb-2 text-center">Server Not Available</h2>
          
          <p className="text-muted-foreground mb-4 text-center">
            The backend server is not running or not accessible.
          </p>

          <div className="glass-dark rounded-lg p-4 mb-6">
            <p className="text-sm font-mono text-red-400 mb-2">
              {error || 'Connection failed'}
            </p>
            <p className="text-xs text-muted-foreground">
              Server URL: <span className="font-mono">{getServerUrl()}</span>
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-sm text-muted-foreground space-y-2">
              <p className="font-semibold text-foreground">To fix this:</p>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>Make sure the backend server is running</li>
                <li>Run <code className="bg-muted px-2 py-0.5 rounded text-xs">npm run start-server</code></li>
                <li>Or use <code className="bg-muted px-2 py-0.5 rounded text-xs">npm start</code> to run both</li>
                <li>Check your <code className="bg-muted px-2 py-0.5 rounded text-xs">.env</code> file for correct server URL</li>
              </ol>
            </div>

            <Button 
              onClick={checkHealth}
              disabled={isChecking}
              className="w-full btn-monad"
            >
              {isChecking ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Retry Connection
                </>
              )}
            </Button>
          </div>

          {retryInterval > 0 && (
            <p className="text-xs text-center text-muted-foreground mt-4">
              Auto-retrying every {retryInterval / 1000} seconds...
            </p>
          )}
        </div>
      </div>
    )
  }

  // Non-blocking mode: just show a warning banner
  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-red-500/90 backdrop-blur-sm text-white px-4 py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm font-medium">
            Backend server is not available
          </span>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={checkHealth}
          disabled={isChecking}
          className="text-white hover:bg-white/20"
        >
          {isChecking ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            'Retry'
          )}
        </Button>
      </div>
    </div>
  )
}
