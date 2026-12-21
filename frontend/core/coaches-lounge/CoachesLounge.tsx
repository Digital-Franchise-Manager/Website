import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../identity/AuthProvider";
import { loadCoachesMessages, updateMessage } from "./coaches-lounge.service";
import type { CoachesMessage, InboxScope, InboxView, MessageActionStatus } from "./coaches-lounge.types";
import "./coaches-lounge.css";

function ModeMark({ mode }: { mode: "classic" | "draft" }) {
  return <span className="cl-mode-mark" aria-label={mode === "classic" ? "Classic competition" : "Draft competition"} title={mode === "classic" ? "Classic" : "Draft"}>
    {mode === "classic" ? (
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-4 4.9V16h3v2H8v-2h3v-3.1A5 5 0 0 1 7 8V4Zm-3 1h2v3a3 3 0 0 0 2 2.8A7 7 0 0 1 4 5Zm14 0h2a7 7 0 0 1-4 5.8A3 3 0 0 0 18 8V5Z"/></svg>
    ) : (
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 20 5v6c0 5.2-3.4 9-8 11-4.6-2-8-5.8-8-11V5l8-3Zm0 3.1L7 7v4c0 3.7 2.2 6.5 5 8 2.8-1.5 5-4.3 5-8V7l-5-1.9Z"/></svg>
    )}
  </span>;
}

