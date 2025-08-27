"use client"

import { WifiOff, Wifi } from "lucide-react"
import { usePWA } from "@/hooks/use-pwa"
import { cn } from "@/lib/utils"

export function OfflineIndicator() {
  const { isOnline } = usePWA()

  return (
    <div
      className={cn(
        "flex items-center gap-1 px-2 py-1 rounded text-xs pixel-font transition-colors",
        isOnline
          ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
          : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
      )}
    >
      {isOnline ? (
        <>
          <Wifi className="h-3 w-3" />
          <span>ONLINE</span>
        </>
      ) : (
        <>
          <WifiOff className="h-3 w-3" />
          <span>OFFLINE</span>
        </>
      )}
    </div>
  )
}
