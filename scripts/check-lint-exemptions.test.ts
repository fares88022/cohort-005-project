import { describe, expect, it } from "vitest";
import { added } from "./check-lint-exemptions.js";

const config = (
  ...overrides: { files: string[]; rules: Record<string, unknown> }[]
) => ({
  overrides,
});
const off = (rule: string, files: string[]) => ({
  files,
  rules: { [rule]: "off" },
});

describe("added", () => {
  it("reports a file newly exempted from a rule", () => {
    const before = config(off("max-lines", ["a.ts"]));
    const after = config(off("max-lines", ["a.ts", "b.ts"]));
    expect(added(before, after)).toEqual([{ rule: "max-lines", file: "b.ts" }]);
  });

  it("accepts a shrinking list", () => {
    const before = config(off("max-lines", ["a.ts", "b.ts"]));
    const after = config(off("max-lines", ["a.ts"]));
    expect(added(before, after)).toEqual([]);
  });

  it("counts a file already exempt from the same rule elsewhere as not new", () => {
    const before = config(off("max-depth", ["a.ts"]));
    const after = config(
      off("max-depth", ["b.ts"]),
      off("max-depth", ["a.ts"])
    );
    expect(added(before, after)).toEqual([{ rule: "max-depth", file: "b.ts" }]);
  });

  it("treats a file exempt from another rule as new for this one", () => {
    const before = config(off("max-lines", ["a.ts"]));
    const after = config(
      off("max-lines", ["a.ts"]),
      off("max-params", ["a.ts"])
    );
    expect(added(before, after)).toEqual([
      { rule: "max-params", file: "a.ts" },
    ]);
  });

  it("ignores overrides that turn a rule on", () => {
    const before = config();
    const after = config({ files: ["a.ts"], rules: { "no-var": "error" } });
    expect(added(before, after)).toEqual([]);
  });
});
