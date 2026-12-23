type OxlintConfig = {
  overrides?: { files?: string[]; rules?: Record<string, unknown> }[];
};

export function exemptions(config: OxlintConfig): Map<string, Set<string>>;
export function added(
  before: OxlintConfig,
  after: OxlintConfig
): { rule: string; file: string }[];
