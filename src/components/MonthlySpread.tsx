import type { Entry, ActiveView } from '../types';

interface Props {
  month: string; // YYYY-MM
  entries: Entry[];
  onNavigate: (view: ActiveView) => void;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay(); // 0=Sun
}

function formatMonthYear(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MonthlySpread({ month, entries, onNavigate }: Props) {
  const [year, monthNum] = month.split('-').map(Number);
  const daysInMonth = getDaysInMonth(year, monthNum);
  const firstDow = getFirstDayOfWeek(year, monthNum);

  const today = new Date().toISOString().slice(0, 10);

  // Build a map: YYYY-MM-DD → entry count
  const countByDay: Record<string, number> = {};
  for (const entry of entries) {
    countByDay[entry.date] = (countByDay[entry.date] ?? 0) + 1;
  }

  // Prev/next month
  const prevDate = new Date(year, monthNum - 2, 1);
  const nextDate = new Date(year, monthNum, 1);
  const prevMonth = prevDate.toISOString().slice(0, 7);
  const nextMonth = nextDate.toISOString().slice(0, 7);

  // Calendar cells: nulls for leading blanks, then day numbers
  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  const totalEntries = entries.length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">{formatMonthYear(month)}</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {totalEntries} {totalEntries === 1 ? 'entry' : 'entries'} this month
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate({ type: 'monthly', month: prevMonth })}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors text-lg"
              title="Previous month"
            >
              ‹
            </button>
            <button
              onClick={() => onNavigate({ type: 'monthly', month: nextMonth })}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors text-lg"
              title="Next month"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-2">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) {
              return <div key={`blank-${i}`} />;
            }
            const dateStr = `${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const count = countByDay[dateStr] ?? 0;
            const isToday = dateStr === today;

            return (
              <button
                key={dateStr}
                onClick={() => onNavigate({ type: 'daily', date: dateStr })}
                className={`relative aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all
                  hover:bg-blue-50 hover:border-blue-200 border
                  ${isToday ? 'border-blue-400 bg-blue-50' : 'border-transparent'}`}
              >
                <span className={`text-sm font-medium leading-none
                  ${isToday ? 'text-blue-600' : 'text-slate-700'}`}>
                  {day}
                </span>
                {count > 0 && (
                  <span className={`text-xs leading-none font-mono
                    ${count >= 5 ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                    {count}
                  </span>
                )}
                {count > 0 && (
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                    {Array.from({ length: Math.min(count, 5) }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-1 h-1 rounded-full ${count >= 5 ? 'bg-blue-400' : 'bg-slate-300'}`}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 flex items-center gap-4 text-xs text-slate-400">
          <span>Click a day to open its log</span>
          <span>· Numbers show entry count ·</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
            5+ entries
          </span>
        </div>
      </div>
    </div>
  );
}
