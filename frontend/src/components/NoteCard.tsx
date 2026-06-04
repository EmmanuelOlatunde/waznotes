import type { Note } from "../types";

const TAG_STYLES: Record<string, { bg: string; color: string }> = {
  todo:  { bg: "var(--amber-bg)",  color: "var(--amber)" },
  idea:  { bg: "var(--purple-bg)", color: "var(--purple)" },
  link:  { bg: "var(--blue-bg)",   color: "var(--blue)" },
  money: { bg: "var(--green-bg)",  color: "var(--green)" },
  note:  { bg: "var(--bg3)",       color: "var(--text2)" },
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

interface Props {
  note: Note;
  onPin: (note: Note) => void;
  onDelete: (id: number) => void;
  onCopy: (text: string) => void;
}

export default function NoteCard({ note, onPin, onDelete, onCopy }: Props) {
  const tagStyle = TAG_STYLES[note.tag] ?? TAG_STYLES.note;
  const isLink = note.tag === "link";
  const urlMatch = isLink ? note.text.match(/https?:\/\/\S+/) : null;

  return (
    <div
      className="fade-in"
      style={{
        background: "var(--bg2)",
        border: `0.5px solid ${note.pinned ? "var(--green-dim)" : "var(--border)"}`,
        borderLeft: note.pinned ? "2px solid var(--green)" : undefined,
        borderRadius: "var(--radius-lg)",
        padding: "14px 16px",
        transition: "border-color 0.15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <p style={{
          flex: 1, fontSize: 14, color: "var(--text)", lineHeight: 1.6,
          wordBreak: "break-word", fontFamily: "var(--sans)",
        }}>
          {isLink && urlMatch ? (
            <>
              {note.text.replace(urlMatch[0], "").trim()}{" "}
              <a
                href={urlMatch[0]}
                target="_blank"
                rel="noreferrer"
                style={{ color: "var(--blue)", textDecoration: "none", fontFamily: "var(--mono)", fontSize: 12 }}
              >
                {urlMatch[0].replace(/^https?:\/\//, "").slice(0, 50)}
                {urlMatch[0].length > 55 ? "…" : ""}
              </a>
            </>
          ) : note.text}
        </p>

        <div style={{ display: "flex", gap: 6, flexShrink: 0, marginTop: 2 }}>
          <ActionBtn title="Copy" onClick={() => onCopy(note.text)}>
            <CopyIcon />
          </ActionBtn>
          <ActionBtn title={note.pinned ? "Unpin" : "Pin"} onClick={() => onPin(note)}
            active={note.pinned}>
            <PinIcon />
          </ActionBtn>
          <ActionBtn title="Delete" onClick={() => onDelete(note.id)} danger>
            <TrashIcon />
          </ActionBtn>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
        <span style={{
          fontSize: 11, padding: "2px 8px", borderRadius: 20,
          background: tagStyle.bg, color: tagStyle.color,
          fontFamily: "var(--mono)", letterSpacing: "0.05em",
        }}>
          {note.tag}
        </span>
        <span style={{ fontSize: 12, color: "var(--text3)", fontFamily: "var(--mono)" }}>
          {timeAgo(note.created_at)}
        </span>
      </div>
    </div>
  );
}

function ActionBtn({ children, onClick, title, active, danger }: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{
        background: "none", border: "none", cursor: "pointer", padding: 4,
        color: danger ? "var(--text3)" : active ? "var(--green)" : "var(--text3)",
        borderRadius: 4, lineHeight: 1, transition: "color 0.1s",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.color =
          danger ? "var(--red)" : active ? "var(--text2)" : "var(--text2)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.color =
          danger ? "var(--text3)" : active ? "var(--green)" : "var(--text3)";
      }}
    >
      {children}
    </button>
  );
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 17v5M9 10.76V6l-2-2h10l-2 2v4.76l2 2.74v1H7v-1l2-2.74z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
