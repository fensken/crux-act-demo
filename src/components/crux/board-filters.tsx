"use client"

import * as React from "react"
import { CheckIcon, FunnelIcon, ListChecksIcon } from "@phosphor-icons/react"
import { getConnector, INTENTS, PRIORITIES, PRIORITY_LABEL, TYPE_LABEL } from "crux-act"

import { useBoardFilters } from "@/components/crux/board-filter-context"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { connectorPresentation, INTENT_META, PRIORITY_META } from "@/lib/crux/presentation"
import { activeFilterCount, type DatePreset } from "@/lib/crux/filters"
import { useStore } from "@/lib/store/store-context"
import { cn } from "@/lib/utils"

const DATE_PRESETS: { id: DatePreset; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
]

export function BoardFilters() {
  const { filters, toggle, setActionOnly, setDatePreset, clear } = useBoardFilters()
  const { board } = useStore()
  const sources = Array.from(new Set(board.map((w) => w.source)))
  const count = activeFilterCount(filters)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" size="sm" className={cn("h-7 gap-1.5", count > 0 && "border-rose-500/40")} />
        }
      >
        <FunnelIcon weight={count > 0 ? "fill" : "regular"} className={count > 0 ? "text-rose-500" : undefined} />
        Filter
        {count > 0 ? (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
            {count}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 overflow-hidden p-0">
        <div className="flex items-center justify-between border-b px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <FunnelIcon className="size-3.5 text-muted-foreground" /> Filters
          </div>
          {count > 0 ? (
            <Button variant="ghost" size="sm" className="-mr-1.5 h-6 text-xs text-muted-foreground" onClick={clear}>
              Clear all
            </Button>
          ) : null}
        </div>

        <div className="max-h-[68vh] space-y-4 overflow-y-auto p-3">
          <Group label="Type">
            {INTENTS.map((i) => (
              <Chip key={i} active={filters.types.includes(i)} onClick={() => toggle("types", i)} dot={INTENT_META[i].dot}>
                {TYPE_LABEL[i]}
              </Chip>
            ))}
          </Group>

          <Group label="Priority">
            {PRIORITIES.map((p) => (
              <Chip
                key={p}
                active={filters.priorities.includes(p)}
                onClick={() => toggle("priorities", p)}
                dot={PRIORITY_META[p].dot}
              >
                {PRIORITY_LABEL[p]}
              </Chip>
            ))}
          </Group>

          {sources.length > 0 ? (
            <Group label="Channel">
              {sources.map((s) => {
                const cp = connectorPresentation(s)
                return (
                  <Chip
                    key={s}
                    active={filters.sources.includes(s)}
                    onClick={() => toggle("sources", s)}
                    icon={<cp.Icon className={cn("size-3.5", cp.color)} weight="fill" />}
                  >
                    {getConnector(s)?.label ?? s}
                  </Chip>
                )
              })}
            </Group>
          ) : null}

          <Group label="Received">
            <Chip active={!filters.datePreset} onClick={() => setDatePreset(undefined)}>
              Any time
            </Chip>
            {DATE_PRESETS.map((d) => (
              <Chip key={d.id} active={filters.datePreset === d.id} onClick={() => setDatePreset(d.id)}>
                {d.label}
              </Chip>
            ))}
          </Group>

          <label
            className={cn(
              "flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs transition-colors",
              filters.actionOnly ? "border-rose-500/40 bg-rose-500/5" : "bg-muted/40 hover:bg-muted",
            )}
          >
            <span className="flex items-center gap-1.5">
              <ListChecksIcon
                className={cn("size-3.5", filters.actionOnly ? "text-rose-500" : "text-muted-foreground")}
              />
              Action required only
            </span>
            <Switch checked={filters.actionOnly} onCheckedChange={setActionOnly} />
          </label>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function Chip({
  active,
  onClick,
  children,
  dot,
  icon,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  dot?: string
  icon?: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors",
        active
          ? "border-rose-500/50 bg-rose-500/10 font-medium text-foreground"
          : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {icon ?? (dot ? <span className={cn("size-1.5 rounded-full", dot)} /> : null)}
      {children}
      {active ? <CheckIcon className="size-3 text-rose-500" weight="bold" /> : null}
    </button>
  )
}
