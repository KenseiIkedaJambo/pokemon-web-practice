// IndexedDB wrapper for Pokemon data caching
const DB_NAME = "PokedexDB"
const DB_VERSION = 1
const POKEMON_STORE = "pokemon"
const SPECIES_STORE = "species"
const RECENTLY_VIEWED_STORE = "recentlyViewed"

interface CachedPokemon {
  id: number
  data: any
  timestamp: number
}

interface RecentlyViewed {
  id: number
  pokemon: any
  timestamp: number
}

class IndexedDBCache {
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Pokemon store
        if (!db.objectStoreNames.contains(POKEMON_STORE)) {
          const pokemonStore = db.createObjectStore(POKEMON_STORE, { keyPath: "id" })
          pokemonStore.createIndex("timestamp", "timestamp", { unique: false })
        }

        // Species store
        if (!db.objectStoreNames.contains(SPECIES_STORE)) {
          const speciesStore = db.createObjectStore(SPECIES_STORE, { keyPath: "id" })
          speciesStore.createIndex("timestamp", "timestamp", { unique: false })
        }

        // Recently viewed store
        if (!db.objectStoreNames.contains(RECENTLY_VIEWED_STORE)) {
          const recentStore = db.createObjectStore(RECENTLY_VIEWED_STORE, { keyPath: "id" })
          recentStore.createIndex("timestamp", "timestamp", { unique: false })
        }
      }
    })
  }

  async get<T>(store: string, key: number): Promise<T | null> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([store], "readonly")
      const objectStore = transaction.objectStore(store)
      const request = objectStore.get(key)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const result = request.result
        if (result && this.isDataFresh(result.timestamp)) {
          resolve(result.data)
        } else {
          resolve(null)
        }
      }
    })
  }

  async set<T>(store: string, key: number, data: T): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([store], "readwrite")
      const objectStore = transaction.objectStore(store)
      const request = objectStore.put({
        id: key,
        data,
        timestamp: Date.now(),
      })

      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve()
    })
  }

  async addRecentlyViewed(pokemon: any): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([RECENTLY_VIEWED_STORE], "readwrite")
      const objectStore = transaction.objectStore(RECENTLY_VIEWED_STORE)
      const request = objectStore.put({
        id: pokemon.id,
        pokemon,
        timestamp: Date.now(),
      })

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        // Keep only last 50 recently viewed
        this.cleanupRecentlyViewed()
        resolve()
      }
    })
  }

  async getRecentlyViewed(): Promise<any[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([RECENTLY_VIEWED_STORE], "readonly")
      const objectStore = transaction.objectStore(RECENTLY_VIEWED_STORE)
      const index = objectStore.index("timestamp")
      const request = index.openCursor(null, "prev") // Most recent first

      const results: any[] = []
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const cursor = request.result
        if (cursor && results.length < 20) {
          results.push(cursor.value.pokemon)
          cursor.continue()
        } else {
          resolve(results)
        }
      }
    })
  }

  private async cleanupRecentlyViewed(): Promise<void> {
    if (!this.db) return

    const transaction = this.db.transaction([RECENTLY_VIEWED_STORE], "readwrite")
    const objectStore = transaction.objectStore(RECENTLY_VIEWED_STORE)
    const index = objectStore.index("timestamp")
    const request = index.openCursor(null, "prev")

    let count = 0
    request.onsuccess = () => {
      const cursor = request.result
      if (cursor) {
        count++
        if (count > 50) {
          cursor.delete()
        }
        cursor.continue()
      }
    }
  }

  private isDataFresh(timestamp: number): boolean {
    const CACHE_DURATION = 30 * 60 * 1000 // 30 minutes
    return Date.now() - timestamp < CACHE_DURATION
  }

  async clearExpiredData(): Promise<void> {
    if (!this.db) await this.init()

    const stores = [POKEMON_STORE, SPECIES_STORE]
    const cutoffTime = Date.now() - 24 * 60 * 60 * 1000 // 24 hours

    for (const storeName of stores) {
      const transaction = this.db!.transaction([storeName], "readwrite")
      const objectStore = transaction.objectStore(storeName)
      const index = objectStore.index("timestamp")
      const request = index.openCursor(IDBKeyRange.upperBound(cutoffTime))

      request.onsuccess = () => {
        const cursor = request.result
        if (cursor) {
          cursor.delete()
          cursor.continue()
        }
      }
    }
  }
}

export const dbCache = new IndexedDBCache()

// Initialize on first import
if (typeof window !== "undefined") {
  dbCache.init().catch(console.error)
}
