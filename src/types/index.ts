export type EntryType = 'task' | 'event' | 'note';
export type TaskStatus = 'open' | 'done' | 'migrated' | 'cancelled';

export interface Entry {
  id: string;
  type: EntryType;
  status?: TaskStatus;
  content: string;       // raw text; tags parsed from here
  tags: string[];        // derived + stored for filtering
  date: string;          // ISO date string YYYY-MM-DD
  collectionId: string;  // 'daily' | uuid for custom collections
}

export interface Collection {
  id: string;
  name: string;
  type: 'daily' | 'monthly' | 'custom';
  createdAt: string;
}

export type ActiveView =
  | { type: 'daily'; date: string }
  | { type: 'monthly'; month: string }
  | { type: 'collection'; id: string };

export interface JournalState {
  entries: Entry[];
  collections: Collection[];
  activeView: ActiveView;
}
