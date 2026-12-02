import React, { useState } from 'react';
import { formatINR, formatINRCompact } from '../utils/format';

export interface ProductSalePoint {
  id: string;
  name: string;
  shortName: string;
  unitsSold: number;
  revenue: number;
}

export const ProductSalesBarChart: React.FC<{
  data: ProductSalePoint[];
  tall?: boolean;
}> = ({ data, tall = false }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const maxRev = Math.max(1, ...data.map((d) => d.revenue));
  const maxUnits = Math.max(1, ...data.map((d) => d.unitsSold));

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Top Seller
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
            Mid Sales
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
            Low / Zero Sales
          </span>
        </div>
        <span>Hover a bar for exact ₹ &amp; units</span>
      </div>

      {/* Vertical Bar Chart */}
      <div className="relative rounded-2xl border border-slate-100 bg-slate-50/60 px-4 pt-7 pb-3.5">
        <div className="pointer-events-none absolute inset-x-4 top-8 bottom-12 flex flex-col justify-between">
          <div className="border-b border-dashed border-slate-200/80" />
          <div className="border-b border-dashed border-slate-200/80" />
          <div className="border-b border-slate-200/90" />
        </div>
        <div
          className={`relative flex items-end justify-around gap-2 sm:gap-3 ${
            tall ? 'h-64' : 'h-48'
          }`}
        >
          {data.map((item, idx) => {
            const isTop = idx === 0 && item.unitsSold > 0;
            const isLow =
              item.unitsSold === 0 || (data.length > 1 && idx === data.length - 1);
            const heightPct =
              item.revenue > 0
                ? Math.max(14, Math.round((item.revenue / maxRev) * 100))
                : item.unitsSold > 0
                ? Math.max(14, Math.round((item.unitsSold / maxUnits) * 100))
                : 6;

            const barColor = isTop
              ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 hover:from-emerald-700 hover:to-emerald-500 shadow-xs'
              : isLow
              ? 'bg-gradient-to-t from-rose-600 to-rose-400 hover:from-rose-700 hover:to-rose-500 shadow-xs'
              : 'bg-gradient-to-t from-amber-500 to-amber-400 hover:from-amber-600 hover:to-amber-500 shadow-xs';

            const hovered = hoveredId === item.id;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="relative flex h-full flex-1 flex-col items-center justify-end group"
              >
                {/* Hover Tooltip */}
                {hovered && (
                  <div className="absolute -top-5 z-10 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-medium text-white shadow-lg">
                    {item.name}: {formatINR(item.revenue)} ({item.unitsSold} sold)
                  </div>
                )}

                {/* Value label above bar */}
                <div className="mb-1 whitespace-nowrap text-[10px] font-semibold text-slate-700 tabular-nums">
                  {item.revenue > 0 ? formatINRCompact(item.revenue) : '₹0'}
                </div>

                {/* Bar */}
                <div className="flex w-full max-w-[44px] flex-1 items-end justify-center">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 ${barColor}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>

                {/* X-axis label */}
                <div className="mt-2 w-full text-center">
                  <div className="truncate text-[10px] font-medium text-slate-700">
                    {item.shortName}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {item.unitsSold} sold
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const StockDonutChart: React.FC<{
  finishedValue: number;
  rawValue: number;
}> = ({ finishedValue, rawValue }) => {
  const total = finishedValue + rawValue;
  const finishedPct = total > 0 ? Math.round((finishedValue / total) * 100) : 50;
  const rawPct = total > 0 ? 100 - finishedPct : 50;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const finishedArc = total > 0 ? (finishedValue / total) * circumference : circumference / 2;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
      <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90 drop-shadow-xs">
          {/* Background Raw Materials ring */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="15"
          />
          {/* Finished Products arc */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#10b981"
            strokeWidth="15"
            strokeDasharray={`${finishedArc} ${circumference}`}
            strokeLinecap="butt"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Total
          </span>
          <span className="text-sm font-bold text-slate-900 tabular-nums">
            {formatINRCompact(total)}
          </span>
        </div>
      </div>

      <div className="w-full space-y-2.5 text-xs">
        <div className="flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/50 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-200" />
            <span className="font-semibold text-slate-800">Finished Products</span>
          </div>
          <div className="text-right">
            <div className="font-bold text-slate-900 tabular-nums">{formatINR(finishedValue)}</div>
            <div className="text-[10px] font-medium text-emerald-700">{finishedPct}% of stock</div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/50 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-amber-200" />
            <span className="font-semibold text-slate-800">Raw Materials</span>
          </div>
          <div className="text-right">
            <div className="font-bold text-slate-900 tabular-nums">{formatINR(rawValue)}</div>
            <div className="text-[10px] font-medium text-amber-700">{rawPct}% of stock</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SalesVsPurchasesTrendChart: React.FC<{
  liveSales: number;
  livePurchases: number;
}> = ({ liveSales, livePurchases }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const points = [
    { label: 'Jul', sales: 185000, purchases: 82000 },
    { label: 'Aug', sales: 224000, purchases: 96000 },
    { label: 'Sep', sales: 198000, purchases: 88000 },
    { label: 'Oct', sales: 275000, purchases: 115000 },
    { label: 'Now (Live)', sales: liveSales, purchases: livePurchases },
  ];

  const width = 480;
  const height = 180;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = Math.max(
    100000,
    ...points.map((p) => Math.max(p.sales, p.purchases))
  );

  const getX = (i: number) =>
    padL + (i / Math.max(1, points.length - 1)) * plotW;
  const getY = (val: number) =>
    padT + plotH - (val / maxVal) * plotH;

  const salesPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.sales)}`)
    .join(' ');
  const salesArea = `${salesPath} L ${getX(points.length - 1)} ${
    padT + plotH
  } L ${getX(0)} ${padT + plotH} Z`;

  const purchasePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.purchases)}`)
    .join(' ');

  const gridLevels = [0, 0.5, 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Sales ({formatINRCompact(liveSales)} live)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            Purchases ({formatINRCompact(livePurchases)} live)
          </span>
        </div>
        {hoverIdx !== null && (
          <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-white">
            {points[hoverIdx].label}: Sales {formatINR(points[hoverIdx].sales)} · Purchases{' '}
            {formatINR(points[hoverIdx].purchases)}
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto rounded-2xl border border-slate-100 bg-slate-50/60 px-3 pt-4 pb-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full min-w-[320px]"
        >
          <defs>
            <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid */}
          {gridLevels.map((lvl) => {
            const y = padT + plotH - lvl * plotH;
            const label = formatINRCompact(Math.round(maxVal * lvl));
            return (
              <g key={lvl}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[9px]"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Sales Area & Line */}
          <path d={salesArea} fill="url(#salesFill)" />
          <path
            d={salesPath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Purchases Line */}
          <path
            d={purchasePath}
            fill="none"
            stroke="#6366f1"
            strokeWidth="2.5"
            strokeDasharray="5 3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Dots & Labels */}
          {points.map((p, i) => {
            const cx = getX(i);
            const sy = getY(p.sales);
            const py = getY(p.purchases);
            return (
              <g
                key={p.label}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={cx - 22}
                  y={padT}
                  width={44}
                  height={plotH}
                  fill="transparent"
                />
                <circle
                  cx={cx}
                  cy={sy}
                  r={hoverIdx === i ? 5 : 3.5}
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <circle
                  cx={cx}
                  cy={py}
                  r={hoverIdx === i ? 5 : 3.5}
                  fill="#6366f1"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  className={`text-[10px] ${
                    i === points.length - 1
                      ? 'fill-slate-900 font-semibold'
                      : 'fill-slate-500'
                  }`}
                >
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
