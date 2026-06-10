"use client"

import * as React from "react"
import type { Icon } from "@phosphor-icons/react"

import { FadeIn } from "@/components/motion"

/**
 * Shared hero band for dashboard pages: the plain-language pitch above the
 * interactive sections. Eyebrow + benefit-led title + one-paragraph lede,
 * with an optional row of children (chips, quick actions, a visual).
 */
export function PageIntro({
  icon: IconCmp,
  eyebrow,
  title,
  lede,
  children,
}: {
  icon: Icon
  eyebrow: string
  title: React.ReactNode
  lede: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <FadeIn>
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-rose-500/[0.08] via-transparent to-rose-400/[0.06] p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-rose-500/10 blur-3xl"
        />
        <div className="relative max-w-2xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500">
              <IconCmp className="size-4.5" weight="fill" />
            </span>
            <span className="text-xs font-semibold tracking-wider text-rose-500 uppercase">{eyebrow}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-[1.75rem]">{title}</h1>
          <div className="text-sm text-pretty text-muted-foreground sm:text-[0.95rem] sm:leading-relaxed">
            {lede}
          </div>
          {children ? <div className="pt-1">{children}</div> : null}
        </div>
      </div>
    </FadeIn>
  )
}
