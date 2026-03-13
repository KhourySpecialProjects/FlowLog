/**
 * Storage utility — all persistence is centralized here.
 * Swap this file's implementation to use a backend API or IndexedDB
 * without touching any component or hook code.
 */

import type { JournalState } from '../types';

const STORAGE_KEY = 'flowlog_state';

export function loadState(): JournalState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as JournalState;
  } catch {
    return null;
  }
}

export function saveState(state: JournalState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    console.warn('FlowLog: could not persist state to localStorage');
  }
}
