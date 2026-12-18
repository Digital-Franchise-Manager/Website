import test from "node:test";
import assert from "node:assert/strict";
import {
  CLASSIC_PRICE_CONFIG,
  calculateClassicBreakEven,
  calculateClassicPlayerPrice,
  calculateMagicNumber
} from "../../backend/dist/sports/drl/classic/pricing/index.js";

const priceInput = {
  playerId: "player-1",
  previousPrice: 500_000,
  recentScores: [80, 70, 60, 50, 40],
  magicNumber: 10_000,
  appeared: true,
  config: CLASSIC_PRICE_CONFIG
};

test("calculates a five-match weighted average and proposed price", () => {
  const result = calculateClassicPlayerPrice(priceInput);
  assert.equal(result.weightedAverage, 66.66666666666667);
  assert.equal(result.newPrice, 542_000);
  assert.equal(result.status, "calculated");
});

test("does not move price when player did not appear", () => {
  const result = calculateClassicPlayerPrice({ ...priceInput, appeared: false });
  assert.equal(result.newPrice, priceInput.previousPrice);
  assert.equal(result.priceChange, 0);
  assert.equal(result.status, "no_appearance");
});

test("does not invent a price movement with fewer than five scores", () => {
  for (let count = 1; count < 5; count += 1) {
    const result = calculateClassicPlayerPrice({ ...priceInput, recentScores: priceInput.recentScores.slice(0, count) });
    assert.equal(result.status, "insufficient_history");
    assert.equal(result.newPrice, priceInput.previousPrice);
  }
});

test("a played zero-score player remains eligible for calculation", () => {
  const result = calculateClassicPlayerPrice({ ...priceInput, recentScores: [0, 0, 0, 0, 0] });
  assert.equal(result.status, "calculated");
  // The weighted average is zero, but the previous-price blend still contributes 75%.
  assert.equal(result.newPrice, 375_000);
});

test("accepts negative historical fantasy totals and rounds half-up", () => {
  const result = calculateClassicPlayerPrice({
    ...priceInput,
    magicNumber: 10_020,
    recentScores: [100, 100, 100, 100, 100]
  });
  assert.equal(result.newPrice, 626_000);
  const negative = calculateClassicPlayerPrice({ ...priceInput, recentScores: [-10, 0, 0, 0, 0] });
  assert.equal(negative.status, "calculated");
});

test("calculates Magic Number and rejects zero-point populations", () => {
  assert.equal(calculateMagicNumber({
    eligiblePlayerValues: [500_000, 600_000],
    eligibleFantasyPoints: [50, 60]
  }), 10_000);
  assert.equal(calculateMagicNumber({
    eligiblePlayerValues: [500_000],
    eligibleFantasyPoints: [0]
  }), null);
});

test("calculates estimated break-even only with complete inputs", () => {
  assert.equal(calculateClassicBreakEven(500_000, 10_000, [70, 60, 50, 40]), 30);
  assert.equal(calculateClassicBreakEven(500_000, 0, [70, 60, 50, 40]), null);
});
