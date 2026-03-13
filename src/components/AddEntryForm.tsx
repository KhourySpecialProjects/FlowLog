import { useState, useRef } from 'react';
import type { EntryType } from '../types';

interface Props {
  onAdd: (content: string, type: EntryType) => void;
  placeholder?: string;
}

const TYPES: { value: EntryType; icon: string; label: string; shortcut: string }[] = [
  { value: 'task',  icon: '•', label: 'Task',  shortcut: 'T' },
  { value: 'event', icon: '○', label: 'Event', shortcut: 'E' },
  { value: 'note',  icon: '—', label: 'Note',  shortcut: 'N' },
];

export function AddEntryForm({ onAdd, placeholder = 'Add entry… use #tags' }: Props) {
  const [content, setContent] = useState('');
  const [entryType, setEntryType] = useState<EntryType>('task');
  const inputRef = useRef<HTMLInputElement>(null);

  function submit() {
    const trimmed = content.trim();
    if (!trimmed) return;
    onAdd(trimmed, entryType);
    setContent('');
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      submit();
    }
    // Alt+T/E/N to switch type
    if (e.altKey) {
      if (e.key === 't' || e.key === 'T') { e.preventDefault(); setEntryType('task'); }
      if (e.key === 'e' || e.key === 'E') { e.preventDefault(); setEntryType('event'); }
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); setEntryType('note'); }
    }
  }

  return (
    <div className="flex items-center gap-2 p-3 border-t border-slate-100 bg-white rounded-b-xl">
      {/* Type selector */}
      <div className="flex gap-1">
        {TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => { setEntryType(t.value); inputRef.current?.focus(); }}
            title={`${t.label} (Alt+${t.shortcut})`}
            className={`w-7 h-7 rounded text-sm font-mono transition-all
              ${entryType === t.value
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
          >
            {t.icon}
          </button>
        ))}
      </div>

      {/* Input */}
      <input
        ref={inputRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="flex-1 text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5
          placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300
          transition-all"
      />

      {/* Submit */}
      <button
        onClick={submit}
        disabled={!content.trim()}
        className="px-3 py-1.5 bg-slate-800 text-white text-sm rounded-lg hover:bg-slate-700
          disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
      >
        Add
      </button>
    </div>
  );
}
