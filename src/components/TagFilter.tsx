import type { EntryType } from '../types';

interface Props {
  allTags: string[];
  activeTag: string | null;
  activeType: EntryType | null;
  onTagClick: (tag: string | null) => void;
  onTypeClick: (type: EntryType | null) => void;
}

const TYPE_OPTIONS: { value: EntryType; icon: string; label: string }[] = [
  { value: 'task',  icon: '•', label: 'Tasks'  },
  { value: 'event', icon: '○', label: 'Events' },
  { value: 'note',  icon: '—', label: 'Notes'  },
];

export function TagFilter({ allTags, activeTag, activeType, onTagClick, onTypeClick }: Props) {
  const hasFilters = allTags.length > 0;

  if (!hasFilters) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b border-slate-100 bg-slate-50/60">
      <span className="text-xs text-slate-400 font-medium mr-1">Filter:</span>

      {/* Type filters */}
      {TYPE_OPTIONS.map((t) => (
        <button
          key={t.value}
          onClick={() => onTypeClick(activeType === t.value ? null : t.value)}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-all
            ${activeType === t.value
              ? 'bg-slate-800 text-white'
              : 'bg-white border border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-700'
            }`}
        >
          <span className="font-mono">{t.icon}</span>
          {t.label}
        </button>
      ))}

      {allTags.length > 0 && (
        <span className="text-slate-300 text-xs">|</span>
      )}

      {/* Tag filters */}
      {allTags.map((tag) => (
        <button
          key={tag}
          onClick={() => onTagClick(activeTag === tag ? null : tag)}
          className={`px-2 py-0.5 rounded-full text-xs font-medium transition-all
            ${activeTag === tag
              ? 'bg-blue-600 text-white'
              : 'bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100'
            }`}
        >
          #{tag}
        </button>
      ))}

      {(activeTag || activeType) && (
        <button
          onClick={() => { onTagClick(null); onTypeClick(null); }}
          className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline underline-offset-2 transition-colors"
        >
          Clear
        </button>
      )}
    </div>
  );
}
