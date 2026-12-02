import React from 'react';
import { Calendar } from 'lucide-react';

export type DateFilterKey = 'today' | 'yesterday' | 'week' | 'month' | 'year' | 'all';

const DATE_FILTERS: { id: DateFilterKey; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
  { id: 'all', label: 'All' },
];

function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return new Date(isoDate);
  return new Date(y, m - 1, d);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function matchesDateFilter(isoDate: string, filter: DateFilterKey): boolean {
  if (filter === 'all') return true;
  const target = startOfDay(parseLocalDate(isoDate));
  const today = startOfDay(new Date());

  if (filter === 'today') {
    return target.getTime() === today.getTime();
  }
  if (filter === 'yesterday') {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    return target.getTime() === yesterday.getTime();
  }
  if (filter === 'week') {
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 6);
    return target >= weekStart && target <= today;
  }
  if (filter === 'month') {
    const monthStart = new Date(today);
    monthStart.setDate(monthStart.getDate() - 29);
    return target >= monthStart && target <= today;
  }
  return target.getFullYear() === today.getFullYear();
}

export function getDateRangeCaption(filter: DateFilterKey): string {
  const today = new Date();
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  if (filter === 'today') return fmt(today);
  if (filter === 'yesterday') {
    const y = new Date(today);
    y.setDate(y.getDate() - 1);
    return fmt(y);
  }
  if (filter === 'week') return 'Last 7 days';
  if (filter === 'month') return 'Last 30 days';
  if (filter === 'year') return `Year ${today.getFullYear()}`;
  return 'All time';
}

interface DateFilterBarProps {
  value: DateFilterKey;
  onChange: (value: DateFilterKey) => void;
  ordersCount: number;
  purchasesCount: number;
}

export const DateFilterBar: React.FC<DateFilterBarProps> = ({
  value,
  onChange,
  ordersCount,
  purchasesCount,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          Period:
        </span>
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1">
          {DATE_FILTERS.map((f) => {
            const active = value === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onChange(f.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700">
          {getDateRangeCaption(value)}
        </span>
        <span className="hidden text-slate-400 sm:inline">
          · {ordersCount} orders · {purchasesCount} purchases
        </span>
      </div>
    </div>
  );
};
