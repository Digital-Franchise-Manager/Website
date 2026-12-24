import type { SectionId } from "./Navigation";

export type NavigationItem = {
  readonly id: SectionId;
  readonly label: string;
  readonly icon: string;
  readonly description: string;
};
export type FranchiseNavigationItem = {
  readonly id: "overview" | "stadium";
  readonly label: string;
  readonly description: string;
};
