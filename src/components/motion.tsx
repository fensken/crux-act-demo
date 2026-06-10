"use client"

import * as React from "react"
import { AnimatePresence, motion, type Variants } from "motion/react"
import { usePathname } from "next/navigation"

// Shared motion language — calm, fast, spring-led (Linear/Vercel-ish).
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
export const SPRING = { type: "spring" as const, stiffness: 400, damping: 32, mass: 0.8 }
export const SPRING_SOFT = { type: "spring" as const, stiffness: 260, damping: 28 }

export function FadeIn({
  children,
  className,
  delay = 0,
  y = 10,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
}
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
}

export function Stagger({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className={className}>
      {children}
    </motion.div>
  )
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  )
}

/** Reveal on scroll into view (once). */
export function Reveal({
  children,
  className,
  y = 16,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  y?: number
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: EASE, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Opacity-only route transition (no transform → safe for sticky headers). */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className="flex flex-1 flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

/** A subtle hover/tap lift wrapper for cards and tiles. */
export function Lift({
  children,
  className,
  y = -3,
}: {
  children: React.ReactNode
  className?: string
  y?: number
}) {
  return (
    <motion.div
      whileHover={{ y }}
      whileTap={{ scale: 0.985 }}
      transition={SPRING_SOFT}
      className={className}
    >
      {children}
    </motion.div>
  )
}
