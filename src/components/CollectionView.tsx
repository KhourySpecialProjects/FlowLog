import { useState } from 'react';
import type { Collection, Entry, EntryType } from '../types';
import { EntryItem } from './EntryItem';
import { AddEntryForm } from './AddEntryForm';
import { TagFilter } from './TagFilter';

interface Props {
  collection: Collection;
  entries: Entry[];
  allTags: string[];
  onAdd: (content: string, type: EntryType) => void;
  onCycleStatus: (entry: Entry) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, content: string) => void;
  onDeleteCollection: (id: string) => void;
}

export function CollectionView({
  collection,
  entries,
  allTags,
  onAdd,
  onCycleStatus,
  onDelete,
  onEdit,
  onDeleteCollection,
}: Props) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<EntryType | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const filtered = entries.filter((e) => {
    if (activeTag && !e.tags.includes(activeTag)) return false;
    if (activeType && e.type !== activeType) return false;
    return true;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-slate-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">{collection.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'} · Custom collection
            </p>
          </div>

          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="text-xs text-slate-400 hover:text-red-500 transition-colors mt-1"
            >
              Delete collection
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-600">Delete &quot;{collection.name}&quot;?</span>
              <button
                onClick={() => onDeleteCollection(collection.id)}
                className="text-xs bg-red-500 text-white px-2 py-0.5 rounded hover:bg-red-600 transition-colors"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-slate-500 hover:text-slate-700 transition-colors"
              >
                No
              </button>
            </div>
          )}
        </div>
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
                <p className="text-sm">Empty collection.</p>
                <p className="text-xs mt-1">Add notes, tasks, or events below.</p>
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
      <AddEntryForm onAdd={(content, type) => onAdd(content, type)} placeholder="Add to collection… use #tags" />
    </div>
  );
}
