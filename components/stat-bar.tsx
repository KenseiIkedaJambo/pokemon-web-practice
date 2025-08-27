"use client"

import { cn } from "@/lib/utils"
import { formatPokemonName } from "@/lib/pokeapi"

interface StatBarProps {
  name: string
  value: number
  maxValue: number
  className?: string
}

const statColors: Record<string, string> = {
  hp: "#FF5959",
  attack: "#F5AC78",
  defense: "#FAE078",
  "special-attack": "#9DB7F5",
  "special-defense": "#A7DB8D",
  speed: "#FA92B2",
}

const statAbbreviations: Record<string, string> = {
  hp: "HP",
  attack: "ATK",
  defense: "DEF",
  "special-attack": "SP.ATK",
  "special-defense": "SP.DEF",
  speed: "SPEED",
}

export function StatBar({ name, value, maxValue, className }: StatBarProps) {
  const percentage = Math.min((value / maxValue) * 100, 100)
  const color = statColors[name] || "#68A090"
  const displayName = statAbbreviations[name] || formatPokemonName(name)

  // Create dot pattern for retro feel
  const dots = Math.floor(percentage / 5) // 20 dots max
  const totalDots = 20

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="w-16 text-right">
        <span className="pixel-font text-xs font-bold text-muted-foreground">{displayName}</span>
      </div>

      <div className="flex-1 flex items-center gap-2">
        {/* Dot-style progress bar */}
        <div className="flex gap-px">
          {Array.from({ length: totalDots }).map((_, i) => (
            <div
              key={i}
              className={cn("w-2 h-3 border border-border/50", i < dots ? "bg-current" : "bg-muted/30")}
              style={{ color: i < dots ? color : undefined }}
            />
          ))}
        </div>

        <div className="w-12 text-right">
          <span className="pixel-font text-sm font-bold" style={{ color }}>
            {value}
          </span>
        </div>
      </div>
    </div>
  )
}
