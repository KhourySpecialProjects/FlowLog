import { useJournal } from './hooks/useJournal';
import { Sidebar } from './components/Sidebar';
import { DailyLog } from './components/DailyLog';
import { MonthlySpread } from './components/MonthlySpread';
import { CollectionView } from './components/CollectionView';
import type { EntryType } from './types';

export default function App() {
  const {
    state,
    today,
    currentMonth,
    addEntry,
    updateEntry,
    deleteEntry,
    cycleTaskStatus,
    addCollection,
    deleteCollection,
    setView,
  } = useJournal();

  const { entries, collections, activeView } = state;

  // ---------------------------------------------------------------------------
  // Render active view
  // ---------------------------------------------------------------------------

  function renderMain() {
    if (activeView.type === 'daily') {
      const dayEntries = entries.filter(
        (e) => e.collectionId === 'daily' && e.date === activeView.date,
      );
      // Tags visible on this day's entries only (+ global allTags for discovery)
      const dayTags = [...new Set(dayEntries.flatMap((e) => e.tags))].sort();

      return (
        <DailyLog
          date={activeView.date}
          entries={dayEntries}
          allTags={dayTags}
          onAdd={(content: string, type: EntryType) =>
            addEntry(content, type, activeView.date, 'daily')
          }
          onCycleStatus={cycleTaskStatus}
          onDelete={deleteEntry}
          onEdit={(id, content) => updateEntry(id, { content })}
        />
      );
    }

    if (activeView.type === 'monthly') {
      const monthEntries = entries.filter((e) => e.date.startsWith(activeView.month));
      return (
        <MonthlySpread
          month={activeView.month}
          entries={monthEntries}
          onNavigate={setView}
        />
      );
    }

    if (activeView.type === 'collection') {
      const collection = collections.find((c) => c.id === activeView.id);
      if (!collection) {
        return (
          <div className="flex items-center justify-center h-full text-slate-400">
            <p>Collection not found.</p>
          </div>
        );
      }
      const collEntries = entries.filter((e) => e.collectionId === activeView.id);
      const collTags = [...new Set(collEntries.flatMap((e) => e.tags))].sort();

      return (
        <CollectionView
          collection={collection}
          entries={collEntries}
          allTags={collTags}
          onAdd={(content: string, type: EntryType) =>
            addEntry(content, type, today, activeView.id)
          }
          onCycleStatus={cycleTaskStatus}
          onDelete={deleteEntry}
          onEdit={(id, content) => updateEntry(id, { content })}
          onDeleteCollection={deleteCollection}
        />
      );
    }

    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 font-sans">
      <Sidebar
        collections={collections}
        activeView={activeView}
        today={today}
        currentMonth={currentMonth}
        onNavigate={setView}
        onAddCollection={addCollection}
      />

      {/* Main content area */}
      <main className="flex-1 overflow-hidden bg-white shadow-sm">
        <div className="h-full flex flex-col">
          {renderMain()}
        </div>
      </main>
    </div>
  );
}
