import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const contracts=readFileSync(new URL("../../packages/contracts/src/sports/drl/shared/competition-data.ts",import.meta.url),"utf8");
const readModels=readFileSync(new URL("../../backend/core/sports/drl/shared/competition-read-models/competition-read-models.ts",import.meta.url),"utf8");
test("shared DRL contracts carry provenance and explicit publication/freshness state",()=>{assert.match(contracts,/interface DrlDataProvenance/);assert.match(contracts,/publicationStatus: DrlPublicationStatus/);assert.match(contracts,/DrlDataState = "available" \| "empty" \| "stale" \| "unavailable" \| "error"/);});
test("read projections require competition scope and filter every collection",()=>{for(const name of ["projectCompetitionFixtures","projectCompetitionResults","projectCompetitionVenues","projectCompetitionStandings","projectCompetitionMatchups"])assert.ok(readModels.includes("function "+name));assert.match(readModels,/row\.competitionId === competitionId/);assert.doesNotMatch(readModels,/service_role|SUPABASE_SERVICE_ROLE_KEY|https?:\/\//i);});
