import type { FixtureConfig } from "./fixtures.types.js";
export function validateFixtureConfig(config: FixtureConfig, teamIds: readonly string[]): void {
  if(!config.configId.trim()||!config.version.trim()||!config.competitionId.trim()||
    !Number.isSafeInteger(config.rounds)||config.rounds<1||teamIds.length<2||
    new Set(teamIds).size!==teamIds.length||teamIds.some(id=>!id.trim())) throw new TypeError("Fixture configuration or team list is invalid.");
}
