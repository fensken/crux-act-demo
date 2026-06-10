import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Noto_Sans } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { StoreProvider } from "@/lib/store/store-context"
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "A showcase client for crux-act (ACT — Actionable Communication Transport): self-describing, actionable messaging for humans, apps, and AI agents."

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "crux-act — ACT demo", template: "%s · crux-act" },
  description: DESCRIPTION,
  applicationName: "crux-act",
  keywords: ["ACT", "crux-act", "actionable", "protocol", "messaging", "AI agents"],
  openGraph: {
    title: "crux-act — ACT demo",
    description: DESCRIPTION,
    siteName: "crux-act",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "crux-act — ACT demo", description: DESCRIPTION },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
}

const geistHeading = Geist({subsets:['latin'],variable:'--font-heading'});

const notoSans = Noto_Sans({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", notoSans.variable, geistHeading.variable)}
    >
      <body>
        <ThemeProvider>
          <StoreProvider>{children}</StoreProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
