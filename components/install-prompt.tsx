"use client"

import { Download, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { usePWA } from "@/hooks/use-pwa"
import { useState } from "react"

export function InstallPrompt() {
  const { isInstallable, installApp } = usePWA()
  const [isDismissed, setIsDismissed] = useState(false)

  if (!isInstallable || isDismissed) {
    return null
  }

  return (
    <Card className="fixed bottom-4 left-4 right-4 z-50 border-primary bg-card/95 backdrop-blur-sm md:left-auto md:right-4 md:w-80">
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex-1">
          <h3 className="pixel-font text-sm font-bold text-primary">Install Pokédex</h3>
          <p className="text-xs text-muted-foreground">Add to home screen for quick access</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={installApp} className="retro-button pixel-font text-xs">
            <Download className="h-3 w-3 mr-1" />
            Install
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setIsDismissed(true)} className="retro-button h-8 w-8 p-0">
            <X className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
