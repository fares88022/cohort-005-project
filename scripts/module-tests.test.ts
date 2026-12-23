import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Every deep module under app/modules/ is tested through its entry points
// (see app/modules/README.md), so every module ships a tests/ folder with at
// least one test file in it.

const MODULES = "app/modules";

const modules = readdirSync(MODULES, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const testFiles = (module: string): string[] => {
  const dir = join(MODULES, module, "tests");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" }).filter(
    (file) => /\.test\.tsx?$/.test(file)
  );
};

describe("app/modules", () => {
  it.each(modules)("%s has a test in its tests/ folder", (module) => {
    expect(testFiles(module)).not.toEqual([]);
  });
});
