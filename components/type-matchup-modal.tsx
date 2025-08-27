"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getTypeColor } from "@/lib/pokeapi"
import { playSound } from "@/lib/settings"

interface TypeMatchupModalProps {
  typeName: string | null
  isOpen: boolean
  onClose: () => void
}

// Type effectiveness data (simplified)
const typeEffectiveness: Record<string, { strong: string[]; weak: string[]; immune: string[] }> = {
  fire: {
    strong: ["grass", "ice", "bug", "steel"],
    weak: ["fire", "water", "rock", "dragon"],
    immune: [],
  },
  water: {
    strong: ["fire", "ground", "rock"],
    weak: ["water", "grass", "dragon"],
    immune: [],
  },
  grass: {
    strong: ["water", "ground", "rock"],
    weak: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"],
    immune: [],
  },
  electric: {
    strong: ["water", "flying"],
    weak: ["electric", "grass", "dragon"],
    immune: ["ground"],
  },
  psychic: {
    strong: ["fighting", "poison"],
    weak: ["psychic", "steel"],
    immune: ["dark"],
  },
  ice: {
    strong: ["grass", "ground", "flying", "dragon"],
    weak: ["fire", "water", "ice", "steel"],
    immune: [],
  },
  dragon: {
    strong: ["dragon"],
    weak: ["steel"],
    immune: ["fairy"],
  },
  dark: {
    strong: ["psychic", "ghost"],
    weak: ["fighting", "dark", "fairy"],
    immune: [],
  },
  fairy: {
    strong: ["fighting", "dragon", "dark"],
    weak: ["fire", "poison", "steel"],
    immune: [],
  },
  fighting: {
    strong: ["normal", "ice", "rock", "dark", "steel"],
    weak: ["poison", "flying", "psychic", "bug", "fairy"],
    immune: ["ghost"],
  },
  poison: {
    strong: ["grass", "fairy"],
    weak: ["poison", "ground", "rock", "ghost"],
    immune: ["steel"],
  },
  ground: {
    strong: ["fire", "electric", "poison", "rock", "steel"],
    weak: ["grass", "bug"],
    immune: ["flying"],
  },
  flying: {
    strong: ["grass", "fighting", "bug"],
    weak: ["electric", "rock", "steel"],
    immune: [],
  },
  bug: {
    strong: ["grass", "psychic", "dark"],
    weak: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"],
    immune: [],
  },
  rock: {
    strong: ["fire", "ice", "flying", "bug"],
    weak: ["fighting", "ground", "steel"],
    immune: [],
  },
  ghost: {
    strong: ["psychic", "ghost"],
    weak: ["dark"],
    immune: ["normal"],
  },
  steel: {
    strong: ["ice", "rock", "fairy"],
    weak: ["fire", "water", "electric", "steel"],
    immune: [],
  },
  normal: {
    strong: [],
    weak: ["rock", "steel"],
    immune: ["ghost"],
  },
}

export function TypeMatchupModal({ typeName, isOpen, onClose }: TypeMatchupModalProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (isOpen && typeName) {
      setIsAnimating(true)
      playSound("beep")
      const timer = setTimeout(() => setIsAnimating(false), 600)
      return () => clearTimeout(timer)
    }
  }, [isOpen, typeName])

  if (!typeName) return null

  const effectiveness = typeEffectiveness[typeName] || { strong: [], weak: [], immune: [] }
  const typeColor = getTypeColor(typeName)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-background border-2 border-primary scan-lines">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="pixel-font text-lg text-primary flex items-center gap-2">
            <div className="w-4 h-4 rounded border border-border" style={{ backgroundColor: typeColor }} />
            {typeName.toUpperCase()} TYPE
          </DialogTitle>
          <Button variant="ghost" size="sm" onClick={onClose} className="retro-button h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className={`space-y-4 ${isAnimating ? "animate-in slide-in-from-bottom-4 duration-500" : ""}`}>
          {/* Super Effective Against */}
          <Card className="border border-green-500/50 bg-green-500/10">
            <CardHeader className="pb-2">
              <CardTitle className="pixel-font text-sm text-green-600 dark:text-green-400">
                SUPER EFFECTIVE (2x)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-1">
                {effectiveness.strong.length > 0 ? (
                  effectiveness.strong.map((type) => (
                    <Badge
                      key={type}
                      className="pixel-font text-xs border"
                      style={{
                        backgroundColor: getTypeColor(type) + "30",
                        borderColor: getTypeColor(type),
                        color: getTypeColor(type),
                      }}
                    >
                      {type.toUpperCase()}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground pixel-font">NONE</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Not Very Effective Against */}
          <Card className="border border-red-500/50 bg-red-500/10">
            <CardHeader className="pb-2">
              <CardTitle className="pixel-font text-sm text-red-600 dark:text-red-400">
                NOT VERY EFFECTIVE (0.5x)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-1">
                {effectiveness.weak.length > 0 ? (
                  effectiveness.weak.map((type) => (
                    <Badge
                      key={type}
                      className="pixel-font text-xs border"
                      style={{
                        backgroundColor: getTypeColor(type) + "30",
                        borderColor: getTypeColor(type),
                        color: getTypeColor(type),
                      }}
                    >
                      {type.toUpperCase()}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground pixel-font">NONE</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* No Effect Against */}
          {effectiveness.immune.length > 0 && (
            <Card className="border border-gray-500/50 bg-gray-500/10">
              <CardHeader className="pb-2">
                <CardTitle className="pixel-font text-sm text-gray-600 dark:text-gray-400">NO EFFECT (0x)</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-1">
                  {effectiveness.immune.map((type) => (
                    <Badge
                      key={type}
                      className="pixel-font text-xs border"
                      style={{
                        backgroundColor: getTypeColor(type) + "30",
                        borderColor: getTypeColor(type),
                        color: getTypeColor(type),
                      }}
                    >
                      {type.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
