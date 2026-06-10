import type { ActMessage, WorkObject } from "crux-act"

/**
 * A demo identity. The ACT package is deliberately identity-free — accounts are
 * a client concern, so they live here, not in `crux-act`.
 */
export interface Account {
  id: string
  name: string
  /** email / @handle used as the ACT party handle. */
  handle: string
  /** Tailwind-ish accent token for the avatar (client presentation only). */
  color: string
}

/**
 * The shared, cross-tab state. `boards` and `sent` are global (every tab sees
 * the same data); the *current* account is per-tab (sessionStorage), so two
 * tabs can be signed in as different people and message each other live.
 */
export interface StoreData {
  accounts: Account[]
  /** accountId → the Work Objects that account has received. */
  boards: Record<string, WorkObject[]>
  /** accountId → the ACT messages that account has sent. */
  sent: Record<string, ActMessage[]>
  /**
   * workId → indices of `action.steps` the receiver has ticked off. Local
   * progress is a client concern (the protocol's `action.steps` only declares
   * the checklist), so it lives here, not in the WorkObject. Optional for
   * back-compat with boards persisted before this field existed.
   */
  progress?: Record<string, number[]>
}

export const party = (a: Account): { name: string; handle: string } => ({
  name: a.name,
  handle: a.handle,
})
