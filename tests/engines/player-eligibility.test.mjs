import test from "node:test";
import assert from "node:assert/strict";
import { resolvePlayerEligibility } from "../../backend/dist/sports/drl/shared/eligibility/eligibility.engine.js";
const rows=[{playerId:"p",positionCode:"WFB",status:"ACTIVE",clubCode:"ABC",effectiveFrom:"2026-01-01T00:00:00Z",sourceCode:"fixture",sourceRevision:"1"}];
test("resolves active eligibility",()=>assert.deepEqual(resolvePlayerEligibility("p","2026-02-01T00:00:00Z",rows),{playerId:"p",asOf:"2026-02-01T00:00:00Z",status:"eligible",positions:["WFB"],clubCode:"ABC"}));
test("unknown source record fails closed",()=>assert.equal(resolvePlayerEligibility("p","2025-12-31T00:00:00Z",rows).status,"unknown"));
test("overlapping intervals are rejected",()=>assert.throws(()=>resolvePlayerEligibility("p","2026-02-01T00:00:00Z",[...rows,{...rows[0],effectiveFrom:"2026-01-15T00:00:00Z"}])));
