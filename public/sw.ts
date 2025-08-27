const CACHE_NAME = "pokedex-v1"
const STATIC_CACHE_NAME = "pokedex-static-v1"
const API_CACHE_NAME = "pokedex-api-v1"

// Static assets to cache
const STATIC_ASSETS = ["/", "/manifest.json", "/icons/icon-192x192.png", "/icons/icon-512x512.png"]

// API endpoints to cache
const API_ENDPOINTS = [
  "https://pokeapi.co/api/v2/pokemon",
  "https://pokeapi.co/api/v2/pokemon-species",
  "https://pokeapi.co/api/v2/type",
]

self.addEventListener("install", (event: ExtendableEvent) => {
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE_NAME).then((cache) => {
        return cache.addAll(STATIC_ASSETS)
      }),
      caches.open(API_CACHE_NAME),
    ]),
  )
  self.skipWaiting()
})

self.addEventListener("activate", (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE_NAME && cacheName !== API_CACHE_NAME && cacheName !== CACHE_NAME) {
            return caches.delete(cacheName)
          }
        }),
      )
    }),
  )
  self.clients.claim()
})

self.addEventListener("fetch", (event: FetchEvent) => {
  const { request } = event
  const url = new URL(request.url)

  // Handle API requests with stale-while-revalidate
  if (url.origin === "https://pokeapi.co") {
    event.respondWith(
      caches.open(API_CACHE_NAME).then(async (cache) => {
        const cachedResponse = await cache.match(request)

        const fetchPromise = fetch(request).then((response) => {
          if (response.ok) {
            cache.put(request, response.clone())
          }
          return response
        })

        // Return cached version immediately if available, then update in background
        return cachedResponse || fetchPromise
      }),
    )
    return
  }

  // Handle static assets with cache-first strategy
  if (
    request.destination === "document" ||
    request.destination === "script" ||
    request.destination === "style" ||
    request.destination === "image"
  ) {
    event.respondWith(
      caches.match(request).then((response) => {
        return (
          response ||
          fetch(request).then((fetchResponse) => {
            return caches.open(STATIC_CACHE_NAME).then((cache) => {
              cache.put(request, fetchResponse.clone())
              return fetchResponse
            })
          })
        )
      }),
    )
  }
})

// Handle background sync for offline actions
self.addEventListener("sync", (event: any) => {
  if (event.tag === "background-sync") {
    event.waitUntil(
      // Handle any background sync tasks here
      Promise.resolve(),
    )
  }
})

// Handle push notifications (for future features)
self.addEventListener("push", (event: any) => {
  if (event.data) {
    const data = event.data.json()
    event.waitUntil(
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: "/icons/icon-192x192.png",
        badge: "/icons/icon-72x72.png",
        tag: "pokedex-notification",
      }),
    )
  }
})
