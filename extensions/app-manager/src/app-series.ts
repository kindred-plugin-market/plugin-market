import type { AppInfo } from "@/lib/tauri/types"

export type AppSeriesKey = string

/** Group by identifier namespace without inferring a publisher or update authority. */
export function classifySeries(app: AppInfo): AppSeriesKey {
  const identifier = app.bundleId || app.sourceId || ""
  const parts = identifier.toLowerCase().split(".")
  return parts.length >= 3 ? parts.slice(0,2).join(".") : "other"
}
