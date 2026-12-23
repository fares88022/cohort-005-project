// Fails when a commit adds a file to an .oxlintrc.json exemption: an override
// that turns a rule "off" for a list of files. The lists only shrink.
// Compares the staged config with HEAD's.
// Usage: node scripts/check-lint-exemptions.js [.oxlintrc.json]

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";

const CONFIG = ".oxlintrc.json";

// .oxlintrc.json is JSONC: TypeScript's tsconfig parser reads the comments.
const parse = (text) => {
  const { config, error } = ts.parseConfigFileTextToJson(CONFIG, text);
  if (error)
    throw new Error(ts.flattenDiagnosticMessageText(error.messageText, "\n"));
  return config;
};

// rule name -> the files and globs it is off for
export const exemptions = (config) => {
  const byRule = new Map();
  for (const { files = [], rules = {} } of config.overrides ?? []) {
    for (const [rule, setting] of Object.entries(rules)) {
      if (setting !== "off") continue;
      const set = byRule.get(rule) ?? new Set();
      for (const file of files) set.add(file);
      byRule.set(rule, set);
    }
  }
  return byRule;
};

export const added = (before, after) => {
  const old = exemptions(before);
  return [...exemptions(after)].flatMap(([rule, files]) =>
    [...files]
      .filter((file) => !old.get(rule)?.has(file))
      .map((file) => ({ rule, file }))
  );
};

const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });

const isMain = process.argv[1]?.endsWith("check-lint-exemptions.js");

if (isMain) {
  let before;
  try {
    before = parse(git("show", `HEAD:${CONFIG}`));
  } catch {
    process.exit(0); // no committed config yet: nothing to ratchet against
  }
  let staged;
  try {
    staged = git("show", `:${CONFIG}`);
  } catch {
    staged = readFileSync(CONFIG, "utf8");
  }
  const grown = added(before, parse(staged));
  if (grown.length > 0) {
    console.error(`${CONFIG} exempts more files than HEAD does:\n`);
    for (const { rule, file } of grown) console.error(`  ${rule}: ${file}`);
    console.error(`
Exemption lists only shrink. Bring the code within the rule instead: split
the long function, file or parameter list. Code moved out of an exempt file
does not take the exemption with it.`);
    process.exit(1);
  }
}
