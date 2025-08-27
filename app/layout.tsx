import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { InstallPrompt } from "@/components/install-prompt"
import { ThemeProvider } from "@/components/theme-provider"
import { CacheCleanup } from "@/components/cache-cleanup"
import { SettingsProvider } from "@/contexts/settings-context"

export const metadata: Metadata = {
  title: "Pokédex PWA",
  description: "A retro-styled Pokédex Progressive Web App with pixel aesthetics",
  generator: "v0.app",
  manifest: "/manifest.json",
  keywords: ["pokemon", "pokedex", "pwa", "retro", "pixel", "8-bit"],
  authors: [{ name: "Pokédex PWA" }],
  creator: "Pokédex PWA",
  publisher: "Pokédex PWA",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://pokedex-pwa.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Pokédex PWA",
    description: "A retro-styled Pokédex Progressive Web App with pixel aesthetics",
    url: "https://pokedex-pwa.vercel.app",
    siteName: "Pokédex PWA",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pokédex PWA",
    description: "A retro-styled Pokédex Progressive Web App with pixel aesthetics",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "google-site-verification-token",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="theme-color" content="#dc2626" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Pokédex" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#dc2626" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <SettingsProvider>
            {children}
            <InstallPrompt />
            <CacheCleanup />
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
