"use client"

import { useEffect } from "react"
import { clearExpiredCache } from "@/lib/pokeapi"

export function CacheCleanup() {
  useEffect(() => {
    // Clean up expired cache data on app load
    const cleanup = async () => {
      try {
        await clearExpiredCache()
      } catch (error) {
        console.error("Cache cleanup failed:", error)
      }
    }

    cleanup()

    // Set up periodic cleanup (every hour)
    const interval = setInterval(cleanup, 60 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  return null // This component doesn't render anything
}
