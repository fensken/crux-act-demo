import { format, parseISO } from "date-fns"

/** "Alex Mercer" → "AM". Used for avatar fallbacks. */
export function initialsOf(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean)
  const initials = parts.map((p) => p[0]!.toUpperCase()).slice(0, 2).join("")
  return initials || "?"
}

/**
 * Absolute, deterministic timestamp (no dependence on `now`), so server and
 * client render identically — no hydration mismatch.
 */
export function formatTimestamp(iso: string): string {
  try {
    return format(parseISO(iso), "MMM d, h:mm a")
  } catch {
    return iso
  }
}

export function formatDateTime(iso: string): string {
  try {
    return format(parseISO(iso), "MMM d, yyyy · h:mm a")
  } catch {
    return iso
  }
}

export function formatDue(iso?: string): string | null {
  if (!iso) return null
  try {
    return format(parseISO(iso), "MMM d, h:mm a")
  } catch {
    return iso
  }
}