function MessageIndicator({ message }: { message: CoachesMessage }) {
  if (message.message_type === "live_match") return <span className="cl-live-indicator">LIVE</span>;
  if (message.message_type === "trade_request") return <span className="cl-message-indicator" title="Trade request" aria-label="Trade request"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 12.5 5 10a2.1 2.1 0 0 0-3 3l4.5 4.5a4 4 0 0 0 5.7 0l1.3-1.3m3-4.7 2.5-2.5a2.1 2.1 0 0 1 3 3l-4.5 4.5a4 4 0 0 1-5.7 0L8.5 13.2m-1-4.7 2-2a3.5 3.5 0 0 1 5 0l2 2m-8 0 2 2m4-2-2 2"/></svg></span>;
  if (message.sender_kind === "staff") return <span className="cl-message-indicator" title="Franchise staff" aria-label="Franchise staff"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0H5Zm14-9a3 3 0 1 0-2.5-4.6 6 6 0 0 1 0 5.2c.7.2 1.6.1 2.5-.6Z"/></svg></span>;
  return null;
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function CoachesLounge() {
  const { user, isLoading } = useAuth();
  const [messages, setMessages] = useState<CoachesMessage[]>([]);
  const [view, setView] = useState<InboxView>("inbox");
  const [scope, setScope] = useState<InboxScope>("all");
  const [competitionKey, setCompetitionKey] = useState<string | null>(null);
  const [category, setCategory] = useState<"all" | "coaching_recommendation" | "trade_request" | "league_update" | "live_match">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) { setMessages([]); setLoading(false); return; }
    setLoading(true);
    setError(null);
    try { setMessages(await loadCoachesMessages(user.id)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The inbox could not be loaded."); }
    finally { setLoading(false); }
  }, [user?.id]);

  useEffect(() => { void refresh(); }, [refresh]);

  const activeMessages = useMemo(() => messages.filter((message) => !message.archived_at), [messages]);
  const competitionGroups = useMemo(() => {
    const map = new Map<string, { key: string; name: string; mode: "classic" | "draft"; unread: number }>();
    for (const message of activeMessages) {
      if (message.scope !== "franchise" || message.sport_key !== "drl" || !message.competition_key || !message.competition_name || !message.competition_mode) continue;
      const existing = map.get(message.competition_key) ?? { key: message.competition_key, name: message.competition_name, mode: message.competition_mode, unread: 0 };
      if (!message.read_at) existing.unread += 1;
      map.set(message.competition_key, existing);
    }
    return [...map.values()].sort((a, b) => b.unread - a.unread || a.name.localeCompare(b.name));
  }, [activeMessages]);

  const visibleMessages = useMemo(() => {
    let result = messages;
    if (view === "archived") result = result.filter((message) => Boolean(message.archived_at));
    else if (view === "action-required") result = result.filter((message) => !message.archived_at && message.action_status === "pending");
    else if (view === "history") result = result.filter((message) => message.action_status !== "none" && message.action_status !== "pending");
    else result = result.filter((message) => !message.archived_at);
    if (view === "inbox" && scope !== "all") result = result.filter((message) => message.scope === scope);
    if (competitionKey) result = result.filter((message) => message.competition_key === competitionKey);
    if (category !== "all") result = result.filter((message) => message.message_type === category);
    const term = search.trim().toLowerCase();
    if (term) result = result.filter((message) => [message.subject, message.body, message.sender_name, message.sender_role ?? "", message.competition_name ?? ""].some((value) => value.toLowerCase().includes(term)));
    return result;
  }, [messages, view, scope, competitionKey, category, search]);

  const selected = visibleMessages.find((message) => message.id === selectedId) ?? null;

  async function mutate(message: CoachesMessage, changes: { read_at?: string | null; archived_at?: string | null; action_status?: MessageActionStatus }) {
    if (!user || saving) return;
    setSaving(true); setError(null);
    try {
      await updateMessage(user.id, message.id, changes);
      setMessages((current) => current.map((item) => item.id === message.id ? { ...item, ...changes } : item));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The message could not be updated."); }
    finally { setSaving(false); }
  }

  async function openMessage(message: CoachesMessage) {
    setSelectedId(message.id);
    if (!message.read_at) await mutate(message, { read_at: new Date().toISOString() });
  }

  if (isLoading || loading) return <section className="page-content"><div className="cl-state" role="status">Loading Coaches Lounge…</div></section>;
  if (!user) return <section className="page-content"><div className="cl-state"><h2>Sign in to access Coaches Lounge</h2><p>Your personal, franchise and competition messages are private to your account.</p></div></section>;

  return <section className="page-content cl-page">
    <div className="section-heading"><div><p className="eyebrow">FRANCHISE COMMUNICATIONS</p><h2>Coaches Lounge</h2><p className="intro-copy">One inbox for personal, franchise and competition communications.</p></div><button className="secondary-action cl-refresh" type="button" onClick={() => void refresh()}>Refresh</button></div>
    <div className="cl-layout">
      <aside className="cl-sidebar" aria-label="Inbox navigation">
        <div className="cl-sidebar-heading">WORKSPACE</div>
        <button className={view === "inbox" && scope === "all" && !competitionKey ? "cl-nav active" : "cl-nav"} type="button" onClick={() => { setView("inbox"); setScope("all"); setCompetitionKey(null); setSelectedId(null); }}>All <span>{activeMessages.filter((m) => !m.read_at).length || ""}</span></button>
        <button className={view === "inbox" && scope === "personal" ? "cl-nav active" : "cl-nav"} type="button" onClick={() => { setView("inbox"); setScope("personal"); setCompetitionKey(null); setSelectedId(null); }}>Personal</button>
        <button className={view === "inbox" && scope === "franchise" && !competitionKey ? "cl-nav active" : "cl-nav"} type="button" onClick={() => { setView("inbox"); setScope("franchise"); setCompetitionKey(null); setSelectedId(null); }}>Franchise</button>
        <div className="cl-sidebar-heading cl-sidebar-spaced">DRL COMPETITIONS</div>
        {competitionGroups.length ? competitionGroups.map((competition) => <button key={competition.key} type="button" className={competitionKey === competition.key ? "cl-competition active" : "cl-competition"} onClick={() => { setView("inbox"); setScope("franchise"); setCompetitionKey(competition.key); setSelectedId(null); setCategory("all"); }}>
          <span className="cl-competition-name">{competition.name}</span><ModeMark mode={competition.mode}/>{competition.unread ? <span className="cl-unread-count">{competition.unread > 9 ? "9+" : competition.unread}</span> : null}
        </button>) : <p className="cl-empty-small">Competition inboxes appear when messages arrive.</p>}
        <div className="cl-sidebar-heading cl-sidebar-spaced">MESSAGE MANAGEMENT</div>
        <button className={view === "action-required" ? "cl-nav active" : "cl-nav"} type="button" onClick={() => { setView("action-required"); setCompetitionKey(null); setSelectedId(null); }}>Action Required <span>{activeMessages.filter((m) => m.action_status === "pending").length || ""}</span></button>
        <button className={view === "archived" ? "cl-nav active" : "cl-nav"} type="button" onClick={() => { setView("archived"); setCompetitionKey(null); setSelectedId(null); }}>Archived</button>
        <button className={view === "history" ? "cl-nav active" : "cl-nav"} type="button" onClick={() => { setView("history"); setCompetitionKey(null); setSelectedId(null); }}>History</button>
      </aside>
      <div className="cl-content">
        <div className="cl-toolbar">
          <div><p className="eyebrow">{competitionKey ? "COMPETITION INBOX" : view.replace("-", " ").toUpperCase()}</p><h3>{competitionGroups.find((item) => item.key === competitionKey)?.name ?? (view === "action-required" ? "Action Required" : view === "archived" ? "Archived Messages" : view === "history" ? "Message History" : scope === "all" ? "All Messages" : scope === "personal" ? "Personal Messages" : "Franchise Messages")}</h3></div>
          <label className="cl-search"><span className="sr-only">Search messages</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search messages"/></label>
        </div>
        {competitionKey && view === "inbox" ? <div className="cl-category-tabs" aria-label="Competition message categories">
          {([{value:"all",label:"All"},{value:"coaching_recommendation",label:"Coaching Recommendations"},{value:"trade_request",label:"Trade Requests"},{value:"league_update",label:"League Updates"},{value:"live_match",label:"Live Matches"}] as const).map((item) => <button key={item.value} type="button" className={category === item.value ? "active" : ""} onClick={() => setCategory(item.value)}>{item.label}</button>)}
        </div> : null}
        {error ? <div className="cl-error" role="alert">{error}</div> : null}
        <div className="cl-message-list">
          {visibleMessages.length ? visibleMessages.map((message) => <article key={message.id} className={selectedId === message.id ? "cl-message selected" : message.read_at ? "cl-message" : "cl-message unread"}>
            <button type="button" className="cl-message-open" onClick={() => void openMessage(message)}>
              <div className="cl-message-top"><span className="cl-sender">{message.sender_name}{message.sender_role ? <small>{message.sender_role}</small> : null}</span><MessageIndicator message={message}/></div>
              <strong>{message.subject}</strong><p>{message.body}</p>
              <div className="cl-message-meta"><span>{message.competition_name ?? (message.scope === "personal" ? "Personal" : "Franchise")}</span><time dateTime={message.created_at}>{dateLabel(message.created_at)}</time><span className={`cl-priority cl-priority-${message.priority}`}>{message.priority}</span><span className="cl-status">{message.expires_at && new Date(message.expires_at).getTime() < Date.now() && message.action_status === "pending" ? "Expired" : message.action_status !== "none" ? message.action_status.replace("_", " ") : message.read_at ? "Read" : "Unread"}</span></div>
            </button>
            {message.message_type === "trade_request" && message.action_status === "pending" && (!message.expires_at || new Date(message.expires_at).getTime() >= Date.now()) && !message.archived_at ? <div className="cl-message-actions"><button type="button" disabled={saving} onClick={() => void mutate(message, { action_status: "accepted" })}>Accept</button><button type="button" disabled={saving} onClick={() => void mutate(message, { action_status: "declined" })}>Decline</button><button type="button" disabled={saving} onClick={() => void mutate(message, { action_status: "countered" })}>Mark for counter</button></div> : null}
            {view !== "archived" ? <button className="cl-archive" type="button" disabled={saving} onClick={() => void mutate(message, { archived_at: new Date().toISOString() })}>Archive</button> : <button className="cl-archive" type="button" disabled={saving} onClick={() => void mutate(message, { archived_at: null })}>Restore</button>}
          </article>) : <div className="cl-empty"><span className="cl-empty-mark">DFM</span><h3>No messages here yet</h3><p>New communications for this inbox will appear here when they are issued.</p></div>}
        </div>
        {selected ? <div className="cl-selected-note" aria-live="polite">Selected message: {selected.subject}</div> : null}
      </div>
    </div>
  </section>;
}
