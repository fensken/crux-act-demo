"use client"

import * as React from "react"

import { EMPTY_FILTERS, type BoardFilters, type DatePreset } from "@/lib/crux/filters"

type ArrayKey = "types" | "priorities" | "sources"

interface FilterValue {
  filters: BoardFilters
  toggle: (key: ArrayKey, value: string) => void
  setActionOnly: (on: boolean) => void
  setDatePreset: (preset?: DatePreset) => void
  clear: () => void
}

const Ctx = React.createContext<FilterValue | null>(null)

/** Board filters shared between the sidebar list and the board detail. */
export function BoardFilterProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = React.useState<BoardFilters>(EMPTY_FILTERS)

  const toggle = React.useCallback((key: ArrayKey, value: string) => {
    setFilters((f) => {
      const arr = f[key] as string[]
      const next = arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value]
      return { ...f, [key]: next }
    })
  }, [])
  const setActionOnly = React.useCallback((on: boolean) => setFilters((f) => ({ ...f, actionOnly: on })), [])
  const setDatePreset = React.useCallback(
    (preset?: DatePreset) => setFilters((f) => ({ ...f, datePreset: preset })),
    [],
  )
  const clear = React.useCallback(() => setFilters(EMPTY_FILTERS), [])

  const value = React.useMemo<FilterValue>(
    () => ({ filters, toggle, setActionOnly, setDatePreset, clear }),
    [filters, toggle, setActionOnly, setDatePreset, clear],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useBoardFilters(): FilterValue {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("useBoardFilters must be used within <BoardFilterProvider>")
  return c
}
