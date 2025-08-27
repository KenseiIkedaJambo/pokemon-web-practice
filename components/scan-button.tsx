"use client"

import { useState } from "react"
import { Zap, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getPokemon, type Pokemon } from "@/lib/pokeapi"
import { playSound } from "@/lib/settings"
import { cn } from "@/lib/utils"

interface ScanButtonProps {
  onPokemonFound?: (pokemon: Pokemon) => void
  className?: string
}

export function ScanButton({ onPokemonFound, className }: ScanButtonProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [scanAnimation, setScanAnimation] = useState(false)

  const handleScan = async () => {
    if (isScanning) return

    setIsScanning(true)
    setScanAnimation(true)
    playSound("scan")

    // Haptic feedback if supported
    if ("vibrate" in navigator) {
      navigator.vibrate([50, 100, 50])
    }

    try {
      // Random Pokemon ID between 1-1010
      const randomId = Math.floor(Math.random() * 1010) + 1

      // Add scanning delay for dramatic effect
      await new Promise((resolve) => setTimeout(resolve, 1500))

      const pokemon = await getPokemon(randomId)
      playSound("beep")
      onPokemonFound?.(pokemon)
    } catch (error) {
      console.error("Failed to scan Pokemon:", error)
      playSound("click")
    } finally {
      setIsScanning(false)
      setScanAnimation(false)
    }
  }

  return (
    <Button
      onClick={handleScan}
      disabled={isScanning}
      className={cn(
        "retro-button pixel-font relative overflow-hidden",
        "bg-primary hover:bg-primary/90 text-primary-foreground",
        "border-2 border-primary-foreground/20",
        scanAnimation && "animate-pulse",
        className,
      )}
      size="lg"
    >
      {/* Scanning effect overlay */}
      {scanAnimation && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-scan" />
      )}

      {isScanning ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          SCANNING...
        </>
      ) : (
        <>
          <Zap className="h-4 w-4 mr-2" />
          SCAN RANDOM
        </>
      )}
    </Button>
  )
}
