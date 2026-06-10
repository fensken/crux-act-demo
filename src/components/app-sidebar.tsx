"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { countsByView, itemsForView } from "crux-act/board"

import { Logo } from "@/components/brand/logo"
import { IntentBadge, PriorityBadge, StatusBadge } from "@/components/crux/badges"
import { useBoardFilters } from "@/components/crux/board-filter-context"
import { BoardFilters } from "@/components/crux/board-filters"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { filterItems } from "@/lib/crux/filters"
import { formatTimestamp } from "@/lib/crux/format"
import { NAV, navForPath, type NavSection } from "@/lib/crux/nav"
import { SENT_ICON, SENT_VIEW, VIEW_ICON, VIEW_LIST } from "@/lib/crux/presentation"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const current = navForPath(pathname)

  return (
    <Sidebar collapsible="icon" className="overflow-hidden *:data-[sidebar=sidebar]:flex-row" {...props}>
      {/* Icon rail — the six destinations. */}
      <Sidebar collapsible="none" className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                className="justify-center md:h-8 md:p-0"
                tooltip={{ children: "crux-act · act/1.0", hidden: false }}
                render={<Link href="/board?view=today" />}
              >
                <Logo className="size-8 shrink-0" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent className="px-1.5 md:px-0">
              <SidebarMenu>
                {NAV.map((n) => (
                  <SidebarMenuItem key={n.href}>
                    <SidebarMenuButton
                      tooltip={{ children: `${n.title} · ${n.literal}`, hidden: false }}
                      isActive={pathname === n.href}
                      className="px-2.5 md:px-2"
                      render={<Link href={n.href} />}
                    >
                      <n.Icon />
                      <span>{n.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <NavUser />
        </SidebarFooter>
      </Sidebar>

      {/* Contextual second column. `key` remounts the TOC per page so the
          scroll-spy resets cleanly. */}
      {current.kind === "board" ? (
        <BoardColumn />
      ) : (
        <SectionColumn key={current.href} section={current} />
      )}
    </Sidebar>
  )
}

// ── Board column — view switcher + work list ──────────────────────────────────
function BoardColumn() {
  const searchParams = useSearchParams()
  const { board, data, currentAccount } = useStore()
  const counts = countsByView(board)
  const sent = currentAccount ? data.sent[currentAccount.id] ?? [] : []

  const view = searchParams.get("view") ?? "today"
  const isSent = view === "sent"
  const selectedId = searchParams.get("id")
  const activeView = VIEW_LIST.find((v) => v.id === view) ?? VIEW_LIST[0]

  const [search, setSearch] = React.useState("")
  const { filters } = useBoardFilters()
  const q = search.trim().toLowerCase()

  // Received work for the active view.
  const inView = itemsForView(board, activeView.id)
  let items = filterItems(inView, filters)
  if (q) {
    items = items.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.content.toLowerCase().includes(q) ||
        w.from.toLowerCase().includes(q),
    )
  }
  const narrowed = items.length !== inView.length

  // Sent messages, filtered by the same search box.
  const sentItems = q
    ? sent.filter(
        (m) =>
          m.summary.toLowerCase().includes(q) ||
          m.body.toLowerCase().includes(q) ||
          m.recipient.name.toLowerCase().includes(q),
      )
    : sent

  const tabs = [
    ...VIEW_LIST.map((v) => ({
      id: v.id as string,
      title: v.title,
      description: v.description,
      Icon: VIEW_ICON[v.id],
      count: counts[v.id],
    })),
    {
      id: SENT_VIEW.id,
      title: SENT_VIEW.title,
      description: SENT_VIEW.description,
      Icon: SENT_ICON,
      count: sent.length,
    },
  ]

  return (
    <Sidebar collapsible="none" className="hidden flex-1 md:flex">
      <SidebarHeader className="gap-3 border-b p-3">
        {/* View switcher — Today/Waiting/Later/Done + Sent, with live count pills. */}
        <div className="grid grid-cols-5 gap-1 rounded-xl border bg-muted/40 p-1">
          {tabs.map((tab) => {
            const active = tab.id === view
            return (
              <Link
                key={tab.id}
                href={`/board?view=${tab.id}`}
                title={tab.description}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg py-1.5 transition-colors",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
                )}
              >
                <tab.Icon className={cn("size-4", active && "text-rose-500")} weight={active ? "fill" : "regular"} />
                <span className="text-[11px] font-medium">{tab.title}</span>
                <span
                  className={cn(
                    "flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium tabular-nums",
                    active ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : "text-muted-foreground/70",
                  )}
                >
                  {tab.count}
                </span>
              </Link>
            )
          })}
        </div>
        <div className="flex w-full items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-foreground">
              {isSent ? SENT_VIEW.title : activeView.title}
            </span>
            <span className="text-xs tabular-nums text-muted-foreground">
              {isSent ? sent.length : narrowed ? `${items.length} of ${inView.length}` : inView.length}
            </span>
          </div>
          {isSent ? null : <BoardFilters />}
        </div>
        <SidebarInput
          placeholder={isSent ? "Search sent…" : "Search this view…"}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-0">
          <SidebarGroupContent>
            {isSent ? (
              sentItems.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">
                  {sent.length === 0 ? "Nothing sent yet." : "No messages match."}
                </div>
              ) : (
                sentItems.map((m) => (
                  <Link
                    href={`/board?view=sent&id=${m.id}`}
                    key={m.id}
                    className={cn(
                      "flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      selectedId === m.id && "bg-sidebar-accent text-sidebar-accent-foreground",
                    )}
                  >
                    <div className="flex w-full items-center gap-2">
                      <span className="font-medium">To {m.recipient.name}</span>
                      <span className="ml-auto text-xs">{formatTimestamp(m.createdAt)}</span>
                    </div>
                    <span className="line-clamp-1 w-[260px] font-medium whitespace-break-spaces">{m.summary}</span>
                    <span className="line-clamp-2 w-[260px] text-xs whitespace-break-spaces text-muted-foreground">
                      {m.body}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <IntentBadge type={m.intent} />
                      <StatusBadge status={m.status} />
                    </div>
                  </Link>
                ))
              )
            ) : items.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground">
                {board.length === 0 ? "No work yet." : "No messages match."}
              </div>
            ) : (
              items.map((w) => (
                <Link
                  href={`/board?view=${activeView.id}&id=${w.id}`}
                  key={w.id}
                  className={cn(
                    "flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    selectedId === w.id && "bg-sidebar-accent text-sidebar-accent-foreground",
                  )}
                >
                  <div className="flex w-full items-center gap-2">
                    <span className="font-medium">{w.from}</span>
                    <span className="ml-auto text-xs">{formatTimestamp(w.timestamp)}</span>
                  </div>
                  <span className="line-clamp-1 w-[260px] font-medium whitespace-break-spaces">{w.title}</span>
                  <span className="line-clamp-2 w-[260px] text-xs whitespace-break-spaces text-muted-foreground">
                    {w.content}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <IntentBadge type={w.type} />
                    <PriorityBadge priority={w.priority} />
                  </div>
                </Link>
              ))
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

// ── Section column — a per-page table of contents ─────────────────────────────
function SectionColumn({ section }: { section: NavSection }) {
  const ids = section.sections.map((s) => s.id)
  const active = useScrollSpy(ids)
  const activeSection = section.sections.find((s) => s.id === active) ?? section.sections[0]

  return (
    <Sidebar collapsible="none" className="hidden flex-1 md:flex">
      <SidebarHeader className="gap-1 border-b p-4">
        <div className="flex items-center gap-2">
          <section.Icon className="size-4 text-rose-500" weight="fill" />
          <div className="text-base font-medium text-foreground">{section.title}</div>
          <span className="rounded-full border px-1.5 py-0.5 text-[10px] text-muted-foreground">
            {section.literal}
          </span>
        </div>
        <p className="text-xs text-pretty text-muted-foreground">{section.blurb}</p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-0 py-0">
          <SidebarGroupContent>
            {section.sections.map((s) => (
              <Link
                key={s.id}
                href={`${section.href}#${s.id}`}
                className={cn(
                  "flex flex-col gap-0.5 border-b px-4 py-3 last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  active === s.id && "bg-sidebar-accent text-sidebar-accent-foreground",
                )}
              >
                <span className="text-sm font-medium">{s.label}</span>
                <span className="text-xs text-muted-foreground">{s.blurb}</span>
              </Link>
            ))}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {activeSection?.uses.length ? (
        <SidebarFooter className="border-t p-3">
          <div className="space-y-1.5">
            <div className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              crux-act in this section
            </div>
            <div className="flex flex-wrap gap-1">
              {activeSection.uses.map((u) => (
                <code key={u} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                  {u}
                </code>
              ))}
            </div>
          </div>
        </SidebarFooter>
      ) : null}
    </Sidebar>
  )
}

// Highlights the section nearest the top of the viewport as you scroll.
function useScrollSpy(ids: string[]): string | null {
  const key = ids.join("|")
  const [active, setActive] = React.useState<string | null>(ids[0] ?? null)

  React.useEffect(() => {
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    if (!els.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: "-72px 0px -55% 0px", threshold: 0 },
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return active
}
