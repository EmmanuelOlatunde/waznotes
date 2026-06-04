import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";
import NoteCard from "../components/NoteCard";
import type { Note, Stats, Tag } from "../types";

const TAGS: { key: Tag; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pinned", label: "Pinned" },
  { key: "todo", label: "Todo" },
  { key: "idea", label: "Idea" },
  { key: "link", label: "Link" },
  { key: "money", label: "Money" },
  { key: "note", label: "Note" },
];

export default function DashboardPage() {
  const { phone, logout } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [tag, setTag] = useState<Tag>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<number | null>(null);
  const [newNote, setNewNote] = useState("");
  const [saving, setSaving] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchNotes = useCallback(async (q: string, t: Tag) => {
    setLoading(true);
    try {
      const params: { q?: string; tag?: string } = {};
      if (q) params.q = q;
      if (t !== "all") params.tag = t;
      const data = await api.notes.list(params);
      setNotes(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    const s = await api.notes.stats();
    setStats(s);
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchNotes(query, tag), 280);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, tag, fetchNotes]);

  async function handlePin(note: Note) {
    const updated = await api.notes.patch(note.id, { pinned: !note.pinned });
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n));
    fetchStats();
  }

  async function handleDelete(id: number) {
    await api.notes.delete(id);
    setNotes(prev => prev.filter(n => n.id !== id));
    fetchStats();
  }

  async function handleCopy(text: string) {
    await navigator.clipboard.writeText(text);
    const id = notes.find(n => n.text === text)?.id ?? null;
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  }

  async function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSaving(true);
    try {
      const note = await api.notes.create(newNote.trim());
      setNotes(prev => [note, ...prev]);
      setNewNote("");
      fetchStats();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header style={{
        borderBottom: "0.5px solid var(--border)",
        padding: "14px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "var(--bg)",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <span style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--green)", letterSpacing: "0.1em" }}>
          WazNotes
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--text3)" }}>
            {phone}
          </span>
          <button
            onClick={logout}
            style={{
              fontFamily: "var(--mono)", fontSize: 11, color: "var(--text3)",
              background: "none", border: "0.5px solid var(--border)", borderRadius: "var(--radius)",
              padding: "4px 10px", cursor: "pointer", letterSpacing: "0.05em",
            }}
          >
            sign out
          </button>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: 680, width: "100%", margin: "0 auto", padding: "20px 16px" }}>
        {stats && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
            {[
              { label: "total", val: stats.total },
              { label: "today", val: stats.today },
              { label: "pinned", val: stats.pinned },
            ].map(s => (
              <div key={s.label} style={{
                background: "var(--bg2)", border: "0.5px solid var(--border)",
                borderRadius: "var(--radius)", padding: "12px 14px",
              }}>
                <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text3)", marginBottom: 4 }}>
                  {s.label}
                </div>
                <div style={{ fontFamily: "var(--mono)", fontSize: 22, fontWeight: 500, color: "var(--text)" }}>
                  {s.val}
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleQuickAdd} style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              placeholder="Quick-add a note..."
              style={{
                flex: 1, padding: "10px 12px", background: "var(--bg2)",
                border: "0.5px solid var(--border2)", borderRadius: "var(--radius)",
                color: "var(--text)", fontSize: 14, outline: "none", fontFamily: "var(--sans)",
              }}
            />
            <button
              type="submit"
              disabled={saving || !newNote.trim()}
              style={{
                padding: "10px 16px", background: "var(--green-bg)",
                border: "0.5px solid var(--green-dim)", borderRadius: "var(--radius)",
                color: "var(--green)", fontFamily: "var(--mono)", fontSize: 13,
                cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.6 : 1,
                whiteSpace: "nowrap",
              }}
            >
              {saving ? "..." : "+ add"}
            </button>
          </div>
        </form>

        <div style={{ position: "relative", marginBottom: 14 }}>
          <span style={{
            position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
            color: "var(--text3)", pointerEvents: "none",
          }}>
            <SearchIcon />
          </span>
          <input
            ref={searchRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search notes..."
            style={{
              width: "100%", padding: "10px 12px 10px 34px",
              background: "var(--bg2)", border: "0.5px solid var(--border)",
              borderRadius: "var(--radius)", color: "var(--text)", fontSize: 14,
              outline: "none", fontFamily: "var(--sans)",
            }}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              style={{
                position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer", color: "var(--text3)", padding: 2,
              }}
            >
              <XIcon />
            </button>
          )}
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
          {TAGS.map(t => (
            <button
              key={t.key}
              onClick={() => setTag(t.key)}
              style={{
                fontFamily: "var(--mono)", fontSize: 11, padding: "4px 10px",
                borderRadius: 20, border: `0.5px solid ${tag === t.key ? "var(--green-dim)" : "var(--border)"}`,
                background: tag === t.key ? "var(--green-bg)" : "var(--bg2)",
                color: tag === t.key ? "var(--green)" : "var(--text2)",
                cursor: "pointer", letterSpacing: "0.05em", transition: "all 0.12s",
              }}
            >
              {t.label}
              {t.key !== "all" && t.key !== "pinned" && stats?.by_tag[t.key] !== undefined && (
                <span style={{ marginLeft: 4, opacity: 0.6 }}>{stats.by_tag[t.key]}</span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: "40px 0", textAlign: "center", color: "var(--text3)", fontFamily: "var(--mono)", fontSize: 12 }}>
            loading...
          </div>
        ) : notes.length === 0 ? (
          <div style={{ padding: "48px 0", textAlign: "center", color: "var(--text3)" }}>
            <p style={{ fontFamily: "var(--mono)", fontSize: 13, marginBottom: 8 }}>no notes found</p>
            {query && (
              <p style={{ fontSize: 12, color: "var(--text3)" }}>
                Try a different search term
              </p>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {notes.map(note => (
              <NoteCard
                key={note.id}
                note={{ ...note, pinned: note.pinned && copied !== note.id ? note.pinned : note.pinned }}
                onPin={handlePin}
                onDelete={handleDelete}
                onCopy={handleCopy}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
