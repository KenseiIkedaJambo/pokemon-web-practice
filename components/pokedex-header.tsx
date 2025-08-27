"use client"

import type React from "react"

import { useState } from "react"
import { Search, Zap, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { OfflineIndicator } from "@/components/offline-indicator"
import { ThemeToggle } from "@/components/theme-toggle"
import { SettingsModal } from "@/components/settings-modal"
import { playSound } from "@/lib/settings"

interface PokedexHeaderProps {
  onSearch?: (query: string) => void
  searchQuery?: string
}

export function PokedexHeader({ onSearch, searchQuery }: PokedexHeaderProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || "")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    playSound("beep")
    onSearch?.(localSearchQuery)
  }

  const handleClearSearch = () => {
    playSound("click")
    setLocalSearchQuery("")
    onSearch?.("")
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-primary text-primary-foreground shadow-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Left side - Logo and title */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary-foreground">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <h1 className="pixel-font text-lg font-bold">POKÉDEX</h1>
        </div>

        {/* Center - Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-6">
          <form onSubmit={handleSearch} className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search Pokémon..."
              value={localSearchQuery}
              onChange={(e) => setLocalSearchQuery(e.target.value)}
              className="pl-10 pr-10 bg-primary-foreground text-foreground placeholder:text-muted-foreground"
            />
            {localSearchQuery && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearSearch}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0 hover:bg-muted"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </form>
        </div>

        {/* Right side - Status and controls */}
        <div className="flex items-center gap-2">
          <OfflineIndicator />
          <ThemeToggle />
          <SettingsModal />
        </div>
      </div>

      {/* Mobile search */}
      <div className="border-t border-primary-foreground/20 p-4 md:hidden">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search Pokémon..."
            value={localSearchQuery}
            onChange={(e) => setLocalSearchQuery(e.target.value)}
            className="pl-10 pr-10 bg-primary-foreground text-foreground placeholder:text-muted-foreground"
          />
          {localSearchQuery && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClearSearch}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 p-0 hover:bg-muted"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </form>
      </div>
    </header>
  )
}
