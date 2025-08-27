"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { type PokedexSettings, defaultSettings, getSettings, saveSettings } from "@/lib/settings"

interface SettingsContextType {
  settings: PokedexSettings
  updateSettings: (updates: Partial<PokedexSettings>) => void
  resetSettings: () => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PokedexSettings>(defaultSettings)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setSettings(getSettings())
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      saveSettings(settings)
      // Apply theme to document
      document.documentElement.setAttribute("data-theme", settings.theme)
      document.documentElement.setAttribute("data-density", settings.density)
      document.documentElement.setAttribute("data-pixel-density", settings.pixelDensity)
    }
  }, [settings, mounted])

  const updateSettings = (updates: Partial<PokedexSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }))
  }

  const resetSettings = () => {
    setSettings(defaultSettings)
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>{children}</SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider")
  }
  return context
}
