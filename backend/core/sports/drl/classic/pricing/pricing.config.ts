import type { ClassicPriceConfig } from "./pricing.types.js";

/**
 * Proposed DFM Classic pricing parameters from the Master Blueprint.
 * This is a reconstructed model, not the proprietary NRL Fantasy algorithm.
 */
export const CLASSIC_PRICE_CONFIG: ClassicPriceConfig = Object.freeze({
  configId: "drl-classic-price",
  version: "2026-proposed-1",
  minimumPrice: 230_000,
  priceIncrement: 1_000,
  previousPriceWeight: 0.75,
  weightedAverageWeight: 0.25,
  historyWindow: 5
});
