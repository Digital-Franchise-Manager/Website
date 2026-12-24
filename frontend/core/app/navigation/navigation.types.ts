export type SectionId = "overview" | "franchise" | "stadium" | "drl" | "account";
export type AppSectionId = SectionId | "coaches";
export type NavigationItem = { readonly id: SectionId; readonly label: string; readonly icon: string; readonly description: string; };
export type FranchiseNavigationItem = { readonly id: "overview" | "stadium" | "workforce"; readonly label: string; readonly description: string; };
