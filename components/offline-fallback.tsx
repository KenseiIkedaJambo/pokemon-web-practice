"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { WifiOff, RefreshCw, Clock } from "lucide-react"
import { PokemonCard } from "@/components/pokemon-card"
import { getRecentlyViewed, type Pokemon } from "@/lib/pokeapi"
import { usePWA } from "@/hooks/use-pwa"

interface OfflineFallbackProps {
  onPokemonClick?: (pokemon: Pokemon) => void
}

export function OfflineFallback({ onPokemonClick }: OfflineFallbackProps) {
  const [recentlyViewed, setRecentlyViewed] = useState<Pokemon[]>([])
  const [loading, setLoading] = useState(true)
  const { isOnline } = usePWA()

  useEffect(() => {
    loadRecentlyViewed()
  }, [])

  const loadRecentlyViewed = async () => {
    try {
      setLoading(true)
      const recent = await getRecentlyViewed()
      setRecentlyViewed(recent)
    } catch (error) {
      console.error("Failed to load recently viewed:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleRetry = () => {
    if (isOnline) {
      window.location.reload()
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Offline Alert */}
      <Alert className="border-destructive bg-destructive/10">
        <WifiOff className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <span className="pixel-font">You are currently offline. Showing cached data.</span>
          <Button
            size="sm"
            variant="outline"
            onClick={handleRetry}
            disabled={!isOnline}
            className="retro-button ml-2 bg-transparent"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            {isOnline ? "Retry" : "Offline"}
          </Button>
        </AlertDescription>
      </Alert>

      {/* Recently Viewed Pokemon */}
      <Card className="border-2 border-border">
        <CardHeader>
          <CardTitle className="pixel-font text-primary flex items-center gap-2">
            <Clock className="h-5 w-5" />
            RECENTLY VIEWED
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : recentlyViewed.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {recentlyViewed.map((pokemon) => (
                <PokemonCard key={pokemon.id} pokemon={pokemon} onClick={onPokemonClick} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="pixel-font text-muted-foreground mb-4">No recently viewed Pokémon found</div>
              <p className="text-sm text-muted-foreground">
                View some Pokémon while online to see them here when offline
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Offline Tips */}
      <Card className="border-2 border-border bg-muted/20">
        <CardContent className="p-4">
          <h3 className="pixel-font font-bold text-primary mb-3">OFFLINE MODE TIPS</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="pixel-font text-primary">•</span>
              <span>Recently viewed Pokémon are cached for offline viewing</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="pixel-font text-primary">•</span>
              <span>Search and new data require an internet connection</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="pixel-font text-primary">•</span>
              <span>The app will automatically sync when you're back online</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
