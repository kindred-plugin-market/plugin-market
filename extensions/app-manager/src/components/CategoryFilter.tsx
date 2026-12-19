/**
 * Feature / 功能层: stay within this feature; 只处理当前功能.
 */
import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { AppInfo, InstallListAppInfo } from "@/lib/tauri/types"
import { classifyApp, type AppCategoryKey } from "../app-categories"
import { classifySeries, type AppSeriesKey } from "../app-series"

type FilterMode = "category" | "series"

export type CategorizableItem = AppInfo | InstallListAppInfo

function getAppCategory(item: CategorizableItem): AppCategoryKey {
  if ("_virtual" in item) return (item as InstallListAppInfo).category as AppCategoryKey
  return classifyApp(item as AppInfo)
}

function getAppSeries(item: CategorizableItem): AppSeriesKey {
  if ("_virtual" in item) return (item as InstallListAppInfo).series as AppSeriesKey
  return classifySeries(item as AppInfo)
}

interface CategoryFilterProps {
  apps: CategorizableItem[]
  categorySelected: AppCategoryKey | null
  seriesSelected: AppSeriesKey | null
  onCategoryChange: (category: AppCategoryKey | null) => void
  onSeriesChange: (series: AppSeriesKey | null) => void
}

export function CategoryFilter({
  apps,
  categorySelected,
  seriesSelected,
  onCategoryChange,
  onSeriesChange,
}: CategoryFilterProps) {
  const { t } = useTranslation()
  const [mode, setMode] = useState<FilterMode>("category")

  const items = useMemo(() => {
    const counts = new Map<string, number>()
    for (const app of apps) {
      const key = mode === "category" ? getAppCategory(app) : getAppSeries(app)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return Array.from(counts, ([key, count]) => ({ key, count })).sort(
      (a, b) => b.count - a.count || a.key.localeCompare(b.key),
    )
  }, [apps, mode])

  const switchTo = (newMode: FilterMode) => {
    if (newMode === mode) return
    setMode(newMode)
    if (newMode === "category") {
      onSeriesChange(null)
    } else {
      onCategoryChange(null)
    }
  }

  const isCategory = mode === "category"
  const selected = isCategory ? categorySelected : seriesSelected
  const handleSelect = (key: string) => {
    if (isCategory) {
      onCategoryChange(selected === key ? null : (key as AppCategoryKey))
    } else {
      onSeriesChange(selected === key ? null : (key as AppSeriesKey))
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="mb-1 flex items-center gap-1.5">
        <Button
          variant={mode === "category" ? "default" : "ghost"}
          size="xs"
          onClick={() => switchTo("category")}
        >
          {t("appManager.filterTabCategory")}
        </Button>
        <span className="text-muted-foreground/50 text-xs select-none">|</span>
        <Button
          variant={mode === "series" ? "default" : "ghost"}
          size="xs"
          onClick={() => switchTo("series")}
        >
          {t("appManager.filterTabSeries")}
        </Button>
      </div>
      {items.map((item) => (
        <Badge
          key={item.key}
          variant={selected === item.key ? "default" : "outline"}
          className="cursor-pointer justify-start text-xs select-none"
          onClick={() => handleSelect(item.key)}
        >
          {item.key === "system" || item.key === "other"
            ? t("appManager.category." + item.key)
            : item.key}{" "}
          ({item.count})
        </Badge>
      ))}
    </div>
  )
}
