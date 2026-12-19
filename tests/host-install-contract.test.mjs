import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { it } from "node:test";

const root = join(import.meta.dirname, "..");
const host = process.env.BENCH_HOST_DIR || join(root, "host");

it("keeps plugin ACL commands and the desktop update request compatible", {
  skip: !existsSync(host) && !process.env.CI && "requires a local host checkout",
}, async () => {
  const acl = await readFile(join(host, "src-tauri/src/extension_host/acl.rs"), "utf8");
  const allowed = acl.split("pub const EXTENSION_ALLOWED_COMMANDS:")[1].split("];")[0];
  for (const id of ["douyin-content-assets", "app-manager"]) {
    const manifest = JSON.parse(await readFile(join(root, "extensions", id, "manifest.json"), "utf8"));
    for (const command of manifest.acl.commands) {
      assert.ok(allowed.includes(JSON.stringify(command)), command);
    }
  }
  const commands = await readFile(join(host, "src/lib/tauri/commands/app-manager.ts"), "utf8");
  assert.match(commands, /appManager\.installAppUpdate,\s*\{\s*request:\s*\{\s*updateId:\s*update\.updateId,\s*inventoryRevision:\s*update\.inventoryRevision/);
});
