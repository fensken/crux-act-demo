import type { Priority, WorkObject, WorkType } from "crux-act"

/** Relative recency buckets — far friendlier than a date picker for a board. */
export type DatePreset = "today" | "7d" | "30d"

/** Board list filters (a client/UI concern — the protocol stays pure). */
export interface BoardFilters {
  types: WorkType[]
  priorities: Priority[]
  sources: string[]
  actionOnly: boolean
  /** Recency filter relative to now (undefined = any time). */
  datePreset?: DatePreset
}

export const EMPTY_FILTERS: BoardFilters = {
  types: [],
  priorities: [],
  sources: [],
  actionOnly: false,
}

const PRESET_DAYS: Record<DatePreset, number> = { today: 0, "7d": 6, "30d": 29 }

export function filterItems(items: WorkObject[], f: BoardFilters): WorkObject[] {
  // Compute the cutoff once. Only touches the clock when a preset is active, so
  // the default render (no date filter) stays deterministic for SSR/hydration.
  let cutoff: number | null = null
  if (f.datePreset) {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    start.setDate(start.getDate() - PRESET_DAYS[f.datePreset])
    cutoff = start.getTime()
  }
  return items.filter((w) => {
    if (f.types.length && !f.types.includes(w.type)) return false
    if (f.priorities.length && !f.priorities.includes(w.priority)) return false
    if (f.sources.length && !f.sources.includes(w.source)) return false
    if (f.actionOnly && !w.actionRequired) return false
    if (cutoff !== null && new Date(w.timestamp).getTime() < cutoff) return false
    return true
  })
}

export function activeFilterCount(f: BoardFilters): number {
  return (
    f.types.length +
    f.priorities.length +
    f.sources.length +
    (f.actionOnly ? 1 : 0) +
    (f.datePreset ? 1 : 0)
  )
}
