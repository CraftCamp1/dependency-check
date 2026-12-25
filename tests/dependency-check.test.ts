import { expect, test } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { checkDependencies } from "../dependency-check"

test("flags non-asterisk internal peerDependency in bun.lock", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dep-check-"))
  try {
    const pkgPath = path.join(dir, "package.json")
    fs.writeFileSync(pkgPath, JSON.stringify({ name: "pkg", dependencies: {} }))
    fs.writeFileSync(
      path.join(dir, "bun.lock"),
      `{\n  "workspaces": {\n    "": {\n      "peerDependencies": {\n        "@tscircuit/core": "^1.0.0",\n      },\n    },\n  },\n}\n`,
    )
    const result = checkDependencies(pkgPath, {
      package_type: "internal_lib",
      peer_deps_should_be_asterisk: true,
    })
    expect(result.success).toBe(false)
    expect(result.errors.some((e) => e.includes("bun.lock"))).toBe(true)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
