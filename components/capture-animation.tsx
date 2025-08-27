"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { playSound } from "@/lib/settings"
import { useSettings } from "@/contexts/settings-context"
import { cn } from "@/lib/utils"

interface CaptureAnimationProps {
  pokemonName: string
  isVisible: boolean
  onComplete: () => void
  onSkip: () => void
}

export function CaptureAnimation({ pokemonName, isVisible, onComplete, onSkip }: CaptureAnimationProps) {
  const [stage, setStage] = useState<"throwing" | "shaking" | "result">("throwing")
  const [shakeCount, setShakeCount] = useState(0)
  const [captured, setCaptured] = useState(false)
  const { settings } = useSettings()

  useEffect(() => {
    if (!isVisible) return

    const sequence = async () => {
      // Throwing stage
      setStage("throwing")
      playSound("click")
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Shaking stage
      setStage("shaking")
      for (let i = 0; i < 3; i++) {
        setShakeCount(i + 1)
        playSound("beep")
        if ("vibrate" in navigator) {
          navigator.vibrate(100)
        }
        await new Promise((resolve) => setTimeout(resolve, 800))
      }

      // Result stage
      const captureSuccess = Math.random() > 0.3 // 70% capture rate
      setCaptured(captureSuccess)
      setStage("result")
      playSound(captureSuccess ? "scan" : "click")

      if (captureSuccess && "vibrate" in navigator) {
        navigator.vibrate([100, 50, 100])
      }

      // Auto-complete after showing result
      setTimeout(onComplete, 2000)
    }

    sequence()
  }, [isVisible, onComplete])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm border-2 border-primary bg-background scan-lines">
        <CardContent className="p-6 text-center space-y-4">
          {/* Skip button */}
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={onSkip}
              className="retro-button h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>

          {/* Animation content */}
          <div className="space-y-4">
            {stage === "throwing" && (
              <div className="space-y-3">
                <div className="pixel-font text-primary">THROWING POKÉBALL...</div>
                <div className="w-16 h-16 mx-auto bg-red-500 rounded-full border-4 border-white animate-bounce" />
              </div>
            )}

            {stage === "shaking" && (
              <div className="space-y-3">
                <div className="pixel-font text-primary">{pokemonName.toUpperCase()} IS RESISTING!</div>
                <div
                  className={cn(
                    "w-16 h-16 mx-auto bg-red-500 rounded-full border-4 border-white",
                    shakeCount % 2 === 1 ? "animate-shake-left" : "animate-shake-right",
                  )}
                />
                <div className="pixel-font text-sm text-muted-foreground">Shake {shakeCount}/3</div>
              </div>
            )}

            {stage === "result" && (
              <div className="space-y-3">
                {captured ? (
                  <>
                    <div className="pixel-font text-green-500 animate-pulse">
                      GOTCHA! {pokemonName.toUpperCase()} WAS CAUGHT!
                    </div>
                    <div className="w-16 h-16 mx-auto bg-red-500 rounded-full border-4 border-white animate-ping" />
                  </>
                ) : (
                  <>
                    <div className="pixel-font text-red-500">OH NO! {pokemonName.toUpperCase()} BROKE FREE!</div>
                    <div className="w-16 h-16 mx-auto bg-red-500 rounded-full border-4 border-white opacity-50" />
                  </>
                )}
              </div>
            )}
          </div>

          {/* Settings note */}
          <div className="text-xs text-muted-foreground pixel-font">
            {settings.soundEnabled ? "🔊 SOUNDS ON" : "🔇 SOUNDS OFF"}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
