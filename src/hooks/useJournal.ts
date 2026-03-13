import { useReducer, useEffect } from 'react';
import type { JournalState, Entry, Collection, ActiveView, EntryType, TaskStatus } from '../types';
import { loadState, saveState } from '../utils/storage';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

/** Extract #tag tokens from a content string */
function parseTags(content: string): string[] {
  const matches = content.match(/#[\w-]+/g);
  return matches ? [...new Set(matches.map((t) => t.slice(1).toLowerCase()))] : [];
}

/** Simple UUID — uses crypto.randomUUID when available, falls back to timestamp */
function newId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ---------------------------------------------------------------------------
// Default state
// ---------------------------------------------------------------------------

const DEFAULT_DAILY: Collection = {
  id: 'daily',
  name: 'Daily Log',
  type: 'daily',
  createdAt: new Date().toISOString(),
};

function defaultState(): JournalState {
  return {
    entries: [],
    collections: [DEFAULT_DAILY],
    activeView: { type: 'daily', date: today() },
  };
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

type Action =
  | { type: 'ADD_ENTRY'; payload: { content: string; entryType: EntryType; date: string; collectionId: string } }
  | { type: 'UPDATE_ENTRY'; payload: { id: string; patch: Partial<Pick<Entry, 'content' | 'status' | 'tags'>> } }
  | { type: 'DELETE_ENTRY'; payload: { id: string } }
  | { type: 'ADD_COLLECTION'; payload: { name: string } }
  | { type: 'DELETE_COLLECTION'; payload: { id: string } }
  | { type: 'SET_VIEW'; payload: ActiveView };

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function reducer(state: JournalState, action: Action): JournalState {
  switch (action.type) {
    case 'ADD_ENTRY': {
      const { content, entryType, date, collectionId } = action.payload;
      const tags = parseTags(content);
      const entry: Entry = {
        id: newId(),
        type: entryType,
        status: entryType === 'task' ? 'open' : undefined,
        content,
        tags,
        date,
        collectionId,
      };
      return { ...state, entries: [...state.entries, entry] };
    }

    case 'UPDATE_ENTRY': {
      const { id, patch } = action.payload;
      const entries = state.entries.map((e) => {
        if (e.id !== id) return e;
        const updated = { ...e, ...patch };
        // Re-parse tags if content changed
        if (patch.content !== undefined) {
          updated.tags = parseTags(patch.content);
        }
        return updated;
      });
      return { ...state, entries };
    }

    case 'DELETE_ENTRY': {
      return { ...state, entries: state.entries.filter((e) => e.id !== action.payload.id) };
    }

    case 'ADD_COLLECTION': {
      const collection: Collection = {
        id: newId(),
        name: action.payload.name,
        type: 'custom',
        createdAt: new Date().toISOString(),
      };
      const newState = { ...state, collections: [...state.collections, collection] };
      // Navigate to new collection
      return { ...newState, activeView: { type: 'collection', id: collection.id } };
    }

    case 'DELETE_COLLECTION': {
      const { id } = action.payload;
      const collections = state.collections.filter((c) => c.id !== id);
      const entries = state.entries.filter((e) => e.collectionId !== id);
      const activeView: ActiveView =
        state.activeView.type === 'collection' && state.activeView.id === id
          ? { type: 'daily', date: today() }
          : state.activeView;
      return { ...state, collections, entries, activeView };
    }

    case 'SET_VIEW': {
      return { ...state, activeView: action.payload };
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useJournal() {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const persisted = loadState();
    if (persisted) {
      // Ensure daily collection always exists
      const hasDaily = persisted.collections.some((c) => c.id === 'daily');
      if (!hasDaily) persisted.collections.unshift(DEFAULT_DAILY);
      return persisted;
    }
    return defaultState();
  });

  // Persist on every state change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Derived helpers
  const allTags = [...new Set(state.entries.flatMap((e) => e.tags))].sort();

  function addEntry(content: string, entryType: EntryType, date: string, collectionId: string) {
    dispatch({ type: 'ADD_ENTRY', payload: { content, entryType, date, collectionId } });
  }

  function updateEntry(id: string, patch: Partial<Pick<Entry, 'content' | 'status' | 'tags'>>) {
    dispatch({ type: 'UPDATE_ENTRY', payload: { id, patch } });
  }

  function deleteEntry(id: string) {
    dispatch({ type: 'DELETE_ENTRY', payload: { id } });
  }

  function cycleTaskStatus(entry: Entry) {
    if (entry.type !== 'task') return;
    const cycle: TaskStatus[] = ['open', 'done', 'migrated', 'cancelled'];
    const current = entry.status ?? 'open';
    const next = cycle[(cycle.indexOf(current) + 1) % cycle.length];
    updateEntry(entry.id, { status: next });
  }

  function addCollection(name: string) {
    dispatch({ type: 'ADD_COLLECTION', payload: { name } });
  }

  function deleteCollection(id: string) {
    dispatch({ type: 'DELETE_COLLECTION', payload: { id } });
  }

  function setView(view: ActiveView) {
    dispatch({ type: 'SET_VIEW', payload: view });
  }

  return {
    state,
    allTags,
    today: today(),
    currentMonth: currentMonth(),
    addEntry,
    updateEntry,
    deleteEntry,
    cycleTaskStatus,
    addCollection,
    deleteCollection,
    setView,
  };
}

// To use the `uuid` npm package instead of crypto.randomUUID, install it with:
//   npm install uuid && npm install -D @types/uuid
// Then replace newId() with: import { v4 as uuidv4 } from 'uuid'; ... return uuidv4();
