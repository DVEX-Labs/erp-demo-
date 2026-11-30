import React from 'react';

const STYLES: Record<string, string> = {
  OK: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-800 border-amber-200',
  'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200',
  'Raw Material': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Finished Product': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'In Production': 'bg-violet-50 text-violet-700 border-violet-200',
  'Ready to Ship': 'bg-sky-50 text-sky-700 border-sky-200',
  Shipped: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Making: 'bg-violet-50 text-violet-700 border-violet-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Ordered: 'bg-amber-50 text-amber-800 border-amber-200',
  Received: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Added to Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Admin: 'bg-slate-100 text-slate-700 border-slate-200',
  'Customer Portal': 'bg-sky-50 text-sky-700 border-sky-200',
};

export const StatusBadge: React.FC<{ label: string; className?: string }> = ({
  label,
  className = '',
}) => {
  const cls = STYLES[label] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls} ${className}`}
    >
      {label}
    </span>
  );
};
