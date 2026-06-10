"use client"

import * as React from "react"

import { ComposeDialog } from "@/components/crux/compose-dialog"

interface UiDialogsValue {
  openCompose: () => void
}

const Ctx = React.createContext<UiDialogsValue | null>(null)

/** Holds app-level dialogs (Compose) so any component can open them. */
export function UiDialogsProvider({ children }: { children: React.ReactNode }) {
  const [composeOpen, setComposeOpen] = React.useState(false)
  const value = React.useMemo<UiDialogsValue>(() => ({ openCompose: () => setComposeOpen(true) }), [])
  return (
    <Ctx.Provider value={value}>
      {children}
      <ComposeDialog open={composeOpen} onOpenChange={setComposeOpen} />
    </Ctx.Provider>
  )
}

export function useUiDialogs(): UiDialogsValue {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("useUiDialogs must be used within <UiDialogsProvider>")
  return c
}
