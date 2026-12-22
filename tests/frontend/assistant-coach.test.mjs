import test from "node:test";
import assert from "node:assert/strict";
import { createRosterSlots } from "../../frontend/core/sports/drl/roster/roster.types.ts";
import { getAssistantCoachAdvice } from "../../frontend/core/sports/drl/roster/assistant-coach.service.ts";

test("Assistant Coach identifies unfilled starting positions from the current roster", () => {
  const advice = getAssistantCoachAdvice(createRosterSlots(true), "classic");
  assert.match(advice[0].message, /starting line-up/i);
  assert.match(advice[0].message, /HOK/);
});

test("Assistant Coach assesses Classic emergency cover separately", () => {
  const entries = createRosterSlots(true).map((entry) => ({ ...entry, playerId: entry.id }));
  const advice = getAssistantCoachAdvice(entries, "classic");
  assert.ok(advice.some((item) => item.message.includes("Classic emergency cover: 4 of 4")));
});

test("Assistant Coach uses Draft interchange emergency selections without adding EMG slots", () => {
  const entries = createRosterSlots(false).map((entry) => ({ ...entry, playerId: entry.id }));
  entries[13].emergencySelected = true;
  const advice = getAssistantCoachAdvice(entries, "draft");
  assert.ok(advice.some((item) => item.message.includes("Draft emergency cover: 1 interchange player")));
  assert.equal(entries.some((entry) => entry.slot === "EMG"), false);
});

test("Assistant Coach does not claim to evaluate player performance", () => {
  const entries = createRosterSlots(false).map((entry) => ({ ...entry, playerId: entry.id }));
  const advice = getAssistantCoachAdvice(entries, "draft");
  assert.ok(advice.some((item) => item.message.includes("Player form, statistics, injuries")));
});
