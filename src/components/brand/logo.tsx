import { cn } from "@/lib/utils"

/**
 * The crux-act logomark. A four-point spark with a small companion — energy,
 * signal, the "act" in ACT — on a rose tile. Geometric and symmetric, built to
 * sit alongside marks like Claude's and OpenAI's while staying its own.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-8", className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="url(#crux-logo-grad)" />
      <path d="M14.5 6 Q16 15.4 25.5 17 Q16 18.6 14.5 28 Q13 18.6 3.5 17 Q13 15.4 14.5 6 Z" fill="white" />
      <path d="M24.5 4.5 Q25.3 8 28.5 8.8 Q25.3 9.6 24.5 13 Q23.7 9.6 20.5 8.8 Q23.7 8 24.5 4.5 Z" fill="white" />
      <defs>
        <linearGradient id="crux-logo-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FB7185" />
          <stop offset="1" stopColor="#E11D48" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Logomark + "crux-act" wordmark with a small subtitle. */
export function Wordmark({
  className,
  subtitle = "ACT demo",
}: {
  className?: string
  subtitle?: string
}) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <Logo className="size-8" />
      <span className="grid leading-tight">
        <span className="font-semibold tracking-tight">crux-act</span>
        <span className="text-xs text-muted-foreground">{subtitle}</span>
      </span>
    </span>
  )
}
