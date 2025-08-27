"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { X, ArrowLeft, ArrowRight, Ruler, Weight } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { type Pokemon, type PokemonSpecies, formatPokemonName, getTypeColor, getPokemonSpecies } from "@/lib/pokeapi"
import { StatBar } from "@/components/stat-bar"
import { cn } from "@/lib/utils"

interface PokemonDetailModalProps {
  pokemon: Pokemon | null
  isOpen: boolean
  onClose: () => void
  onNavigate?: (direction: "prev" | "next") => void
}

export function PokemonDetailModal({ pokemon, isOpen, onClose, onNavigate }: PokemonDetailModalProps) {
  const [species, setSpecies] = useState<PokemonSpecies | null>(null)
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)
  const [isAnimating, setIsAnimating] = useState(false)

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      onNavigate?.("prev")
    } else if (e.key === "ArrowRight") {
      onNavigate?.("next")
    }
  }

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown)
      return () => document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen, onNavigate])

  // Load species data for flavor text
  useEffect(() => {
    if (pokemon && isOpen) {
      setIsAnimating(true)
      setImageLoading(true)
      setImageError(false)
      setSpecies(null)

      getPokemonSpecies(pokemon.id).then(setSpecies).catch(console.error)

      // CRT scan animation delay
      const timer = setTimeout(() => setIsAnimating(false), 800)
      return () => clearTimeout(timer)
    }
  }, [pokemon, isOpen])

  if (!pokemon) return null

  const spriteUrl = pokemon.sprites.other["official-artwork"]?.front_default || pokemon.sprites.front_default

  const flavorText = species?.flavor_text_entries
    ?.find((entry) => entry.language.name === "en")
    ?.flavor_text?.replace(/\f/g, " ")
    ?.replace(/\n/g, " ")

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={cn(
          "max-w-4xl max-h-[90vh] overflow-y-auto",
          "bg-background border-2 border-primary",
          "scan-lines", // CRT effect
          isAnimating && "animate-in slide-in-from-bottom-4 duration-500",
        )}
      >
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="pixel-font text-xl text-primary">
            POKÉDEX ENTRY #{String(pokemon.id).padStart(3, "0")}
          </DialogTitle>
          <div className="flex items-center gap-2">
            {onNavigate && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate("prev")}
                  className="retro-button h-8 w-8 p-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate("next")}
                  className="retro-button h-8 w-8 p-0"
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </>
            )}
            <Button variant="ghost" size="sm" onClick={onClose} className="retro-button h-8 w-8 p-0">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Image and Basic Info */}
          <div className="space-y-4">
            {/* Pokemon Image */}
            <Card className="border-2 border-border bg-muted/20">
              <CardContent className="p-6">
                <div className="relative w-48 h-48 mx-auto mb-4 bg-background/50 rounded-lg overflow-hidden">
                  {imageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  {!imageError && spriteUrl ? (
                    <Image
                      src={spriteUrl || "/placeholder.svg"}
                      alt={formatPokemonName(pokemon.name)}
                      fill
                      className={cn(
                        "object-contain transition-all duration-500",
                        isAnimating && "scale-110 opacity-0",
                        !isAnimating && "scale-100 opacity-100",
                      )}
                      style={{
                        imageRendering: "pixelated",
                        imageRendering: "-moz-crisp-edges",
                        imageRendering: "crisp-edges",
                      }}
                      onLoad={() => setImageLoading(false)}
                      onError={() => {
                        setImageError(true)
                        setImageLoading(false)
                      }}
                      unoptimized
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="pixel-font text-muted-foreground">NO IMAGE</span>
                    </div>
                  )}
                </div>

                <div className="text-center">
                  <h2 className="pixel-font text-2xl font-bold mb-2">{formatPokemonName(pokemon.name)}</h2>
                  <div className="flex gap-2 justify-center mb-4">
                    {pokemon.types.map((type) => (
                      <Badge
                        key={type.type.name}
                        className="pixel-font px-3 py-1 border-2"
                        style={{
                          backgroundColor: getTypeColor(type.type.name) + "30",
                          borderColor: getTypeColor(type.type.name),
                          color: getTypeColor(type.type.name),
                        }}
                      >
                        {type.type.name.toUpperCase()}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Physical Stats */}
            <Card className="border-2 border-border">
              <CardContent className="p-4">
                <h3 className="pixel-font font-bold text-primary mb-3">PHYSICAL DATA</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Ruler className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="pixel-font text-xs text-muted-foreground">HEIGHT</div>
                      <div className="pixel-font font-bold">{(pokemon.height / 10).toFixed(1)} m</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Weight className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="pixel-font text-xs text-muted-foreground">WEIGHT</div>
                      <div className="pixel-font font-bold">{(pokemon.weight / 10).toFixed(1)} kg</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Stats and Details */}
          <div className="space-y-4">
            {/* Flavor Text */}
            {flavorText && (
              <Card className="border-2 border-border">
                <CardContent className="p-4">
                  <h3 className="pixel-font font-bold text-primary mb-3">POKÉDEX ENTRY</h3>
                  <p className="text-sm leading-relaxed">{flavorText}</p>
                </CardContent>
              </Card>
            )}

            {/* Base Stats */}
            <Card className="border-2 border-border">
              <CardContent className="p-4">
                <h3 className="pixel-font font-bold text-primary mb-4">BASE STATS</h3>
                <div className="space-y-3">
                  {pokemon.stats.map((stat) => (
                    <StatBar
                      key={stat.stat.name}
                      name={stat.stat.name}
                      value={stat.base_stat}
                      maxValue={255}
                      className="mb-2"
                    />
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="flex justify-between text-sm">
                  <span className="pixel-font text-muted-foreground">TOTAL:</span>
                  <span className="pixel-font font-bold">
                    {pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Abilities */}
            <Card className="border-2 border-border">
              <CardContent className="p-4">
                <h3 className="pixel-font font-bold text-primary mb-3">ABILITIES</h3>
                <div className="space-y-2">
                  {pokemon.abilities.map((ability) => (
                    <div
                      key={ability.ability.name}
                      className="flex items-center justify-between p-2 bg-muted/30 rounded border"
                    >
                      <span className="pixel-font font-medium">{formatPokemonName(ability.ability.name)}</span>
                      {ability.is_hidden && (
                        <Badge variant="outline" className="pixel-font text-xs">
                          HIDDEN
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
