"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { type Pokemon, formatPokemonName, getTypeColor } from "@/lib/pokeapi"
import { TypeMatchupModal } from "@/components/type-matchup-modal"
import { CaptureAnimation } from "@/components/capture-animation"
import { playSound } from "@/lib/settings"
import { useSettings } from "@/contexts/settings-context"
import { cn } from "@/lib/utils"

interface PokemonCardProps {
  pokemon: Pokemon
  onClick?: (pokemon: Pokemon) => void
}

export function PokemonCard({ pokemon, onClick }: PokemonCardProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [showTypeModal, setShowTypeModal] = useState(false)
  const [showCaptureAnimation, setShowCaptureAnimation] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const { settings } = useSettings()

  const handleClick = () => {
    playSound("click")
    onClick?.(pokemon)
  }

  const handleTypeClick = (e: React.MouseEvent, typeName: string) => {
    e.stopPropagation()
    playSound("beep")
    setSelectedType(typeName)
    setShowTypeModal(true)
  }

  const handleCaptureClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowCaptureAnimation(true)
  }

  const spriteUrl = pokemon.sprites.other["official-artwork"]?.front_default || pokemon.sprites.front_default

  return (
    <>
      <Card
        className={cn(
          "pokemon-card retro-button cursor-pointer transition-all duration-200 group relative overflow-hidden",
          "border-2 border-border hover:border-primary/50",
          "bg-card hover:bg-accent/5",
          isHovered && "shadow-lg transform scale-105",
          settings.density === "compact" ? "p-2" : "p-4",
        )}
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Hover glow effect */}
        {isHovered && <div className="absolute inset-0 bg-primary/10 animate-pulse pointer-events-none" />}

        <CardContent className={cn("text-center", settings.density === "compact" ? "p-2" : "p-4")}>
          {/* Pokemon ID */}
          <div className="pixel-font text-xs text-muted-foreground mb-2">#{String(pokemon.id).padStart(3, "0")}</div>

          {/* Pokemon Image */}
          <div
            className={cn(
              "relative mx-auto mb-3 bg-muted/30 rounded-lg overflow-hidden",
              settings.density === "compact" ? "w-16 h-16" : "w-24 h-24",
            )}
          >
            {imageLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            {!imageError && spriteUrl ? (
              <Image
                src={spriteUrl || "/placeholder.svg"}
                alt={formatPokemonName(pokemon.name)}
                fill
                className={cn(
                  "object-contain transition-all duration-200",
                  "group-hover:scale-110",
                  settings.pixelDensity === "normal" && "image-rendering-pixelated",
                  imageLoading ? "opacity-0" : "opacity-100",
                )}
                style={
                  settings.pixelDensity === "normal"
                    ? {
                        imageRendering: "pixelated",
                        imageRendering: "-moz-crisp-edges",
                        imageRendering: "crisp-edges",
                      }
                    : {}
                }
                onLoad={() => setImageLoading(false)}
                onError={() => {
                  setImageError(true)
                  setImageLoading(false)
                }}
                unoptimized
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="pixel-font text-muted-foreground text-xs">NO IMAGE</span>
              </div>
            )}

            {/* Capture button overlay */}
            <button
              onClick={handleCaptureClick}
              className={cn(
                "absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full border-2 border-white",
                "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                "hover:scale-110 active:scale-95",
                "flex items-center justify-center text-white text-xs font-bold",
              )}
              title="Attempt capture"
            >
              ⚪
            </button>
          </div>

          {/* Pokemon Name */}
          <h3
            className={cn(
              "pixel-font font-bold mb-3 group-hover:text-primary transition-colors",
              settings.density === "compact" ? "text-xs" : "text-sm",
            )}
          >
            {formatPokemonName(pokemon.name)}
          </h3>

          {/* Pokemon Types */}
          <div className="flex gap-1 justify-center flex-wrap mb-2">
            {pokemon.types.map((type) => (
              <Badge
                key={type.type.name}
                variant="secondary"
                className={cn(
                  "pixel-font px-2 py-1 border cursor-pointer transition-all duration-200",
                  "hover:scale-110 hover:shadow-md active:scale-95",
                  settings.density === "compact" ? "text-xs" : "text-xs",
                )}
                style={{
                  backgroundColor: getTypeColor(type.type.name) + "20",
                  borderColor: getTypeColor(type.type.name),
                  color: getTypeColor(type.type.name),
                }}
                onClick={(e) => handleTypeClick(e, type.type.name)}
                title={`Click to see ${type.type.name} type matchups`}
              >
                {type.type.name.toUpperCase()}
              </Badge>
            ))}
          </div>

          {/* Pokemon Stats Preview - only in detailed mode */}
          {settings.density === "detailed" && (
            <div className="flex justify-center gap-2 text-xs">
              <div className="flex items-center gap-1">
                <span className="pixel-font text-muted-foreground">HP:</span>
                <span className="pixel-font font-bold">
                  {pokemon.stats.find((s) => s.stat.name === "hp")?.base_stat || 0}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="pixel-font text-muted-foreground">ATK:</span>
                <span className="pixel-font font-bold">
                  {pokemon.stats.find((s) => s.stat.name === "attack")?.base_stat || 0}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Type Matchup Modal */}
      <TypeMatchupModal typeName={selectedType} isOpen={showTypeModal} onClose={() => setShowTypeModal(false)} />

      {/* Capture Animation */}
      <CaptureAnimation
        pokemonName={pokemon.name}
        isVisible={showCaptureAnimation}
        onComplete={() => setShowCaptureAnimation(false)}
        onSkip={() => setShowCaptureAnimation(false)}
      />
    </>
  )
}
