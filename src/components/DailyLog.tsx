import { useState } from 'react';
import type { Entry, EntryType } from '../types';
import { EntryItem } from './EntryItem';
import { AddEntryForm } from './AddEntryForm';
import { TagFilter } from './TagFilter';

interface Props {
  date: string;
  entries: Entry[];
  allTags: string[];
  onAdd: (content: string, type: EntryType) => void;
  onCycleStatus: (entry: Entry) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, content: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  const isToday = iso === new Date().toISOString().slice(0, 10);
  const formatted = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return isToday ? `Today — ${formatted}` : formatted;
}

export function DailyLog({ date, entries, allTags, onAdd, onCycleStatus, onDelete, onEdit }: Props) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<EntryType | null>(null);

  const filtered = entries.filter((e) => {
    if (activeTag && !e.tags.includes(activeTag)) return false;
    if (activeType && e.type !== activeType) return false;
    return true;
  });

  const taskStats = entries.filter((e) => e.type === 'task');
  const doneTasks = taskStats.filter((e) => e.status === 'done').length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-slate-100">
        <h2 className="text-xl font-semibold text-slate-800">{formatDate(date)}</h2>
        {taskStats.length > 0 && (
          <p className="text-xs text-slate-400 mt-1">
            {doneTasks}/{taskStats.length} tasks complete
          </p>
        )}
      </div>

      {/* Filter bar */}
      <TagFilter
        allTags={allTags}
        activeTag={activeTag}
        activeType={activeType}
        onTagClick={setActiveTag}
        onTypeClick={setActiveType}
      />

      {/* Entry list */}
      <div className="flex-1 overflow-y-auto py-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-400">
            {entries.length === 0 ? (
              <>
                <p className="text-sm">No entries yet.</p>
                <p className="text-xs mt-1">Add a task, event, or note below.</p>
              </>
            ) : (
              <p className="text-sm">No entries match the current filter.</p>
            )}
          </div>
        ) : (
          filtered.map((entry) => (
            <EntryItem
              key={entry.id}
              entry={entry}
              onCycleStatus={onCycleStatus}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))
        )}
      </div>

      {/* Add form */}
      <AddEntryForm onAdd={(content, type) => onAdd(content, type)} />
    </div>
  );
}
