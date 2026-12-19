/**
 * Feature / 功能层: stay within this feature; 只处理当前功能.
 */
import type { AppCategoryKey } from "@extension/app-categories"
import type { AppSeriesKey } from "@extension/app-series"
import type { AppInfo } from "@/lib/tauri/types"

export interface RecommendedApp {
  id: string
  name: string
  bundleIdPattern: string
  category: AppCategoryKey
  series: AppSeriesKey
  description: string
  installSource: {
    brew?: string
    winget?: string
    apt?: string
    flatpak?: string
    snap?: string
    url?: string
  }
  nameKey?: string
  platforms?: Array<"macos" | "windows" | "linux">
  iconKey: string
  recommended: boolean
  popularity?: number
}

export interface RecommendedAppInstallStatus extends RecommendedApp {
  installed: boolean
  installedAppId?: string
  installedVersion?: string
  installedPath?: string
  installedCanUninstall?: boolean
}

export const RECOMMENDED_APPS: RecommendedApp[] = []

type InstalledAppFingerprint = Pick<
  AppInfo,
  "appId" | "name" | "bundleId" | "sourceId" | "version" | "installPath"
> & { allowedActions?: AppInfo["allowedActions"] }

function normalizeId(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase()
}

function normalizeName(value: string | undefined): string {
  return normalizeId(value)
    .replace(/\.app$/, "")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "")
}

function splitPatterns(value: string): string[] {
  return value
    .split(",")
    .map((item) => normalizeId(item))
    .filter(Boolean)
}

function findInstalledMatch(
  recommendedApp: RecommendedApp,
  installedApps: InstalledAppFingerprint[],
): { app: InstalledAppFingerprint; exact: boolean } | undefined {
  const bundlePatterns = splitPatterns(recommendedApp.bundleIdPattern)
  const sourcePatterns = [
    recommendedApp.installSource.brew,
    recommendedApp.installSource.winget,
    recommendedApp.installSource.apt,
    recommendedApp.installSource.flatpak,
    recommendedApp.installSource.snap,
  ]
    .map(normalizeId)
    .filter(Boolean)
  const namePatterns = [recommendedApp.name, recommendedApp.id, recommendedApp.iconKey]
    .map(normalizeName)
    .filter(Boolean)

  for (const installedApp of installedApps) {
    const installedBundleId = normalizeId(installedApp.bundleId)
    if (installedBundleId && installedBundleId !== "unknown") {
      const matchedByBundle = bundlePatterns.some((pattern) => installedBundleId === pattern)
      if (matchedByBundle) return { app: installedApp, exact: true }
    }

    const installedSourceId = normalizeId(installedApp.sourceId)
    if (installedSourceId) {
      const matchedBySource = sourcePatterns.some((pattern) => installedSourceId === pattern)
      if (matchedBySource) return { app: installedApp, exact: true }
    }

    const installedName = normalizeName(installedApp.name)
    // Exact normalized display names are safe for the non-destructive
    // "installed" badge. Destructive actions remain gated by allowedActions.
    if (namePatterns.some((pattern) => pattern === installedName)) {
      return { app: installedApp, exact: false }
    }
  }
  return undefined
}

export function getRecommendedInstallList(
  installedApps: InstalledAppFingerprint[],
  platform?: "macos" | "windows" | "linux",
  catalog: readonly RecommendedApp[] = RECOMMENDED_APPS,
): RecommendedAppInstallStatus[] {
  return catalog.filter(
    (app) => !platform || !app.platforms || app.platforms.includes(platform),
  ).map((app) => {
    const match = findInstalledMatch(app, installedApps)
    const installedApp = match?.app
    return {
      ...app,
      installed: Boolean(installedApp),
      installedAppId: match?.exact ? installedApp?.appId : undefined,
      installedVersion: installedApp?.version,
      installedPath: installedApp?.installPath,
      installedCanUninstall: match?.exact
        ? (installedApp?.allowedActions?.uninstall ?? false)
        : false,
    }
  })
}

export function getUninstalledRecommended(
  installedBundleIds: string[],
  installedNames: string[],
  installedSourceIds: string[] = [],
): RecommendedApp[] {
  const installedApps = installedBundleIds.map((bundleId, index) => ({
    appId: "",
    bundleId,
    name: installedNames[index] ?? "",
    sourceId: installedSourceIds[index] ?? "",
    version: "",
    installPath: "",
  }))

  return getRecommendedInstallList(installedApps)
    .filter((app) => !app.installed)
    .map((app) => {
      const { installed, installedAppId, installedVersion, installedPath, ...recommendedApp } = app
      void installed
      void installedAppId
      void installedVersion
      void installedPath
      return recommendedApp
    })
}
