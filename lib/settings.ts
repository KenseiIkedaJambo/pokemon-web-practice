// Settings management with localStorage persistence
export interface PokedexSettings {
  theme: "classic-red" | "neo-silver" | "night-ops"
  density: "compact" | "detailed"
  soundEnabled: boolean
  pixelDensity: "normal" | "high"
  language: "en" | "ja"
}

export const defaultSettings: PokedexSettings = {
  theme: "classic-red",
  density: "detailed",
  soundEnabled: true,
  pixelDensity: "normal",
  language: "en",
}

const SETTINGS_KEY = "pokedex-settings"

export function getSettings(): PokedexSettings {
  if (typeof window === "undefined") return defaultSettings

  try {
    const stored = localStorage.getItem(SETTINGS_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return { ...defaultSettings, ...parsed }
    }
  } catch (error) {
    console.error("Failed to load settings:", error)
  }

  return defaultSettings
}

export function saveSettings(settings: PokedexSettings): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch (error) {
    console.error("Failed to save settings:", error)
  }
}

export function playSound(type: "click" | "beep" | "scan" = "click"): void {
  if (typeof window === "undefined") return

  const settings = getSettings()
  if (!settings.soundEnabled) return

  // Create simple 8-bit style sounds using Web Audio API
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    // Different sound frequencies for different actions
    const frequencies = {
      click: 800,
      beep: 1200,
      scan: 600,
    }

    oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime)
    oscillator.type = "square" // 8-bit style square wave

    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.1)
  } catch (error) {
    console.error("Failed to play sound:", error)
  }
}
