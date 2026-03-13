import { useState } from 'react';
import type { Collection, ActiveView } from '../types';

interface Props {
  collections: Collection[];
  activeView: ActiveView;
  today: string;
  currentMonth: string;
  onNavigate: (view: ActiveView) => void;
  onAddCollection: (name: string) => void;
}

/** Generate last N days as YYYY-MM-DD strings, today first */
function recentDays(today: string, n: number): string[] {
  const result: string[] = [];
  const base = new Date(today + 'T00:00:00');
  for (let i = 0; i < n; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

function shortDate(iso: string, today: string): string {
  if (iso === today) return 'Today';
  const d = new Date(iso + 'T00:00:00');
  const isYesterday = (() => {
    const yest = new Date(today + 'T00:00:00');
    yest.setDate(yest.getDate() - 1);
    return iso === yest.toISOString().slice(0, 10);
  })();
  if (isYesterday) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function isActive(view: ActiveView, check: ActiveView): boolean {
  if (view.type !== check.type) return false;
  if (view.type === 'daily' && check.type === 'daily') return view.date === check.date;
  if (view.type === 'monthly' && check.type === 'monthly') return view.month === check.month;
  if (view.type === 'collection' && check.type === 'collection') return view.id === check.id;
  return false;
}

export function Sidebar({ collections, activeView, today, currentMonth, onNavigate, onAddCollection }: Props) {
  const [newCollName, setNewCollName] = useState('');
  const [showInput, setShowInput] = useState(false);

  const days = recentDays(today, 7);
  const customCollections = collections.filter((c) => c.type === 'custom');

  function submitCollection() {
    const trimmed = newCollName.trim();
    if (!trimmed) return;
    onAddCollection(trimmed);
    setNewCollName('');
    setShowInput(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') submitCollection();
    if (e.key === 'Escape') { setShowInput(false); setNewCollName(''); }
  }

  return (
    <nav className="w-56 shrink-0 bg-slate-900 text-slate-300 flex flex-col h-full overflow-y-auto">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 32 32" className="shrink-0">
            <rect width="32" height="32" rx="5" fill="#334155"/>
            <circle cx="10" cy="10" r="2.5" fill="#3b82f6"/>
            <line x1="15" y1="10" x2="24" y2="10" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="10" cy="18" r="2.5" fill="#94a3b8"/>
            <line x1="15" y1="18" x2="24" y2="18" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="10" cy="26" r="2.5" fill="#10b981"/>
            <line x1="15" y1="26" x2="24" y2="26" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className="font-semibold text-white text-sm tracking-wide">FlowLog</span>
        </div>
      </div>

      {/* Daily Logs */}
      <div className="px-3 pt-4 pb-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest px-2 mb-1">Daily</p>
        {days.map((day) => {
          const view: ActiveView = { type: 'daily', date: day };
          const active = isActive(activeView, view);
          return (
            <button
              key={day}
              onClick={() => onNavigate(view)}
              className={`w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors
                ${active
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
            >
              {shortDate(day, today)}
            </button>
          );
        })}
      </div>

      {/* Future Log / Monthly */}
      <div className="px-3 pb-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest px-2 mb-1 mt-2">Future Log</p>
        {[currentMonth, nextMonth(currentMonth)].map((m) => {
          const view: ActiveView = { type: 'monthly', month: m };
          const active = isActive(activeView, view);
          return (
            <button
              key={m}
              onClick={() => onNavigate(view)}
              className={`w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors
                ${active
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
            >
              {formatMonth(m)}
            </button>
          );
        })}
      </div>

      {/* Collections */}
      <div className="px-3 pb-4 flex-1">
        <div className="flex items-center justify-between px-2 mb-1 mt-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Collections</p>
          <button
            onClick={() => setShowInput(true)}
            title="New collection"
            className="text-slate-500 hover:text-slate-300 transition-colors text-base leading-none w-5 h-5 flex items-center justify-center rounded"
          >
            +
          </button>
        </div>

        {showInput && (
          <div className="mb-2 px-1">
            <input
              autoFocus
              value={newCollName}
              onChange={(e) => setNewCollName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => { if (!newCollName.trim()) setShowInput(false); }}
              placeholder="Collection name…"
              className="w-full text-xs bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-200
                placeholder:text-slate-600 outline-none focus:border-slate-500"
            />
          </div>
        )}

        {customCollections.length === 0 && !showInput && (
          <p className="text-xs text-slate-600 px-2 py-1 italic">No collections yet</p>
        )}

        {customCollections.map((c) => {
          const view: ActiveView = { type: 'collection', id: c.id };
          const active = isActive(activeView, view);
          return (
            <button
              key={c.id}
              onClick={() => onNavigate(view)}
              className={`w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors truncate
                ${active
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-800">
        <p className="text-xs text-slate-600">Data stored locally</p>
      </div>
    </nav>
  );
}

function nextMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m, 1); // m (not m-1) advances by one month
  return d.toISOString().slice(0, 7);
}

function formatMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
