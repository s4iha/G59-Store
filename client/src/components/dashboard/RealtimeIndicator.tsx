"use client"

import { useState, useEffect } from "react"
import { RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

interface RealtimeIndicatorProps {
  lastUpdated: Date | null
  isLoading: boolean
  onRefresh?: () => void
  interval?: number // in seconds
}

export default function RealtimeIndicator({
  lastUpdated,
  isLoading,
  onRefresh,
  interval = 30, // Default to 30 seconds
}: RealtimeIndicatorProps) {
  const [timeAgo, setTimeAgo] = useState<string>("")

  // Update the "time ago" text every second
  useEffect(() => {
    if (!lastUpdated) return

    const updateTimeAgo = () => {
      const seconds = Math.floor((new Date().getTime() - lastUpdated.getTime()) / 1000)

      if (seconds < 5) {
        setTimeAgo("just now")
      } else if (seconds < 60) {
        setTimeAgo(`${seconds} seconds ago`)
      } else if (seconds < 3600) {
        const minutes = Math.floor(seconds / 60)
        setTimeAgo(`${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`)
      } else {
        const hours = Math.floor(seconds / 3600)
        setTimeAgo(`${hours} ${hours === 1 ? "hour" : "hours"} ago`)
      }
    }

    updateTimeAgo()
    const timer = setInterval(updateTimeAgo, 1000)

    return () => clearInterval(timer)
  }, [lastUpdated])

  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <button
        onClick={onRefresh}
        disabled={isLoading}
        className="flex items-center gap-1 hover:text-foreground disabled:opacity-50"
      >
        <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} />
        <span className="sr-only sm:not-sr-only">Refresh</span>
      </button>
      {lastUpdated && (
        <span>
          Updated {timeAgo}
          {interval > 0 && " • Auto-refreshes every " + interval + "s"}
        </span>
      )}
    </div>
  )
}
