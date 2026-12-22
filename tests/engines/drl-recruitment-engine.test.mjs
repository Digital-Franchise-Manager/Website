import test from "node:test";
import assert from "node:assert/strict";
import { canPerformRecruitmentAction, canUpgradeRecruitmentRole, createRecruitmentProspect, roleForRank, transitionRecruitmentProspect, upgradeRecruitmentRole } from "../../backend/dist/core/sports/drl/shared/recruitment/recruitment.engine.js";
test("recruitment role is available from Rank 1 and progresses at Ranks 3 and 5", () => {
  assert.equal(roleForRank(1), "SCOUT"); assert.equal(roleForRank(2), "SCOUT");
  assert.equal(roleForRank(3), "MANAGER"); assert.equal(roleForRank(4), "MANAGER"); assert.equal(roleForRank(5), "OFFICER");
  assert.equal(roleForRank(0), null);
});
test("Scout can upgrade to Manager at Rank 3 only", () => {
  assert.equal(canUpgradeRecruitmentRole({ franchiseRank: 2, role: "SCOUT" }), false);
  assert.throws(() => upgradeRecruitmentRole({ franchiseRank: 2, role: "SCOUT" }), /Rank 3/);
  assert.equal(upgradeRecruitmentRole({ franchiseRank: 3, role: "SCOUT" }).role, "MANAGER");
});
test("Manager can upgrade to Officer at Rank 5 only", () => {
  assert.equal(canUpgradeRecruitmentRole({ franchiseRank: 4, role: "MANAGER" }), false);
  assert.throws(() => upgradeRecruitmentRole({ franchiseRank: 4, role: "MANAGER" }), /Rank 5/);
  assert.equal(upgradeRecruitmentRole({ franchiseRank: 5, role: "MANAGER" }).role, "OFFICER");
  assert.equal(canUpgradeRecruitmentRole({ franchiseRank: 5, role: "OFFICER" }), false);
});
test("permissions separate identifying, shortlisting and referring", () => {
  assert.equal(canPerformRecruitmentAction("SCOUT", "IDENTIFY"), true);
  assert.equal(canPerformRecruitmentAction("SCOUT", "SHORTLIST"), false);
  assert.equal(canPerformRecruitmentAction("MANAGER", "SHORTLIST"), true);
  assert.equal(canPerformRecruitmentAction("MANAGER", "REFER"), false);
  assert.equal(canPerformRecruitmentAction("OFFICER", "REFER"), true);
});
test("prospect workflow preserves competition mode and enforces permissions", () => {
  const prospect = createRecruitmentProspect({ id: "p-1", playerId: "player-1", playerName: "Example Player", mode: "DRAFT", notes: "Review availability", createdAt: "2026-12-21T00:00:00.000Z" });
  assert.equal(prospect.mode, "DRAFT");
  assert.throws(() => transitionRecruitmentProspect(prospect, "SHORTLISTED", "SCOUT"), /Manager or Officer/);
  const shortlisted = transitionRecruitmentProspect(prospect, "SHORTLISTED", "MANAGER");
  const referred = transitionRecruitmentProspect(shortlisted, "REFERRED", "OFFICER");
  assert.equal(referred.mode, "DRAFT"); assert.equal(referred.status, "REFERRED");
  assert.throws(() => transitionRecruitmentProspect(referred, "SHORTLISTED", "OFFICER"), /Invalid/);
});
test("prospect input is bounded and required identifiers cannot be blank", () => {
  assert.throws(() => createRecruitmentProspect({ id: "p-2", playerId: " ", playerName: "Name", mode: "CLASSIC", notes: "", createdAt: "2026-12-21T00:00:00.000Z" }), /identifier/);
});
