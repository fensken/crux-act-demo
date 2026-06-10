import * as React from "react"

/**
 * A page section the dedicated sidebar can scroll-link to. `id` is the anchor;
 * `scroll-mt` keeps the heading clear of the sticky page header. The friendly
 * title is the plain-language layer above the (more technical) cards inside.
 */
export function Section({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span aria-hidden className="h-5 w-1 shrink-0 rounded-full bg-gradient-to-b from-rose-500 to-rose-600" />
          <h2 className="text-lg font-semibold tracking-tight text-balance">{title}</h2>
        </div>
        {description ? <p className="text-sm text-pretty text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}
