# crux-act-demo

A demo / showcase **client** for **`crux-act`** — the reference implementation of **ACT
(Actionable Communication Transport, `act/1.0`)**. This repo is *not* the protocol; it's the
app that demonstrates every ACT feature and how to use it.

## Links

- **npm package:** https://www.npmjs.com/package/crux-act
- **GitHub repo:** https://github.com/fensken/crux-act
- **README / homepage:** https://github.com/fensken/crux-act#readme
- **Issues:** https://github.com/fensken/crux-act/issues
- The full spec ships inside the package as `PROTOCOL.md` (`act/1.0`).

> The package is owned by us. It is pure, framework-agnostic TypeScript with **zero runtime
> dependencies**. The protocol is the product; this app is one client that showcases it. ACT is
> **independent** — it doesn't live inside any channel. Existing channels (Gmail/Slack/…) *bridge*
> onto it; the real unlock is building **new, ACT-native** apps/agents/APIs on top (first-class).

> **Local package link:** this repo uses a **local copy** of crux-act at `../crux-act`
> (`package.json` → `"crux-act": "file:../crux-act"`). On Windows two things bite: `bun install` of
> a `file:` dep fails with `EPERM`, and **Turbopack can't resolve subpaths through a junction**
> (`crux-act/board`, `crux-act/package.json`). So `node_modules/crux-act` is a **plain copy** of the
> built package (its `package.json` + `dist/`). After editing `../crux-act/src`: run `bun run build`
> there, then refresh the copy — remove the link safely with `cmd /c rmdir node_modules\crux-act`
> (NOT `Remove-Item -Recurse`, which would delete the source), then copy `../crux-act/package.json`
> + `dist/` back in. To return to npm: set crux-act to `^0.1.x` and `bun install`.
> Connector catalog (in the package): `api` = **Native app / API** (first-class, fully capable),
> the bridged channels are full, and `webhook` is **one-way** (no reply/nudge — that's what the
> capability gate protects).

## What ACT is (the core)

Email and chat move **prose** — the receiver has to read everything and reverse-engineer
*"what, if anything, must I do, and by when?"* ACT fixes the layer underneath: **every message
is self-describing**, declaring four structured fields:

