// Single source of truth for the version shown in the UI: the actual installed
// crux-act package version. The demo's own package.json version is kept in sync
// with this (see package.json).
import cruxPkg from "crux-act/package.json"

export const CRUX_ACT_VERSION: string = cruxPkg.version
