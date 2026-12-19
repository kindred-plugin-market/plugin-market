import type { AppInfo } from "@/lib/tauri/types"

export type AppCategoryKey = string

export function classifyApp(app: AppInfo): AppCategoryKey {
  return app.isSystemApp ? "system" : app.sourceType?.trim() || "other"
}
