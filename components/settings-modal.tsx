"use client"

import { useState } from "react"
import { Settings, X, Volume2, VolumeX, Monitor, Smartphone, RotateCcw } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useSettings } from "@/contexts/settings-context"
import { playSound } from "@/lib/settings"

const themes = [
  {
    id: "classic-red" as const,
    name: "Classic Red",
    description: "Original Game Boy Pokédex",
    colors: ["#dc2626", "#000000", "#ffffff"],
  },
  {
    id: "neo-silver" as const,
    name: "Neo Silver",
    description: "Modern metallic design",
    colors: ["#64748b", "#1e293b", "#f1f5f9"],
  },
  {
    id: "night-ops" as const,
    name: "Night Ops",
    description: "Dark tactical theme",
    colors: ["#10b981", "#000000", "#1f2937"],
  },
]

export function SettingsModal() {
  const { settings, updateSettings, resetSettings } = useSettings()
  const [isOpen, setIsOpen] = useState(false)

  const handleThemeChange = (theme: typeof settings.theme) => {
    playSound("click")
    updateSettings({ theme })
  }

  const handleDensityChange = (density: typeof settings.density) => {
    playSound("click")
    updateSettings({ density })
  }

  const handleSoundToggle = (soundEnabled: boolean) => {
    updateSettings({ soundEnabled })
    if (soundEnabled) {
      playSound("beep")
    }
  }

  const handlePixelDensityChange = (pixelDensity: typeof settings.pixelDensity) => {
    playSound("click")
    updateSettings({ pixelDensity })
  }

  const handleReset = () => {
    playSound("scan")
    resetSettings()
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="retro-button text-primary-foreground hover:bg-primary-foreground/10"
          onClick={() => playSound("click")}
        >
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background border-2 border-primary">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="pixel-font text-xl text-primary">POKÉDEX SETTINGS</DialogTitle>
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="retro-button h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="space-y-6">
          {/* Theme Selection */}
          <Card className="border-2 border-border">
            <CardHeader>
              <CardTitle className="pixel-font text-primary">THEME SELECTION</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup value={settings.theme} onValueChange={handleThemeChange}>
                {themes.map((theme) => (
                  <div key={theme.id} className="flex items-center space-x-3">
                    <RadioGroupItem value={theme.id} id={theme.id} className="retro-button" />
                    <Label htmlFor={theme.id} className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="pixel-font font-bold">{theme.name}</div>
                          <div className="text-sm text-muted-foreground">{theme.description}</div>
                        </div>
                        <div className="flex gap-1">
                          {theme.colors.map((color, i) => (
                            <div
                              key={i}
                              className="w-4 h-4 rounded border border-border"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Display Settings */}
          <Card className="border-2 border-border">
            <CardHeader>
              <CardTitle className="pixel-font text-primary">DISPLAY SETTINGS</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* List Density */}
              <div>
                <Label className="pixel-font font-bold mb-3 block">LIST DENSITY</Label>
                <RadioGroup value={settings.density} onValueChange={handleDensityChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="compact" id="compact" />
                    <Label htmlFor="compact" className="cursor-pointer">
                      <div className="pixel-font">Compact</div>
                      <div className="text-sm text-muted-foreground">More Pokémon per row</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="detailed" id="detailed" />
                    <Label htmlFor="detailed" className="cursor-pointer">
                      <div className="pixel-font">Detailed</div>
                      <div className="text-sm text-muted-foreground">Larger cards with more info</div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Separator />

              {/* Pixel Density */}
              <div>
                <Label className="pixel-font font-bold mb-3 block">PIXEL DENSITY</Label>
                <RadioGroup value={settings.pixelDensity} onValueChange={handlePixelDensityChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="normal" id="normal" />
                    <Label htmlFor="normal" className="cursor-pointer flex items-center gap-2">
                      <Monitor className="h-4 w-4" />
                      <div>
                        <div className="pixel-font">Normal</div>
                        <div className="text-sm text-muted-foreground">Standard pixel rendering</div>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="high" id="high" />
                    <Label htmlFor="high" className="cursor-pointer flex items-center gap-2">
                      <Smartphone className="h-4 w-4" />
                      <div>
                        <div className="pixel-font">High</div>
                        <div className="text-sm text-muted-foreground">Crisp pixels on high-DPI screens</div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>

          {/* Audio Settings */}
          <Card className="border-2 border-border">
            <CardHeader>
              <CardTitle className="pixel-font text-primary">AUDIO SETTINGS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {settings.soundEnabled ? (
                    <Volume2 className="h-5 w-5 text-primary" />
                  ) : (
                    <VolumeX className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div>
                    <Label className="pixel-font font-bold">8-BIT SOUNDS</Label>
                    <div className="text-sm text-muted-foreground">Button clicks and interactions</div>
                  </div>
                </div>
                <Switch checked={settings.soundEnabled} onCheckedChange={handleSoundToggle} />
              </div>
            </CardContent>
          </Card>

          {/* Reset Settings */}
          <Card className="border-2 border-destructive bg-destructive/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="pixel-font font-bold text-destructive">RESET SETTINGS</div>
                  <div className="text-sm text-muted-foreground">Restore all settings to default values</div>
                </div>
                <Button variant="destructive" onClick={handleReset} className="retro-button pixel-font">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
