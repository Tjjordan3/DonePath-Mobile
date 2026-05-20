import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CURRENT_SCHEMA_VERSION } from "./db/schema";

const DESKTOP_SCHEMA = resolve(
  import.meta.dirname,
  "../../../personal-data-spine/src/lib/db/schema.ts",
);

function readSchemaVersion(filePath: string): number {
  const text = readFileSync(filePath, "utf8");
  const match = text.match(
    /export const CURRENT_SCHEMA_VERSION\s*=\s*(\d+)/,
  );
  if (!match) throw new Error(`CURRENT_SCHEMA_VERSION not found in ${filePath}`);
  return Number(match[1]);
}

describe("schema compatibility with DonePath Desktop", () => {
  it("mobile CURRENT_SCHEMA_VERSION is defined", () => {
    expect(CURRENT_SCHEMA_VERSION).toBeGreaterThan(0);
  });

  it("matches desktop schema when sibling repo is present", () => {
    if (!existsSync(DESKTOP_SCHEMA)) {
      console.warn(
        "Skip: ../personal-data-spine not found — run smoke test manually per RELEASING.md",
      );
      return;
    }
    const desktopVersion = readSchemaVersion(DESKTOP_SCHEMA);
    expect(CURRENT_SCHEMA_VERSION).toBe(desktopVersion);
  });
});
