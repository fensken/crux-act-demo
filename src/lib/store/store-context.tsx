"use client"

// ── The client store ──────────────────────────────────────────────────────────
//
// No database. Shared data (accounts + boards + sent) lives in localStorage and
// syncs across tabs via BroadcastChannel; the *current* account is per-tab
// (sessionStorage), so you can open two windows, sign in as Alex in one and
// Jordan in the other, and watch a message cross between them live.
//
// Every mutation goes through the real `crux-act` pipeline — `parseEnvelope`
// (trust boundary) → `ingestEnvelope` (normalize/classify) → board patches →
// `buildReplyMessage` / `dispatch`. The store owns identity + persistence; the
// protocol owns the message semantics.

import {
  applyAndAdvance,
  buildReplyMessage,
  dispatch,
  ingest,
  ingestEnvelope,
  parseEnvelope,
  registerConnector,
  replyIntentMeta,
  toActMessage,
  type ActAction,
  type ConnectorMeta,
  type LinkRef,
  type OutboundAction,
  type OutboundKind,
  type OutboundResult,
  type Priority,
  type ReplyIntent,
  type ViewId,
  type WorkObject,
  type WorkType,
} from "crux-act"
import * as React from "react"

import { simulatedTransport } from "@/lib/crux/transport"
import { buildSeed } from "@/lib/crux/seed"
import type { SimTemplate } from "@/lib/crux/simulate"
import { party, type Account, type StoreData } from "@/lib/store/types"

const DATA_KEY = "crux-act:data:v1"
const CURRENT_KEY = "crux-act:current:v1"
const CHANNEL = "crux-act"

/** What the compose form / SDK demo produces. Native when `intent` is set. */
export interface ComposeInput {
  connector: string
  subject?: string
  body: string
  intent?: WorkType
  priority?: Priority
  action?: ActAction
  links?: LinkRef[]
}

export interface SendResult {
  ok: boolean
  error?: string
  work?: WorkObject
}

export interface ReplyResult {
  ok: boolean
  /** Outbound delivery result from `dispatch` (capability-gated). */
  dispatch: OutboundResult
  /** Whether the reply landed in another account's board here. */
  deliveredTo?: string
}

interface StoreContextValue {
  hydrated: boolean
  accounts: Account[]
  currentAccount: Account | null
  /** The signed-in account's received board. */
  board: WorkObject[]
  data: StoreData

  joinAs: (accountId: string) => void
  createAccount: (name: string, handle: string) => Account
  logout: () => void

  accountByHandle: (handle: string) => Account | undefined
  boardFor: (accountId: string) => WorkObject[]

  sendInApp: (fromId: string, toId: string, input: ComposeInput) => SendResult
  /** Ingest a simulated message from an external channel onto an account's board. */
  receiveExternal: (toId: string, connector: string, template: SimTemplate) => SendResult
  patchWork: (accountId: string, workId: string, patch: Partial<WorkObject>) => void
  /** Tick / untick an `action.steps` checklist item (persisted, synced across tabs). */
  toggleStep: (workId: string, index: number) => void
  /** Apply a patch and return the next item still in `view` (uses applyAndAdvance). */
  triageAdvance: (accountId: string, view: ViewId, workId: string, patch: Partial<WorkObject>) => string | null
  reply: (fromId: string, work: WorkObject, intent: ReplyIntent, body: string) => Promise<ReplyResult>
  dispatchOutbound: (work: WorkObject, kind: OutboundKind, body?: string, replyLabel?: string) => Promise<OutboundResult>
  drainHttp: (accountId: string) => Promise<number>
  registerConnectorClient: (meta: ConnectorMeta) => void
  reset: () => void
}

const StoreContext = React.createContext<StoreContextValue | null>(null)

