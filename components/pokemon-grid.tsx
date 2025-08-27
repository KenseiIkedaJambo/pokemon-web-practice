"use client"

import { useState, useEffect, useCallback } from "react"
import {
  type Pokemon,
  getPokemonList,
  getPokemon,
  searchPokemon,
  getPokemonIdFromUrl,
  addToRecentlyViewed,
} from "@/lib/pokeapi"
import { PokemonCard } from "@/components/pokemon-card"
import { PokemonSkeleton } from "@/components/pokemon-skeleton"
import { OfflineFallback } from "@/components/offline-fallback"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, RefreshCw } from "lucide-react"
import { usePWA } from "@/hooks/use-pwa"
import { useSettings } from "@/contexts/settings-context"
import { playSound } from "@/lib/settings"
import { cn } from "@/lib/utils"

interface PokemonGridProps {
  searchQuery?: string
  onPokemonClick?: (pokemon: Pokemon) => void
}

export function PokemonGrid({ searchQuery, onPokemonClick }: PokemonGridProps) {
  const [pokemon, setPokemon] = useState<Pokemon[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [offset, setOffset] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const { isOnline } = usePWA()
  const { settings } = useSettings()

  const LIMIT = 20

  const loadPokemon = useCallback(
    async (reset = false) => {
      try {
        if (reset) {
          setLoading(true)
          setError(null)
          setPokemon([])
          setOffset(0)
        } else {
          setLoadingMore(true)
        }

        let newPokemon: Pokemon[] = []

        if (searchQuery && searchQuery.trim()) {
          // Search mode
          newPokemon = await searchPokemon(searchQuery.trim())
          setHasMore(false) // No pagination for search
        } else {
          // Normal pagination mode
          const currentOffset = reset ? 0 : offset
          const listResponse = await getPokemonList(LIMIT, currentOffset)

          // Fetch detailed Pokemon data
          const pokemonPromises = listResponse.results.map(async (item) => {
            const id = getPokemonIdFromUrl(item.url)
            return getPokemon(id)
          })

          newPokemon = await Promise.all(pokemonPromises)
          setHasMore(!!listResponse.next)
          setOffset(currentOffset + LIMIT)
        }

        if (reset) {
          setPokemon(newPokemon)
        } else {
          setPokemon((prev) => [...prev, ...newPokemon])
        }
      } catch (err) {
        console.error("Error loading Pokemon:", err)
        setError(err instanceof Error ? err.message : "Failed to load Pokemon")
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [searchQuery, offset],
  )

  // Load initial Pokemon or search results
  useEffect(() => {
    if (isOnline) {
      loadPokemon(true)
    }
  }, [searchQuery, isOnline])

  const handleRetry = () => {
    playSound("click")
    loadPokemon(true)
  }

  const handleLoadMore = () => {
    if (!loadingMore && hasMore && !searchQuery && isOnline) {
      playSound("click")
      loadPokemon(false)
    }
  }

  const handlePokemonClick = async (pokemon: Pokemon) => {
    try {
      playSound("beep")
      await addToRecentlyViewed(pokemon)
    } catch (error) {
      console.error("Failed to add to recently viewed:", error)
    }
    onPokemonClick?.(pokemon)
  }

  if (!isOnline && pokemon.length === 0 && !loading) {
    return <OfflineFallback onPokemonClick={handlePokemonClick} />
  }

  if (loading) {
    return (
      <div
        className={cn(
          "pokemon-grid grid gap-4",
          settings.density === "compact"
            ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8"
            : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        )}
      >
        {Array.from({ length: LIMIT }).map((_, i) => (
          <PokemonSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert className="max-w-md mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <span>Error: {error}</span>
          <Button size="sm" variant="outline" onClick={handleRetry} className="retro-button ml-2 bg-transparent">
            <RefreshCw className="h-3 w-3 mr-1" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  if (pokemon.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="pixel-font text-muted-foreground mb-4">
          {searchQuery ? `No Pokémon found for "${searchQuery}"` : "No Pokémon found"}
        </div>
        {searchQuery && (
          <Button variant="outline" onClick={() => window.location.reload()} className="retro-button">
            Clear Search
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Results info */}
      <div className="flex items-center justify-between">
        <div className="pixel-font text-sm text-muted-foreground">
          {searchQuery ? `Found ${pokemon.length} Pokémon for "${searchQuery}"` : `Showing ${pokemon.length} Pokémon`}
          {!isOnline && <span className="text-destructive ml-2">(Cached)</span>}
        </div>
      </div>

      {/* Pokemon Grid */}
      <div
        className={cn(
          "pokemon-grid grid gap-4",
          settings.density === "compact"
            ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8"
            : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        )}
      >
        {pokemon.map((p) => (
          <PokemonCard key={p.id} pokemon={p} onClick={handlePokemonClick} />
        ))}

        {/* Loading more skeletons */}
        {loadingMore && Array.from({ length: LIMIT }).map((_, i) => <PokemonSkeleton key={`loading-${i}`} />)}
      </div>

      {/* Load More Button */}
      {hasMore && !searchQuery && (
        <div className="text-center pt-6">
          <Button
            onClick={handleLoadMore}
            disabled={loadingMore || !isOnline}
            className="retro-button pixel-font"
            size="lg"
          >
            {loadingMore ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : !isOnline ? (
              "Offline - Cannot Load More"
            ) : (
              "Load More Pokémon"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
