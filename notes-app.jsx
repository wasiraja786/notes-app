import React, { useState, useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "notes-app:v1";

function Search({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.2-4.2" />
    </svg>
  );
}

function Plus({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function X({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function Trash2({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function Pencil({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function Check({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function AlertCircle({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function NotebookPen({ size = 16, ...props }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 7V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2" />
      <path d="M7 3v18" />
      <path d="m15 8 3 3" />
      <path d="m14 7 4 4" />
      <path d="m9 15 2 2" />
    </svg>
  );
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveNotes(notes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {}
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `note_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function formatEdited(iso) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  if (sameDay) return `Edited today, ${time}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return `Edited yesterday, ${time}`;
  const days = Math.floor((now - d) / 86400000);
  if (days < 7) return `Edited ${days}d ago`;
  return `Edited ${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

function recencyOpacity(iso) {
  const days = (Date.now() - new Date(iso).getTime()) / 86400000;
  const t = Math.min(days / 14, 1);
  return 1 - t * 0.75;
}

function NoteForm({ initial, onCancel, onSave, autoFocusContent }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [content, setContent] = useState(initial?.content || "");
  const [errors, setErrors] = useState({});
  const contentRef = useRef(null);

  useEffect(() => {
    if (autoFocusContent && contentRef.current) contentRef.current.focus();
  }, [autoFocusContent]);

  function handleSave() {
    const t = title.trim();
    const c = content.trim();
    const nextErrors = {};
    if (!t) nextErrors.title = "Give this note a title.";
    if (!c) nextErrors.content = "A note needs some content.";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSave({ title: t, content: c });
  }

  return (
    <div className="nt-form">
      <div className="nt-field">
        <input className={`nt-title-input ${errors.title ? "nt-invalid" : ""}`} placeholder="Title" value={title} onChange={(e) => { setTitle(e.target.value); if (errors.title) setErrors((er) => ({ ...er, title: null })); }} />
        {errors.title && <div className="nt-error"><AlertCircle size={12} /> {errors.title}</div>}
      </div>
      <div className="nt-field">
        <textarea ref={contentRef} className={`nt-content-input ${errors.content ? "nt-invalid" : ""}`} placeholder="Write your note…" rows={4} value={content} onChange={(e) => { setContent(e.target.value); if (errors.content) setErrors((er) => ({ ...er, content: null })); }} />
        {errors.content && <div className="nt-error"><AlertCircle size={12} /> {errors.content}</div>}
      </div>
      <div className="nt-form-actions">
        <button type="button" className="nt-btn nt-btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="nt-btn nt-btn-primary" onClick={handleSave}><Check size={14} /> Save</button>
      </div>
    </div>
  );
}

export default function NotesApp() {
  const [notes, setNotes] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [query, setQuery] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => { setNotes(loadNotes()); setHydrated(true); }, []);
  useEffect(() => { if (hydrated) saveNotes(notes); }, [notes, hydrated]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    if (!q) return sorted;
    return sorted.filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }, [notes, query]);

  function handleCreate({ title, content }) {
    const now = new Date().toISOString();
    setNotes((prev) => [...prev, { id: makeId(), title, content, createdAt: now, updatedAt: now }]);
    setComposerOpen(false);
  }

  function handleUpdate(id, { title, content }) {
    const now = new Date().toISOString();
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, title, content, updatedAt: now } : n)));
    setEditingId(null);
  }

  function handleDelete(id) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setDeleteTarget(null);
    if (editingId === id) setEditingId(null);
  }

  return (
    <div className="nt-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Public+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        .nt-root { --ink:#1C1A17; --panel:#262019; --panel-2:#211C16; --edge:#38312A; --paper:#EDE6D9; --muted:#9C8F7A; --gold:#D9A441; --red:#C1443B; --moss:#8FA05C; font-family:'Public Sans',ui-sans-serif,system-ui,sans-serif; background:var(--ink); color:var(--paper); min-height:100%; width:100%; padding:28px 16px 48px; box-sizing:border-box; display:flex; justify-content:center; }
        .nt-shell{width:100%;max-width:520px}
        .nt-eyebrow{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
        .nt-header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:18px}
        .nt-title{font-family:'Fraunces',serif;font-weight:600;font-size:28px;margin:0;display:flex;align-items:center;gap:8px}
        .nt-count{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--muted)}
        .nt-search{position:relative;margin-bottom:16px}
        .nt-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--muted)}
        .nt-search input{width:100%;box-sizing:border-box;background:var(--panel);border:1px solid var(--edge);color:var(--paper);border-radius:10px;padding:10px 12px 10px 36px;font-family:'Public Sans',sans-serif;font-size:14px;outline:none}
        .nt-search input::placeholder{color:#6B6154}
        .nt-search input:focus{border-color:var(--gold)}
        .nt-composer-shell{background:var(--panel);border:1px solid var(--edge);border-radius:12px;margin-bottom:22px;overflow:hidden}
        .nt-composer-collapsed{display:flex;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;color:var(--muted);font-size:14px}
        .nt-composer-collapsed:hover{color:var(--paper)}
        .nt-form{padding:14px;display:flex;flex-direction:column;gap:10px}
        .nt-field{display:flex;flex-direction:column;gap:4px}
        .nt-title-input{background:transparent;border:none;border-bottom:1px solid var(--edge);color:var(--paper);font-family:'Fraunces',serif;font-weight:600;font-size:17px;padding:4px 2px 8px;outline:none}
        .nt-title-input::placeholder{color:#6B6154}
        .nt-title-input:focus{border-bottom-color:var(--gold)}
        .nt-content-input{background:transparent;border:1px solid var(--edge);border-radius:8px;color:var(--paper);font-family:'Public Sans',sans-serif;font-size:14px;line-height:1.5;padding:10px;resize:vertical;outline:none}
        .nt-content-input::placeholder{color:#6B6154}
        .nt-content-input:focus{border-color:var(--gold)}
        .nt-invalid{border-color:var(--red)!important}
        .nt-error{display:flex;align-items:center;gap:5px;color:var(--red);font-size:11.5px}
        .nt-form-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:2px}
        .nt-btn{display:inline-flex;align-items:center;gap:6px;border:none;border-radius:8px;padding:8px 14px;font-family:'Public Sans',sans-serif;font-weight:600;font-size:13px;cursor:pointer}
        .nt-btn-primary{background:var(--gold);color:#241B0A}
        .nt-btn-primary:hover{filter:brightness(1.08)}
        .nt-btn-ghost{background:transparent;color:var(--muted)}
        .nt-btn-ghost:hover{color:var(--paper)}
        .nt-btn-danger{background:var(--red);color:#2A1210}
        .nt-btn:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
        .nt-list{display:flex;flex-direction:column;gap:10px}
        .nt-card{position:relative;background:var(--panel);border:1px solid var(--edge);border-radius:10px;padding-left:16px;overflow:hidden}
        .nt-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--tab-color)}
        .nt-card-body{padding:13px 14px 13px 6px;cursor:pointer}
        .nt-card-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
        .nt-card-title{font-family:'Fraunces',serif;font-weight:600;font-size:16px;margin:0 0 4px 0}
        .nt-card-snippet{font-size:13px;color:#C9BFAE;line-height:1.45;margin:0 0 10px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
        .nt-card-footer{display:flex;justify-content:space-between;align-items:center}
        .nt-card-time{font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--muted)}
        .nt-card-actions{display:flex;gap:4px}
        .nt-icon-btn{background:transparent;border:none;color:var(--muted);padding:5px;border-radius:6px;cursor:pointer;display:flex}
        .nt-icon-btn:hover{color:var(--paper);background:var(--panel-2)}
        .nt-icon-btn.danger:hover{color:var(--red)}
        .nt-confirm{padding:12px 14px 14px;display:flex;flex-direction:column;gap:10px}
        .nt-confirm p{margin:0;font-size:13px;color:var(--muted)}
        .nt-confirm-actions{display:flex;justify-content:flex-end;gap:8px}
        .nt-empty{text-align:center;padding:40px 20px;color:var(--muted);font-size:13.5px;border:1px dashed var(--edge);border-radius:12px}
        .nt-note{margin-top:24px;font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#5C5347;text-align:center}
      `}</style>
      <div className="nt-shell">
        <div className="nt-eyebrow">Local Storage</div>
        <div className="nt-header">
          <h1 className="nt-title"><NotebookPen size={22} color="#D9A441" /> Notes</h1>
          <span className="nt-count">{notes.length} note{notes.length === 1 ? "" : "s"}</span>
        </div>
        <div className="nt-search"><Search size={15} /><input type="text" placeholder="Search notes…" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <div className="nt-composer-shell">
          {composerOpen ? <NoteForm autoFocusContent={false} onCancel={() => setComposerOpen(false)} onSave={handleCreate} /> : <div className="nt-composer-collapsed" onClick={() => setComposerOpen(true)}><Plus size={16} />Take a note…</div>}
        </div>
        <div className="nt-list">
          {filtered.length === 0 && <div className="nt-empty">{notes.length === 0 ? 'No notes yet — start with “Take a note…” above.' : 'No notes match your search.'}</div>}
          {filtered.map((n) => {
            const isEditing = editingId === n.id;
            const isConfirmingDelete = deleteTarget === n.id;
            const tabColor = `rgba(217, 164, 65, ${recencyOpacity(n.updatedAt)})`;
            if (isEditing) {
              return <div className="nt-card" key={n.id} style={{ "--tab-color": tabColor }}><NoteForm initial={n} autoFocusContent={false} onCancel={() => setEditingId(null)} onSave={(data) => handleUpdate(n.id, data)} /></div>;
            }
            return <div className="nt-card" key={n.id} style={{ "--tab-color": tabColor }}>{isConfirmingDelete ? <div className="nt-confirm"><p>Delete “{n.title}”? This can't be undone.</p><div className="nt-confirm-actions"><button className="nt-btn nt-btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button><button className="nt-btn nt-btn-danger" onClick={() => handleDelete(n.id)}><Trash2 size={13} /> Delete</button></div></div> : <div className="nt-card-body" onClick={() => setEditingId(n.id)}><div className="nt-card-top"><h3 className="nt-card-title">{n.title}</h3></div><p className="nt-card-snippet">{n.content}</p><div className="nt-card-footer"><span className="nt-card-time">{formatEdited(n.updatedAt)}</span><div className="nt-card-actions" onClick={(e) => e.stopPropagation()}><button className="nt-icon-btn" onClick={() => setEditingId(n.id)} aria-label="Edit note"><Pencil size={14} /></button><button className="nt-icon-btn danger" onClick={() => setDeleteTarget(n.id)} aria-label="Delete note"><Trash2 size={14} /></button></div></div></div>}</div>;
          })}
        </div>
        <div className="nt-note">Saved to this browser's local storage</div>
      </div>
    </div>
  );
}
