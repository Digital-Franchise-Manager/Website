export type FranchiseHqModuleId =
  | "dashboard"
  | "identity"
  | "logo-studio"
  | "governance"
  | "progression"
  | "memberships"
  | "commercial"
  | "treasury"
  | "treasury-approvals"
  | "financial-reporting"
  | "workforce"
  | "assets"
  | "properties"
  | "procurement"
  | "documents"
  | "departments"
  | "construction"
  | "competitions"
  | "administration"
  | "strategy"
  | "stat-centre";

export type FranchiseHqRoute = {
  readonly id: FranchiseHqModuleId;
  readonly label: string;
  readonly description: string;
  readonly path: string;
  readonly pattern?: RegExp;
  readonly status: "implemented-preview" | "specified";
};

export const FRANCHISE_HQ_ROUTES: readonly FranchiseHqRoute[] = [
  { id: "dashboard", label: "Executive Dashboard", description: "Franchise overview and operating position", path: "/hq", status: "implemented-preview" },
  { id: "identity", label: "Identity & Onboarding", description: "Franchise identity and establishment", path: "/hq/identity", status: "specified" },
  { id: "logo-studio", label: "AI Logo Generator", description: "Generate and approve your franchise identity mark", path: "/hq/logo-studio", status: "implemented-preview" },
  { id: "governance", label: "Governance & Compliance", description: "Governance, controls and compliance", path: "/hq/governance", status: "specified" },
  { id: "progression", label: "Rank Progression", description: "Franchise rank and progression", path: "/hq/progression", status: "specified" },
  { id: "memberships", label: "Memberships", description: "Membership administration", path: "/hq/memberships", status: "specified" },
  { id: "commercial", label: "Commercial Operations", description: "Commercial activity and partnerships", path: "/hq/commercial", status: "specified" },
  { id: "treasury", label: "Treasury & Ledger", description: "HQ treasury and ledger", path: "/hq/treasury", status: "specified" },
  { id: "treasury-approvals", label: "Treasury Approvals", description: "Review and approve treasury requests", path: "/hq/treasury/approvals", pattern: /^\/hq\/treasury\/approvals(?:\/[^/]+)?$/, status: "specified" },
  { id: "financial-reporting", label: "Financial Reporting", description: "Franchise financial reporting", path: "/hq/financial-reporting", status: "specified" },
  { id: "workforce", label: "Unified Workforce", description: "People, recruitment and workforce operations", path: "/hq/workforce", status: "implemented-preview" },
  { id: "assets", label: "Asset Management", description: "Franchise asset register", path: "/hq/assets", pattern: /^\/hq\/assets(?:\/[^/]+)?$/, status: "specified" },
  { id: "properties", label: "Properties Portfolio", description: "Property portfolio and records", path: "/hq/properties", pattern: /^\/hq\/properties\/[^/]+$/, status: "specified" },
  { id: "procurement", label: "Procurement", description: "Purchasing and supplier workflows", path: "/hq/procurement", status: "specified" },
  { id: "documents", label: "Document Management", description: "Controlled franchise documents", path: "/hq/documents", status: "specified" },
  { id: "departments", label: "Departments", description: "Department structure and operations", path: "/hq/departments", status: "specified" },
  { id: "construction", label: "Construction & Projects", description: "Interactive 3D precinct, facility construction and project development", path: "/hq/construction", pattern: /^\/hq\/construction(?:\/[^/]+)?$/, status: "implemented-preview" },
  { id: "competitions", label: "Competition Gateway", description: "Read-only competition access", path: "/hq/competitions", status: "specified" },
  { id: "administration", label: "System Administration", description: "Franchise-scoped administration", path: "/hq/administration", status: "specified" },
  { id: "strategy", label: "Executive Strategy", description: "Executive planning and strategy", path: "/hq/strategy", status: "specified" },
  { id: "stat-centre", label: "Stat Centre", description: "Franchise, player, team and match statistics", path: "/hq/stat-centre", status: "implemented-preview" }
] as const;

export function normaliseAppPath(path: string): string {
  const withoutQuery = path.split(/[?#]/, 1)[0] || "/";
  return withoutQuery.replace(/\/+$/, "") || "/";
}

export function resolveFranchiseHqRoute(path: string): FranchiseHqRoute | null {
  const normalised = normaliseAppPath(path);
  return FRANCHISE_HQ_ROUTES.find(route =>
    route.pattern ? route.pattern.test(normalised) : route.path === normalised
  ) ?? null;
}

export function isFranchiseHqPath(path: string): boolean {
  const normalised = normaliseAppPath(path);
  return normalised === "/hq" || normalised.startsWith("/hq/");
}
