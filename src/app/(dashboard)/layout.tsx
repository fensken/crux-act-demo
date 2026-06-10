"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { SpinnerIcon } from "@phosphor-icons/react"

import { ActionDock } from "@/components/crux/action-dock"
import { BoardFilterProvider } from "@/components/crux/board-filter-context"
import { UiDialogsProvider } from "@/components/crux/ui-dialogs"
import { WelcomeDialog } from "@/components/crux/welcome-dialog"
import { AppSidebar } from "@/components/app-sidebar"
import { PageTransition } from "@/components/motion"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { useStore } from "@/lib/store/store-context"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { hydrated, currentAccount } = useStore()
  const router = useRouter()

  React.useEffect(() => {
    if (hydrated && !currentAccount) router.replace("/")
  }, [hydrated, currentAccount, router])

  // Wait for per-tab session to load before deciding (avoids a redirect flash).
  if (!hydrated || !currentAccount) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <SpinnerIcon className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <SidebarProvider style={{ "--sidebar-width": "350px" } as React.CSSProperties}>
      <BoardFilterProvider>
      <UiDialogsProvider>
        <React.Suspense fallback={null}>
          <AppSidebar />
        </React.Suspense>
        <SidebarInset>
          <PageTransition>{children}</PageTransition>
        </SidebarInset>
        <ActionDock />
        <WelcomeDialog />
      </UiDialogsProvider>
      </BoardFilterProvider>
    </SidebarProvider>
  )
}
