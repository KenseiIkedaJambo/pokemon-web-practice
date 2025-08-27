"use client"

import { useState } from "react"
import { PokedexHeader } from "@/components/pokedex-header"
import { PokemonGrid } from "@/components/pokemon-grid"
import { PokemonDetailModal } from "@/components/pokemon-detail-modal"
import { ScanButton } from "@/components/scan-button"
import type { Pokemon } from "@/lib/pokeapi"

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handlePokemonClick = (pokemon: Pokemon) => {
    setSelectedPokemon(pokemon)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedPokemon(null)
  }

  const handleNavigate = (direction: "prev" | "next") => {
    if (!selectedPokemon) return

    const newId = direction === "next" ? selectedPokemon.id + 1 : selectedPokemon.id - 1

    // Basic bounds checking (Pokemon IDs 1-1010 for now)
    if (newId < 1 || newId > 1010) return

    // TODO: Implement proper navigation with the current Pokemon list
    // For now, just close the modal
    console.log(`Navigate ${direction} to Pokemon #${newId}`)
  }

  const handleRandomPokemon = (pokemon: Pokemon) => {
    setSelectedPokemon(pokemon)
    setIsModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <PokedexHeader onSearch={handleSearch} searchQuery={searchQuery} />
      <main className="container mx-auto px-4 py-6">
        {/* Scan Button */}
        <div className="flex justify-center mb-6">
          <ScanButton onPokemonFound={handleRandomPokemon} />
        </div>

        <PokemonGrid searchQuery={searchQuery} onPokemonClick={handlePokemonClick} />
      </main>

      <PokemonDetailModal
        pokemon={selectedPokemon}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onNavigate={handleNavigate}
      />
    </div>
  )
}
