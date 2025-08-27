// PokeAPI integration with caching and error handling
export interface Pokemon {
  id: number
  name: string
  types: PokemonType[]
  sprites: {
    front_default: string
    other: {
      "official-artwork": {
        front_default: string
      }
    }
  }
  height: number
  weight: number
  stats: PokemonStat[]
  abilities: PokemonAbility[]
}

export interface PokemonType {
  slot: number
  type: {
    name: string
    url: string
  }
}

export interface PokemonStat {
  base_stat: number
  effort: number
  stat: {
    name: string
    url: string
  }
}

export interface PokemonAbility {
  ability: {
    name: string
    url: string
  }
  is_hidden: boolean
  slot: number
}

export interface PokemonListItem {
  name: string
  url: string
}

export interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: PokemonListItem[]
}

export interface PokemonSpecies {
  id: number
  name: string
  flavor_text_entries: {
    flavor_text: string
    language: {
      name: string
    }
  }[]
}

const BASE_URL = "https://pokeapi.co/api/v2"

// Cache for API responses
const cache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

import { dbCache } from "./indexed-db"

function getCachedData<T>(key: string): T | null {
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data
  }
  cache.delete(key)
  return null
}

function setCachedData<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() })
}

async function fetchWithCache<T>(url: string): Promise<T> {
  // Try memory cache first
  const cached = getCachedData<T>(url)
  if (cached) {
    return cached
  }

  // Try IndexedDB for Pokemon/Species data
  const urlParts = url.split("/")
  const isPokeAPI = url.includes("pokeapi.co")

  if (isPokeAPI) {
    const resourceType = urlParts[urlParts.length - 3] // pokemon, pokemon-species, etc.
    const resourceId = Number.parseInt(urlParts[urlParts.length - 2])

    if (resourceType === "pokemon" && !Number.isNaN(resourceId)) {
      const cachedPokemon = await dbCache.get<T>("pokemon", resourceId)
      if (cachedPokemon) {
        setCachedData(url, cachedPokemon)
        return cachedPokemon
      }
    } else if (resourceType === "pokemon-species" && !Number.isNaN(resourceId)) {
      const cachedSpecies = await dbCache.get<T>("species", resourceId)
      if (cachedSpecies) {
        setCachedData(url, cachedSpecies)
        return cachedSpecies
      }
    }
  }

  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()

    // Cache in memory
    setCachedData(url, data)

    // Cache in IndexedDB for Pokemon/Species
    if (isPokeAPI) {
      const resourceType = urlParts[urlParts.length - 3]
      const resourceId = Number.parseInt(urlParts[urlParts.length - 2])

      if (resourceType === "pokemon" && !Number.isNaN(resourceId)) {
        await dbCache.set("pokemon", resourceId, data)
      } else if (resourceType === "pokemon-species" && !Number.isNaN(resourceId)) {
        await dbCache.set("species", resourceId, data)
      }
    }

    return data
  } catch (error) {
    console.error("Fetch error:", error)

    // If offline, try to get any cached data (even expired)
    if (!navigator.onLine && isPokeAPI) {
      const resourceType = urlParts[urlParts.length - 3]
      const resourceId = Number.parseInt(urlParts[urlParts.length - 2])

      if (resourceType === "pokemon" && !Number.isNaN(resourceId)) {
        const staleData = await dbCache.get<T>("pokemon", resourceId)
        if (staleData) return staleData
      } else if (resourceType === "pokemon-species" && !Number.isNaN(resourceId)) {
        const staleData = await dbCache.get<T>("species", resourceId)
        if (staleData) return staleData
      }
    }

    throw error
  }
}

export async function getPokemonList(limit = 20, offset = 0): Promise<PokemonListResponse> {
  const url = `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`
  return fetchWithCache<PokemonListResponse>(url)
}

export async function getPokemon(nameOrId: string | number): Promise<Pokemon> {
  const url = `${BASE_URL}/pokemon/${nameOrId}`
  return fetchWithCache<Pokemon>(url)
}

export async function getPokemonSpecies(nameOrId: string | number): Promise<PokemonSpecies> {
  const url = `${BASE_URL}/pokemon-species/${nameOrId}`
  return fetchWithCache<PokemonSpecies>(url)
}

export async function searchPokemon(query: string): Promise<Pokemon[]> {
  // For search, we'll fetch the first 1000 Pokemon and filter
  const listResponse = await getPokemonList(1000, 0)
  const filteredResults = listResponse.results.filter((pokemon) =>
    pokemon.name.toLowerCase().includes(query.toLowerCase()),
  )

  // Fetch detailed data for filtered results (limit to 20 for performance)
  const promises = filteredResults.slice(0, 20).map((pokemon) => {
    const id = pokemon.url.split("/").slice(-2, -1)[0]
    return getPokemon(id)
  })

  return Promise.all(promises)
}

export function getPokemonIdFromUrl(url: string): number {
  const parts = url.split("/")
  return Number.parseInt(parts[parts.length - 2])
}

export function formatPokemonName(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " ")
}

export function getTypeColor(type: string): string {
  const typeColors: Record<string, string> = {
    normal: "#A8A878",
    fire: "#F08030",
    water: "#6890F0",
    electric: "#F8D030",
    grass: "#78C850",
    ice: "#98D8D8",
    fighting: "#C03028",
    poison: "#A040A0",
    ground: "#E0C068",
    flying: "#A890F0",
    psychic: "#F85888",
    bug: "#A8B820",
    rock: "#B8A038",
    ghost: "#705898",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    fairy: "#EE99AC",
  }
  return typeColors[type] || "#68A090"
}

export async function addToRecentlyViewed(pokemon: Pokemon): Promise<void> {
  try {
    await dbCache.addRecentlyViewed(pokemon)
  } catch (error) {
    console.error("Failed to add to recently viewed:", error)
  }
}

export async function getRecentlyViewed(): Promise<Pokemon[]> {
  try {
    return await dbCache.getRecentlyViewed()
  } catch (error) {
    console.error("Failed to get recently viewed:", error)
    return []
  }
}

export async function clearExpiredCache(): Promise<void> {
  try {
    await dbCache.clearExpiredData()
  } catch (error) {
    console.error("Failed to clear expired cache:", error)
  }
}
