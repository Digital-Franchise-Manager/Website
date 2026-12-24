import type { ReactNode } from "react";

export type DfmIconName =
  | "manager" | "coach" | "team-kit" | "whistle" | "medical" | "broadcast"
  | "camera" | "guest-services" | "operations" | "maintenance" | "groundskeeper"
  | "event" | "safety" | "security" | "logistics" | "training-cone"
  | "centre-excellence" | "junior-academy" | "entertainment-stage"
  | "public-transport" | "parking" | "shopping-cart" | "grandstand"
  | "rugby-field" | "goalposts" | "lighting" | "scoreboard" | "sound"
  | "leagues-club" | "hotel" | "clubhouse" | "stadium" | "finance"
  | "amenity" | "asset";

const glyphs: Record<DfmIconName, ReactNode> = {
  manager: <><circle cx="16" cy="8" r="4"/><path d="M7 27c.7-5.4 3.8-8 9-8s8.3 2.6 9 8"/><path d="m11 19 5 5 5-5M13 14l3 3 3-3"/></>,
  coach: <><circle cx="11" cy="9" r="4"/><path d="M3 27c.6-5 3.3-7.5 8-7.5 2 0 3.7.5 5 1.5"/><rect x="18" y="16" width="10" height="11" rx="1.5"/><path d="M20.5 19h5M20.5 22h5M20.5 25h3"/></>,
  "team-kit": <><path d="m7 8 5-3h8l5 3 4 5-4 4-3-3v13H10V14l-3 3-4-4z"/><path d="M12 5c0 3 2 5 4 5s4-2 4-5"/></>,
  whistle: <><path d="M4 15h13l5-4 5 3v8l-5 3H9a5 5 0 0 1-5-5z"/><path d="M17 15v10M22 11V6h6v8M8 19h5"/></>,
  medical: <><rect x="5" y="5" width="22" height="22" rx="5"/><path d="M16 10v12M10 16h12"/></>,
  broadcast: <><rect x="4" y="9" width="24" height="16" rx="3"/><path d="m11 9 5-5 5 5M9 29h14M16 25v4"/><circle cx="16" cy="17" r="4"/></>,
  camera: <><path d="M4 11h5l2-3h10l2 3h5v15H4z"/><circle cx="16" cy="18" r="5"/><path d="M24 14h1"/></>,
  "guest-services": <><circle cx="16" cy="16" r="12"/><path d="M16 14v8M16 9h.01"/></>,
  operations: <><rect x="4" y="5" width="24" height="22" rx="3"/><path d="M9 11h14M9 16h14M9 21h14M12 8v6M20 13v6"/></>,
  maintenance: <><path d="M20 5a7 7 0 0 0-8 9L5 21a3 3 0 0 0 4 4l7-7a7 7 0 0 0 9-8l-4 4-5-5z"/></>,
  groundskeeper: <><path d="M8 27 22 7M18 6l8 4M6 22l7 7M4 18l5 5M20 4l8 4"/></>,
  event: <><path d="M4 26h24M7 26V9l9-5 9 5v17M11 26V15h10v11"/><path d="M11 9h10M16 4v5"/></>,
  safety: <><path d="M16 3 27 7v8c0 7-4.5 11.5-11 14C9.5 26.5 5 22 5 15V7z"/><path d="m10 16 4 4 8-9"/></>,
  security: <><path d="M16 3 27 7v8c0 7-4.5 11.5-11 14C9.5 26.5 5 22 5 15V7z"/><path d="M12 15v-2a4 4 0 0 1 8 0v2M11 15h10v7H11z"/></>,
  logistics: <><path d="M3 9h16v14H3zM19 14h5l5 5v4H19z"/><circle cx="9" cy="25" r="2.5"/><circle cx="24" cy="25" r="2.5"/></>,
  "training-cone": <><path d="m16 5 9 22H7zM11 17h10M9 23h14"/></>,
  "centre-excellence": <><path d="M8 25c-3-3-4-7-2-10l4-5 4 5 2-6 4 5 3-3 3 5c1 5-2 9-7 10z"/><path d="M11 19c3-2 6-2 9 0"/></>,
  "junior-academy": <><path d="m3 12 13-7 13 7-13 7zM8 15v7c5 4 11 4 16 0v-7M29 12v9"/></>,
  "entertainment-stage": <><path d="M4 26h24M7 26V8h18v18M4 8h24M10 8l-4 9M22 8l4 9"/><path d="M12 26V17h8v9M16 17v9"/></>,
  "public-transport": <><rect x="5" y="4" width="22" height="23" rx="5"/><path d="M5 17h22M10 9h12M10 13h12M10 27v2M22 27v2"/><circle cx="10" cy="22" r="1"/><circle cx="22" cy="22" r="1"/></>,
  parking: <><circle cx="16" cy="16" r="12"/><path d="M12 24V8h6a5 5 0 0 1 0 10h-6"/></>,
  "shopping-cart": <><path d="M3 5h3l3 15h15l4-11H8M11 25h.01M23 25h.01"/></>,
  grandstand: <><path d="M4 8h24M6 8v5h5V8M13 8v5h5V8M20 8v5h5V8M4 16h24M6 16v5h5v-5M13 16v5h5v-5M20 16v5h5v-5M4 25h24"/></>,
  "rugby-field": <><rect x="4" y="5" width="24" height="22" rx="1"/><path d="M8 5v22M24 5v22M16 5v22M13 16h6M16 13v6M2 12h2M2 20h2M28 12h2M28 20h2"/></>,
  goalposts: <><path d="M16 5v22M8 11h16M8 11v5M24 11v5"/></>,
  lighting: <><path d="M10 20h12l-2 5h-8zM12 20a7 7 0 1 1 8 0M16 2v3M4 8l3 2M28 8l-3 2M5 17h3M27 17h-3"/></>,
  scoreboard: <><rect x="3" y="5" width="26" height="20" rx="2"/><path d="M8 11h5v8H8zM19 11h5v8h-5zM15 29h2M16 25v4"/></>,
  sound: <><path d="M5 13h5l8-6v18l-8-6H5zM22 12a6 6 0 0 1 0 8M24 8a11 11 0 0 1 0 16"/></>,
  "leagues-club": <><rect x="5" y="4" width="22" height="24" rx="2"/><rect x="8" y="8" width="16" height="10" rx="1"/><path d="M11 11h2v4h-2zM15 11h2v4h-2zM19 11h2v4h-2zM11 22h10M13 28v-4M19 28v-4"/></>,
  hotel: <><path d="M4 25V9M4 19h24v6M8 19v-5h7a4 4 0 0 1 4 4M4 25h24M24 14h4"/></>,
  clubhouse: <><path d="m3 14 13-10 13 10M6 12v15h20V12M12 27v-9h8v9"/></>,
  stadium: <><path d="M3 12c0-5 6-8 13-8s13 3 13 8v11c0 3-6 5-13 5S3 26 3 23zM3 12c0 3 6 5 13 5s13-2 13-5M8 18v7M13 18v9M19 18v9M24 18v7"/></>,
  finance: <><rect x="3" y="7" width="26" height="19" rx="3"/><path d="M3 12h26M21 19h4M7 7V4h18v3"/></>,
  amenity: <><path d="M5 27V8h22v19M9 8V5h14v3M10 14h12M10 19h12M10 24h6"/></>,
  asset: <><path d="M4 8 16 3l12 5v16l-12 5-12-5zM4 8l12 5 12-5M16 13v16M10 5l12 5"/></>,
};

export default function DfmIcon({ name, size = 24 }: { name: DfmIconName; size?: number }) {
  return (
    <svg className="dfm-icon" width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {glyphs[name]}
    </svg>
  );
}
