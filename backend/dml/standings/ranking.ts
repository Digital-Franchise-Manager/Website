export type RankedItem<T> = Readonly<{ item: T; rank: number }>;

/**
 * Ranking requires an owner-approved comparator. This helper deliberately does not
 * invent a universal tie-break policy for H2H, player awards or coach awards.
 */
export function rankItems<T>(
  items: readonly T[],
  compare: (left: T, right: T) => number,
): RankedItem<T>[] {
  const sorted = [...items].sort(compare);
  let rank = 0;
  let previous: T | undefined;

  return sorted.map((item, index) => {
    if (index === 0 || previous === undefined || compare(previous, item) !== 0) rank = index + 1;
    previous = item;
    return { item, rank };
  });
}
