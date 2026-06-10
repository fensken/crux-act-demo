# crux-act demo

An interactive showcase for **`crux-act`** — the reference implementation of **ACT
(Actionable Communication Transport, `act/1.0`)**. This repo is *not* the protocol; it's a
client that demonstrates every ACT feature and how to build on it.

**[npm package](https://www.npmjs.com/package/crux-act)** ·
**[GitHub (crux-act)](https://github.com/fensken/crux-act)** ·
**[Protocol README](https://github.com/fensken/crux-act#readme)** ·
**[Issues](https://github.com/fensken/crux-act/issues)**

## What ACT is

**ACT is an open protocol that any communication channel can implement to make it better** —
Gmail, Outlook, Slack, Discord, WhatsApp, your own app or API. Today every channel moves
**prose**: each message lands as free text and the receiver has to read all of it and
reverse-engineer the one thing that matters — *what, if anything, do I need to do, and by when?*

ACT fixes the layer underneath. Every message becomes **self-describing**, declaring four
structured fields up front:

- **intent** — `task` · `request` · `decision` · `update`
- **priority** — `low` · `medium` · `high`
- **status** — `new` · `actionable` · `in_progress` · `waiting` · `done`
- **action** — `{ required, steps[], dueAt }` — the explicit checklist email can't express

**Once the communication layer is standardized, all communication becomes properly
actionable.** When channels speak ACT, messages arrive structured for everyone at once —
**humans** read a ranked board and act, **apps** `POST` a structured envelope, and **AI agents**
register one tool and emit work directly. Bridge a channel you already use onto ACT, or build
something ACT-native — no second-class citizen.

## What this demo shows

A no-database Next.js app where every action runs the real `crux-act` pipeline:

- **Start here** — a one-minute, plain-language tour (inbox vs. ACT board, before/after).
- **Compare** — pick a channel (email, texts, Slack, WhatsApp, Discord) and see, side by side,
  where it falls short and what ACT fixes.
- **My work** — a live triage board (Today / Waiting / Later / Done) built from your messages.
- **Try it** — classify a plain message, hide ACT inside a normal body, and watch the trust
  boundary reject bad input.
- **Channels** — how Gmail, Slack & co. bridge or go native, the capability matrix, and the
  capability-gated dispatch.
- **AI agents** — register `send_act_message`, discover the protocol at runtime, and POST a task.
- **Reference** — the spec, rendered straight from the package.

Open a second browser tab as the other person to send and receive live (cross-tab sync).

## Run it

Uses **bun** (not npm):

```bash
bun install
bun run dev        # start the dev server
bun run build      # production build
bun run start      # serve the production build
bun run lint       # eslint
bun run typecheck  # tsc --noEmit
```

## Tech stack

Next.js 16 + React 19 (App Router), shadcn/ui + Tailwind v4 (rose accent), `motion` for
animation, and **bun** as the package manager. State is plain React + `localStorage` +
`BroadcastChannel`; the only "backend" is an in-memory queue in the ingest route.

> **Local package link:** this repo can consume a local copy of `crux-act` at `../crux-act`
> (`package.json` → `"crux-act": "file:../crux-act"`), or the published package via `^0.1.x`.
> See `CLAUDE.md` for the Windows junction/Turbopack workaround.

## License

MIT
