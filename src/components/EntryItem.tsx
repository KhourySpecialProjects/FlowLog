import { useState } from 'react';
import type { Entry, TaskStatus } from '../types';

interface Props {
  entry: Entry;
  onCycleStatus: (entry: Entry) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, content: string) => void;
}

const STATUS_ICONS: Record<TaskStatus, { icon: string; label: string; className: string }> = {
  open:      { icon: '•',  label: 'Open',      className: 'text-slate-400 hover:text-blue-400' },
  done:      { icon: '✕',  label: 'Done',      className: 'text-emerald-400' },
  migrated:  { icon: '>',  label: 'Migrated',  className: 'text-violet-400' },
  cancelled: { icon: '–',  label: 'Cancelled', className: 'text-slate-500' },
};

function TypeBadge({ type }: { type: Entry['type'] }) {
  if (type === 'task') return null; // status icon handles tasks
  if (type === 'event') {
    return <span className="mt-0.5 text-blue-400 text-sm leading-none select-none">○</span>;
  }
  return <span className="mt-0.5 text-slate-500 text-sm leading-none select-none font-mono">—</span>;
}

export function EntryItem({ entry, onCycleStatus, onDelete, onEdit }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.content);

  const isDone = entry.status === 'done';
  const isCancelled = entry.status === 'cancelled';
  const muted = isDone || isCancelled;

  function commitEdit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== entry.content) {
      onEdit(entry.id, trimmed);
    } else {
      setDraft(entry.content); // reset if empty or unchanged
    }
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') {
      setDraft(entry.content);
      setEditing(false);
    }
  }

  return (
    <div className="group flex items-start gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
      {/* Type / status indicator */}
      {entry.type === 'task' ? (
        <button
          onClick={() => onCycleStatus(entry)}
          title={`Status: ${entry.status ?? 'open'} — click to cycle`}
          className={`mt-0.5 w-4 text-center text-sm leading-none shrink-0 font-mono transition-colors cursor-pointer
            ${STATUS_ICONS[entry.status ?? 'open'].className}`}
        >
          {STATUS_ICONS[entry.status ?? 'open'].icon}
        </button>
      ) : (
        <span className="mt-0.5 w-4 shrink-0 text-center">
          <TypeBadge type={entry.type} />
        </span>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={handleKeyDown}
            className="w-full text-sm bg-white border border-blue-300 rounded px-1 py-0.5 outline-none focus:ring-1 focus:ring-blue-400"
          />
        ) : (
          <p
            onDoubleClick={() => setEditing(true)}
            className={`text-sm leading-relaxed break-words cursor-text select-text
              ${muted ? 'line-through text-slate-400' : 'text-slate-700'}`}
          >
            {/* Render #tags with highlight */}
            {entry.content.split(/(#[\w-]+)/g).map((part, i) =>
              part.startsWith('#') ? (
                <span key={i} className="text-blue-500 font-medium">{part}</span>
              ) : (
                <span key={i}>{part}</span>
              )
            )}
          </p>
        )}
      </div>

      {/* Actions — visible on hover */}
      {!editing && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => setEditing(true)}
            title="Edit"
            className="text-slate-400 hover:text-slate-600 text-xs px-1 py-0.5 rounded hover:bg-slate-200 transition-colors"
          >
            edit
          </button>
          <button
            onClick={() => onDelete(entry.id)}
            title="Delete"
            className="text-slate-400 hover:text-red-500 text-xs px-1 py-0.5 rounded hover:bg-red-50 transition-colors"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
