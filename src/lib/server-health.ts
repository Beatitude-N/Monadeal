/**
 * Server Health Check Utility
 * 
 * This module provides a simple way to verify that the backend server port is running
 * and accessible. It checks if the server port is accessible by making a simple HTTP request.
 * It can be easily integrated into any Next.js project.
 * 
 * Usage:
 * 1. Set NEXT_PUBLIC_SERVER_URL in your .env file
 * 2. Import and use checkServerHealth() or useServerHealth() hook
 * 3. The frontend will require the server port to be running
 */

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:4000'

export interface ServerHealthResponse {
  status: 'success' | 'error'
  message: string
  timestamp?: string
  sourcesChecked?: number
}

/**
 * Check if the backend server port is running and accessible
 * @returns Promise with server health status
 */
export async function checkServerHealth(): Promise<ServerHealthResponse> {
  try {
    // Check if the server port is accessible by making a simple request to the root
    // Any HTTP response (even 404) indicates the server port is running
    const response = await fetch(`${SERVER_URL}/`, {
      method: 'HEAD', // Use HEAD to minimize data transfer
      // Add timeout to fail fast if server is down
      signal: AbortSignal.timeout(5000),
    })

    // If we get any response (even 404), the server port is running
    // The status code doesn't matter - we just need to know the port is accessible
    return {
      status: 'success',
      message: `Server port is running (HTTP ${response.status})`,
      timestamp: new Date().toISOString(),
    }
  } catch (error) {
    // Network errors indicate the port is not accessible
    if (error instanceof Error) {
      if (error.name === 'AbortError' || error.message.includes('timeout')) {
        return {
          status: 'error',
          message: 'Server port is not accessible (timeout)',
        }
      }
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        return {
          status: 'error',
          message: 'Server port is not accessible (connection failed)',
        }
      }
    }
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Server port is not accessible',
    }
  }
}

/**
 * Get the configured server URL
 */
export function getServerUrl(): string {
  return SERVER_URL
}