- **intent** — `task` · `request` · `decision` · `update`
- **priority** — `low` · `medium` · `high`
- **status** — `new` · `actionable` · `in_progress` · `waiting` · `done`
- **action** — `{ required, steps[], dueAt }` (the part email can't express)

The canonical unit is the `ActMessage`; inside a client it's a `WorkObject`. Enum `as const`
arrays in the package are the single source of truth — types and JSON Schema derive from them.

Built for three audiences, no second-class citizen: **humans** read a ranked board and act;
**apps** `POST` an `InboundEnvelope` to `/api/v1/ingest`; **AI agents** register `ACT_TOOL` and
call it.

## Package API surface (what the demo wires up)

Everything is exported from `crux-act`; triage and schema are also at `crux-act/board` and
`crux-act/schema`.

- **Ingest (one entry point):** `ingestEnvelope(env, opts?)` — every channel flows through it.
  - *Bridged:* raw text in, `heuristicClassifier` infers intent/priority. Swap via `opts.classify` (e.g. an LLM).
  - *Native:* source declares `intent`/`priority`/`action`; inference skipped (higher fidelity).
  - *Embedding:* `embedAct` / `extractActBlock` / `stripActBlock` carry ACT inside a normal body as an `<!--act/1.0 {…}-->` comment. Precedence: **explicit fields > embedded block > inference**.
- **Triage board:** `bucketOf`, `itemsForView`, `countsByView`, `applyAndAdvance`, `ingest` → views `today` / `waiting` / `later` / `done`.
- **Protocol / replies:** `toActMessage`, `buildReplyMessage`, `REPLY_INTENTS` (typed replies drive thread status), `ACT_VERSION`.
- **Connectors / outbound:** `CONNECTORS`, `getConnector`, `registerConnector`, `allConnectors`, `dispatch`, `capabilityFor`, `OutboundTransport` (adopter supplies the real channel call).
- **Trust boundary:** `parseEnvelope` (alias `validateEnvelope`) — validate untrusted input at the edge (rejects bad enums, non-`http(s)` URLs, oversized payloads) *before* `ingestEnvelope`.
- **Client SDK:** `sendEnvelope(envelope, opts?)` — POST to an ingest endpoint.
- **Agents / schema:** `ACT_TOOL` (`send_act_message`, Anthropic `input_schema` = OpenAI `parameters`), `ACT_DESCRIPTOR`, `ENVELOPE_SCHEMA`.

## Tech stack

- **Next.js 16** + **React 19** (App Router, `src/app/`).
- **shadcn/ui** (full component set vendored under `src/components/ui/`), Tailwind v4. Theme accent is **rose** (`--primary` ≈ rose); brand gradients use `rose-500`→`rose-600`.
- **motion** (`motion/react`) for animation — shared primitives in `src/components/motion.tsx` (`FadeIn`, `Stagger`/`StaggerItem`, `Reveal`, `PageTransition`, `Lift`, `SPRING`/`EASE`). Keep motion subtle; the sidebar list stays motion-free (its `last:border-b-0` breaks under wrappers).
- **bun** as package manager / script runner.

## Commands

Run with **bun** (not npm):

- `bun run dev` — start the dev server.
- `bun run build` — production build.
- `bun run start` — serve the production build.
- `bun run lint` — eslint.
- `bun run typecheck` — `tsc --noEmit`.
- `bun run format` — prettier.

## How the demo is built (no database)

Plain React state + `localStorage` (shared accounts/boards) + `sessionStorage` (per-tab
identity) + `BroadcastChannel` for live cross-tab sync. The only "backend" is an in-memory
queue inside the ingest route. Every mutation runs through the real package pipeline
(`parseEnvelope` → `ingestEnvelope` → `ingest`/`bucketOf`/`applyAndAdvance` → `buildReplyMessage` →
`dispatch`); the app owns only identity + presentation.

- `src/lib/store/store-context.tsx` — the client store (accounts, per-account boards, sent log; all ACT actions).
- `src/lib/crux/seed.ts` — 2 accounts (Alex Mercer, Jordan Lee) + seeded boards built via `ingestEnvelope`, covering bridged/native/embedded origins and every intent/priority/view. Cross-account sends are mirrored into the sender's **Sent** log (via `toActMessage`) so the Sent view is populated out of the box.
- `src/lib/crux/presentation.tsx` — client-owned icons/colors for the enums (the package ships none); `format.ts`, `transport.ts` (simulated `OutboundTransport`).
- `src/app/page.tsx` — join screen (pick a seeded account or create one). `src/app/(dashboard)/` — `board`, `compare`, `playground`, `connectors`, `agents`, `protocol`, `guide`, behind a guard, in a shadcn **sidebar-09** two-column shell. The icon rail lists the seven destinations (friendly names: Start here / Compare / My work / Try it / Channels / AI agents / Reference) from `src/lib/crux/nav.tsx`; `/compare` is a non-technical pitch page — a channel dropdown drives a side-by-side of each channel's limitations vs. what ACT fixes, plus a scorecard matrix; the **second column is contextual** (`app-sidebar.tsx`): `BoardColumn` (view switcher — Today/Waiting/Later/Done **+ a Sent tab** — counts, searchable list, filters; received work vs. the account's sent `ActMessage` log) for `/board`, else `SectionColumn` — a per-page table-of-contents that scroll-links (with scroll-spy) to in-page anchored `<Section>`s and footers the crux-act fns each section uses. `nav-user.tsx` = account switcher. Non-board pages stack anchored sections (`src/components/crux/section.tsx`) instead of in-page tabs, each opening with a shared `PageIntro` hero (`page-intro.tsx`); code/JSON sits behind `ForBuilders` disclosures (`for-builders.tsx`) so every section reads plain-language-first.
- Compose and Reply are **dialogs**, not pages. The Compose dialog is lifted into `ui-dialogs.tsx` (`UiDialogsProvider` / `useUiDialogs().openCompose`) so the FAB and the Guide both open it. A floating dock (`action-dock.tsx`) has the **Compose** FAB and a **Receive** menu (user-facing label; internally the simulate flow) that fires templated inbound messages from popular channels (`simulate.ts` → `receiveExternal`) and then deep-links to the new message (`/board?view=<bucketOf>&id=<workId>`). The board's `/board?view=sent` shows the sent log via `SentDetail` (`sent-detail.tsx`). User-facing copy across the core loop is deliberately plain-language (no "envelope/classifier/dispatch/native/bridged" in primary labels — those terms live as muted parentheticals or on the builder pages). Reply opens from the detail (`reply-dialog.tsx`). The detail surfaces every `ActMessage` field — links, attachments (referenced, not hosted), recipient, channel/chat, steps, dueAt — plus a **Thread** view (typed replies you've sent, keyed off `buildReplyMessage`'s `${id}-reply`) and "As ACT" / "Original" views.
- `/guide` (sidebar) is an interactive, plain-language + technical walkthrough (receive → act → send → be the other person), with working Try-it buttons. `welcome-dialog.tsx` greets on first board visit (localStorage flag) and links to it. The landing page (`page.tsx`) is a gradient hero with the three-audience framing and an "any channel can adopt ACT" message (Gmail/Outlook/Slack/Discord/WhatsApp logo strip).
- `src/app/api/v1/ingest/route.ts` — `POST` (parse→ingest→enqueue) + `GET` (drain); `src/app/api/v1/schema/route.ts` — `ACT_DESCRIPTOR`; `src/app/api/v1/dispatch/route.ts` — `POST` runs the capability-gated `dispatch` (PROTOCOL.md §6, simulated transport); `src/app/api/v1/classify/route.ts` — **optional** live LLM classifier (**Vercel AI Gateway**, OpenAI-compatible, via `fetch`, no SDK dep) fed through `ingestEnvelope`'s `opts.classify`; model overridable via `AI_GATEWAY_MODEL`; returns `{ available:false }` when `AI_GATEWAY_API_KEY` is unset.
- The **playground** also demonstrates `parseEnvelope`'s `knownConnectors` allowlist (toggle), the size-cap rejection (an "Oversized body" sample), the raw wire block via `encodeActBlock`, and a live `aiClassifier` card; the **protocol** page has an interactive `bucketOf()` widget, all four fields (incl. `action`), a guardrails card (validation limits), and the `KNOWN_CONNECTORS` set; the **connectors** dispatch tester has one-click pass/blocked scenarios and can run in-process or over `/api/v1/dispatch`; the **guide** opens with an inbox-vs-ACT before/after of the same message.

Test the loop two ways: switch accounts from the sidebar menu, or open a second tab as the
other person (messages cross live via BroadcastChannel). Verified with `bun run build`,
`typecheck`, `lint`, and a Playwright smoke (join → board → reply → compose → cross-account).

## Conventions

- **Use `bun`, never `npm`** for installing and running scripts.
- **Ask before adding dependencies** or making notable unrequested changes.
- **Close any dev server you start** after testing so it doesn't conflict with the user's.
- **Next.js here is a new major with breaking changes** — read the relevant guide in
  `node_modules/next/dist/docs/` before writing Next.js code (see `AGENTS.md`). Don't assume
  training-data APIs.
- Keep this file in sync with how the demo actually uses the package.