const ACCENTS = [
  "bg-rose-500 text-white",
  "bg-sky-500 text-white",
  "bg-amber-500 text-white",
  "bg-fuchsia-500 text-white",
  "bg-cyan-500 text-white",
]

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // Deterministic seed for SSR + first paint; replaced from storage on mount.
  const [data, setData] = React.useState<StoreData>(() => buildSeed())
  const [currentAccountId, setCurrentAccountId] = React.useState<string | null>(null)
  const [hydrated, setHydrated] = React.useState(false)

  const dataRef = React.useRef(data)
  const bcRef = React.useRef<BroadcastChannel | null>(null)

  // Hydrate from storage + wire cross-tab sync.
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DATA_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as StoreData
        dataRef.current = parsed
        // One-time hydration from localStorage (deterministic seed → real data).
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData(parsed)
      } else {
        window.localStorage.setItem(DATA_KEY, JSON.stringify(dataRef.current))
      }
      const cur = window.sessionStorage.getItem(CURRENT_KEY)
      if (cur) setCurrentAccountId(cur)
    } catch {
      // storage unavailable — run in-memory.
    }
    setHydrated(true)

    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel(CHANNEL)
      bc.onmessage = (e: MessageEvent<StoreData>) => {
        dataRef.current = e.data
        setData(e.data)
      }
      bcRef.current = bc
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === DATA_KEY && e.newValue) {
        const parsed = JSON.parse(e.newValue) as StoreData
        dataRef.current = parsed
        setData(parsed)
      }
    }
    window.addEventListener("storage", onStorage)
    return () => {
      bcRef.current?.close()
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  const commit = React.useCallback((updater: (prev: StoreData) => StoreData) => {
    const next = updater(dataRef.current)
    dataRef.current = next
    setData(next)
    try {
      window.localStorage.setItem(DATA_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
    bcRef.current?.postMessage(next)
  }, [])

  const setCurrent = React.useCallback((id: string | null) => {
    setCurrentAccountId(id)
    try {
      if (id) window.sessionStorage.setItem(CURRENT_KEY, id)
      else window.sessionStorage.removeItem(CURRENT_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  // ── Identity ────────────────────────────────────────────────────────────
  const joinAs = React.useCallback((accountId: string) => setCurrent(accountId), [setCurrent])
  const logout = React.useCallback(() => setCurrent(null), [setCurrent])

  const createAccount = React.useCallback(
    (name: string, handle: string): Account => {
      const id = `acct_${Date.now().toString(36)}`
      const account: Account = {
        id,
        name,
        handle,
        color: ACCENTS[dataRef.current.accounts.length % ACCENTS.length],
      }
      commit((prev) => ({
        ...prev,
        accounts: [...prev.accounts, account],
        boards: { ...prev.boards, [id]: [] },
        sent: { ...prev.sent, [id]: [] },
      }))
      setCurrent(id)
      return account
    },
    [commit, setCurrent],
  )

  // ── Lookups ─────────────────────────────────────────────────────────────
  const accountByHandle = React.useCallback(
    (handle: string) => dataRef.current.accounts.find((a) => a.handle === handle),
    [],
  )
  const boardFor = React.useCallback((accountId: string) => data.boards[accountId] ?? [], [data])

  // ── Inbound: send a message from one account to another ───────────────────
  const sendInApp = React.useCallback(
    (fromId: string, toId: string, input: ComposeInput): SendResult => {
      const from = dataRef.current.accounts.find((a) => a.id === fromId)
      const to = dataRef.current.accounts.find((a) => a.id === toId)
      if (!from || !to) return { ok: false, error: "Unknown account" }

      const envelope = {
        connector: input.connector || "api",
        externalId: `inapp_${Date.now().toString(36)}`,
        sender: party(from),
        recipient: party(to),
        subject: input.subject,
        body: input.body,
        receivedAt: new Date().toISOString(),
        intent: input.intent,
        priority: input.priority,
        action: input.action,
        links: input.links,
      }

      // Trust boundary first — even in-app input passes the validator.
      const parsed = parseEnvelope(envelope)
      if (!parsed.ok) return { ok: false, error: parsed.error }

      const work = ingestEnvelope(parsed.env, { owner: party(to) })
      const msg = toActMessage(work, party(from))
      commit((prev) => ({
        ...prev,
        boards: { ...prev.boards, [toId]: ingest(prev.boards[toId] ?? [], work) },
        sent: { ...prev.sent, [fromId]: [msg, ...(prev.sent[fromId] ?? [])] },
      }))
      return { ok: true, work }
    },
    [commit],
  )

  const receiveExternal = React.useCallback(
    (toId: string, connector: string, t: SimTemplate): SendResult => {
      const to = dataRef.current.accounts.find((a) => a.id === toId)
      if (!to) return { ok: false, error: "Unknown account" }

      const envelope = {
        connector,
        externalId: `sim_${Date.now().toString(36)}`,
        sender: t.sender,
        recipient: party(to),
        channel: t.channel,
        subject: t.subject,
        body: t.body,
        links: t.links,
        attachments: t.attachments,
        intent: t.intent,
        priority: t.priority,
        action: t.action,
        receivedAt: new Date().toISOString(),
      }
      const parsed = parseEnvelope(envelope)
      if (!parsed.ok) return { ok: false, error: parsed.error }

      const work = ingestEnvelope(parsed.env, { owner: party(to) })
      commit((prev) => ({
        ...prev,
        boards: { ...prev.boards, [toId]: ingest(prev.boards[toId] ?? [], work) },
      }))
      return { ok: true, work }
    },
    [commit],
  )

  const patchWork = React.useCallback(
    (accountId: string, workId: string, patch: Partial<WorkObject>) => {
      commit((prev) => ({
        ...prev,
        boards: {
          ...prev.boards,
          [accountId]: (prev.boards[accountId] ?? []).map((w) => (w.id === workId ? { ...w, ...patch } : w)),
        },
      }))
    },
    [commit],
  )

  const toggleStep = React.useCallback(
    (workId: string, index: number) => {
      commit((prev) => {
        const current = prev.progress?.[workId] ?? []
        const next = current.includes(index)
          ? current.filter((i) => i !== index)
          : [...current, index].sort((a, b) => a - b)
        return { ...prev, progress: { ...(prev.progress ?? {}), [workId]: next } }
      })
    },
    [commit],
  )

  const triageAdvance = React.useCallback(
    (accountId: string, view: ViewId, workId: string, patch: Partial<WorkObject>): string | null => {
      // Mirror applyAndAdvance over the live board (which we mutate via commit).
      const items = dataRef.current.boards[accountId] ?? []
      const { items: next, selectedId } = applyAndAdvance(items, view, workId, patch)
      commit((prev) => ({ ...prev, boards: { ...prev.boards, [accountId]: next } }))
      return selectedId
    },
    [commit],
  )

  // ── Outbound: deliver an action back to the channel (capability-gated) ─────
  const dispatchOutbound = React.useCallback(
    async (work: WorkObject, kind: OutboundKind, body?: string, replyLabel?: string): Promise<OutboundResult> => {
      const action: OutboundAction = {
        kind,
        workId: work.id,
        connector: work.source,
        to: work.raw?.handle ?? work.from,
        body,
        replyLabel,
      }
      return dispatch(action, simulatedTransport)
    },
    [],
  )

  // ── Typed reply: a reply is itself an ACT message ─────────────────────────
  const reply = React.useCallback(
    async (fromId: string, work: WorkObject, intent: ReplyIntent, body: string): Promise<ReplyResult> => {
      const from = dataRef.current.accounts.find((a) => a.id === fromId)
      if (!from) return { ok: false, dispatch: { ok: false, message: "Unknown account" } }

      const meta = replyIntentMeta(intent)
      const msg = buildReplyMessage(work, intent, body, party(from))

      // Is the original sender one of our accounts? If so, deliver the reply.
      const target = dataRef.current.accounts.find((a) => a.handle === (work.raw?.handle ?? ""))
      let delivered: WorkObject | undefined
      if (target) {
        const replyEnv = {
          connector: work.source,
          externalId: `reply_${Date.now().toString(36)}`,
          sender: party(from),
          recipient: party(target),
          subject: msg.thread ? `Re: ${msg.thread}` : `Re: ${work.title}`,
          body,
          receivedAt: new Date().toISOString(),
          intent: msg.intent,
          priority: msg.priority,
          action: msg.action,
        }
        const parsed = parseEnvelope(replyEnv)
        if (parsed.ok) delivered = ingestEnvelope(parsed.env, { owner: party(target) })
      }

      commit((prev) => ({
        ...prev,
        boards: {
          ...prev.boards,
          // The replier's thread advances to the status the reply implies.
          [fromId]: (prev.boards[fromId] ?? []).map((w) =>
            w.id === work.id ? { ...w, status: meta.sets } : w,
          ),
          // The recipient (if local) receives the reply as new work.
          ...(target && delivered
            ? { [target.id]: ingest(prev.boards[target.id] ?? [], delivered) }
            : {}),
        },
        sent: { ...prev.sent, [fromId]: [msg, ...(prev.sent[fromId] ?? [])] },
      }))

      // Deliver outbound through the (simulated) transport, capability-gated.
      const result = await dispatchOutbound(work, "reply", body, meta.label)
      return { ok: true, dispatch: result, deliveredTo: target?.name }
    },
    [commit, dispatchOutbound],
  )

  const drainHttp = React.useCallback(
    async (accountId: string): Promise<number> => {
      try {
        const res = await fetch("/api/v1/ingest", { method: "GET" })
        if (!res.ok) return 0
        const json = (await res.json()) as { items?: WorkObject[] }
        const items = json.items ?? []
        if (!items.length) return 0
        const existing = new Set((dataRef.current.boards[accountId] ?? []).map((w) => w.id))
        const fresh = items.filter((w) => !existing.has(w.id))
        if (fresh.length) {
          commit((prev) => ({
            ...prev,
            // Prepend each drained item through the package's `ingest` (newest first).
            boards: {
              ...prev.boards,
              [accountId]: fresh.reduceRight((acc, w) => ingest(acc, w), prev.boards[accountId] ?? []),
            },
          }))
        }
        return fresh.length
      } catch {
        return 0
      }
    },
    [commit],
  )

  const registerConnectorClient = React.useCallback((meta: ConnectorMeta) => {
    registerConnector(meta)
    // Touch state so consumers re-render the catalog.
    commit((prev) => ({ ...prev }))
  }, [commit])

  const reset = React.useCallback(() => {
    const seed = buildSeed()
    commit(() => seed)
    setCurrent(null)
  }, [commit, setCurrent])

  const currentAccount = React.useMemo(
    () => data.accounts.find((a) => a.id === currentAccountId) ?? null,
    [data.accounts, currentAccountId],
  )
  const board = React.useMemo(
    () => (currentAccountId ? data.boards[currentAccountId] ?? [] : []),
    [data.boards, currentAccountId],
  )

  const value: StoreContextValue = {
    hydrated,
    accounts: data.accounts,
    currentAccount,
    board,
    data,
    joinAs,
    createAccount,
    logout,
    accountByHandle,
    boardFor,
    sendInApp,
    receiveExternal,
    patchWork,
    toggleStep,
    triageAdvance,
    reply,
    dispatchOutbound,
    drainHttp,
    registerConnectorClient,
    reset,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const ctx = React.useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within <StoreProvider>")
  return ctx
}
