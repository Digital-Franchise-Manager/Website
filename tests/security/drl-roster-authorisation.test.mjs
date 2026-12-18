import test from "node:test";
import assert from "node:assert/strict";
import { validateSubmissionBody } from "../../supabase/functions/_shared/drl-roster-validation.ts";
const teamId="11111111-1111-4111-8111-111111111111";
const leagueId="22222222-2222-4222-8222-222222222222";
test("rejects malformed mode, missing idempotency and malformed identifiers",()=>{assert.equal(validateSubmissionBody({mode:"CLASSIC",teamId,roster:{players:[]}}).valid,false);assert.equal(validateSubmissionBody({mode:"OTHER",teamId,idempotencyKey:"request-0001",roster:{players:[]}}).valid,false);assert.equal(validateSubmissionBody({mode:"CLASSIC",teamId:"t",idempotencyKey:"request-0001",roster:{players:[]}}).valid,false)});
test("accepts a bounded Classic submission envelope",()=>assert.equal(validateSubmissionBody({mode:"CLASSIC",teamId,idempotencyKey:"request-0001",roster:{players:[{playerId:"p1",position:"WFB",rosterSlot:"STARTER"}]}}).valid,true));
test("requires league ID and forbids emergency slot in Draft submission",()=>{assert.equal(validateSubmissionBody({mode:"DRAFT",teamId,idempotencyKey:"request-0001",roster:{players:[]}}).valid,false);assert.equal(validateSubmissionBody({mode:"DRAFT",teamId,idempotencyKey:"request-0001",roster:{leagueId,players:[{playerId:"p1",position:"WFB",rosterSlot:"EMG"}]}}).valid,false)});
