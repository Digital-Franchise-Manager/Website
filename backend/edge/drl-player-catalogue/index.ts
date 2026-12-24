interface Env {
  ASSETS: Fetcher;
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  ALLOWED_ORIGIN?: string;
}

interface PlayerRow {
  player_id: string;
  display_name: string;
  competition_code: string;
  current_squad_id: string | null;
  current_price: number | null;
  provider_status: string | null;
  is_bye: boolean;
  is_locked: boolean;
  photo_url: string | null;
  profile_url: string | null;
}
interface PositionRow { player_id: string; position_code: string; effective_from: string; effective_to: string | null; }
interface StatusRow { player_id: string; status: string; effective_from: string; effective_to: string | null; }
interface SquadRow { squad_id: string; full_name: string; short_name: string; abbreviation: string; }

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store", "x-content-type-options": "nosniff" };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}
function safeOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const expected = env.ALLOWED_ORIGIN?.trim() || new URL(request.url).origin;
  return origin === expected;
}
async function supabaseRequest<T>(env: Env, table: string, query: URLSearchParams): Promise<T> {
  const response = await fetch(`${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${table}?${query.toString()}`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, accept: "application/json" }
  });
  if (!response.ok) throw new Error("Player registry query failed");
  return await response.json() as T;
}
async function verifySession(env: Env, token: string): Promise<boolean> {
  const response = await fetch(`${env.SUPABASE_URL.replace(/\/+$/, "")}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, authorization: `Bearer ${token}`, accept: "application/json" }
  });
  if (!response.ok) return false;
  const user = await response.json() as { id?: unknown };
  return typeof user.id === "string" && user.id.length > 0;
}
async function playerCatalogue(env: Env): Promise<Response> {
  const playerQuery = new URLSearchParams({ select: "player_id,display_name,competition_code,current_squad_id,current_price,provider_status,is_bye,is_locked,photo_url,profile_url", order: "display_name.asc", limit: "700" });
  const positionQuery = new URLSearchParams({ select: "player_id,position_code,effective_from,effective_to", effective_to: "is.null", order: "effective_from.desc", limit: "1200" });
  const statusQuery = new URLSearchParams({ select: "player_id,status,effective_from,effective_to", effective_to: "is.null", order: "effective_from.desc", limit: "1200" });
  const squadQuery = new URLSearchParams({ select: "squad_id,full_name,short_name,abbreviation", order: "full_name.asc", limit: "100" });
  const [players, positions, statuses, squads] = await Promise.all([
    supabaseRequest<PlayerRow[]>(env, "drl_players", playerQuery),
    supabaseRequest<PositionRow[]>(env, "drl_player_positions", positionQuery),
    supabaseRequest<StatusRow[]>(env, "drl_player_status_history", statusQuery),
    supabaseRequest<SquadRow[]>(env, "drl_squads", squadQuery)
  ]);
  const positionByPlayer = new Map<string, string[]>();
  for (const row of positions) {
    const list = positionByPlayer.get(row.player_id) ?? [];
    if (!list.includes(row.position_code)) list.push(row.position_code);
    positionByPlayer.set(row.player_id, list);
  }
  const statusByPlayer = new Map<string, string>();
  for (const row of statuses) if (!statusByPlayer.has(row.player_id)) statusByPlayer.set(row.player_id, row.status);
  const squadById = new Map(squads.map(squad => [squad.squad_id, squad]));
  const data = players.map(player => {
    const squad = player.current_squad_id ? squadById.get(player.current_squad_id) : undefined;
    return {
      id: player.player_id,
      name: player.display_name,
      competition: player.competition_code,
      squadId: player.current_squad_id,
      squadName: squad?.full_name ?? null,
      squadShortName: squad?.short_name ?? null,
      squadAbbreviation: squad?.abbreviation ?? null,
      positions: positionByPlayer.get(player.player_id) ?? [],
      status: statusByPlayer.get(player.player_id) ?? player.provider_status ?? "unknown",
      price: player.current_price,
      isBye: player.is_bye,
      isLocked: player.is_locked,
      photoUrl: player.photo_url,
      profileUrl: player.profile_url
    };
  });
  return json({ players: data, count: data.length, source: "JARVIS", retrievedAt: new Date().toISOString() });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/resources/players") {
      if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
      if (!safeOrigin(request, env)) return json({ error: "Forbidden" }, 403);
      const authorization = request.headers.get("authorization") ?? "";
      const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
      if (!token || token.length > 8192) return json({ error: "Authentication required" }, 401);
      try {
        if (!await verifySession(env, token)) return json({ error: "Authentication required" }, 401);
        return await playerCatalogue(env);
      } catch {
        return json({ error: "Player catalogue is temporarily unavailable" }, 503);
      }
    }
    return env.ASSETS.fetch(request);
  }
} 
