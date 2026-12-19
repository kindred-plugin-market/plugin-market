import { expect, it } from "vitest"
import { needsManualUpdate } from "../update-source-info"
it("routes unverified downloads to the local app and leaves store actions intact", () => {
  const update = {
    source: "electron" as const,
    downloadUrl: "https://example.org/app.zip",
    sourceMeta: { sha512: "digest" },
  }
  expect(needsManualUpdate(update)).toBe(false)
  expect(needsManualUpdate({ ...update, sourceMeta: null })).toBe(true)
  expect(needsManualUpdate({ ...update, downloadUrl: null })).toBe(true)
  expect(needsManualUpdate({ ...update, source: "macAppStore", downloadUrl: null })).toBe(false)
})
