import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  IndianRupee,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import {
  ProductSalesBarChart,
  SalesVsPurchasesTrendChart,
} from '../components/AnalyticsCharts';
import {
  DateFilterBar,
  DateFilterKey,
  matchesDateFilter,
} from '../components/DateFilterBar';
import { useErpStore } from '../store/useErpStore';
import { formatINR, formatINRCompact } from '../utils/format';

interface DashboardPageProps {
  onNavigate: (tab: string, openAdd?: boolean) => void;
}

function shortenProductName(name: string): string {
  const words = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
  return words.slice(0, 2).join(' ');
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { state, quickReorder } = useErpStore();
  const [dateFilter, setDateFilter] = useState<DateFilterKey>('week');

  const filteredOrders = useMemo(
    () => state.orders.filter((o) => matchesDateFilter(o.createdAt, dateFilter)),
    [state.orders, dateFilter]
  );

  const filteredPurchases = useMemo(
    () => state.purchases.filter((p) => matchesDateFilter(p.createdAt, dateFilter)),
    [state.purchases, dateFilter]
  );

  const finishedItems = state.stock.filter((s) => s.type === 'finished');
  const totalStockValue = state.stock.reduce((sum, s) => sum + s.qty * s.price, 0);
  const totalUnits = state.stock.reduce((sum, s) => sum + s.qty, 0);

  const lowStockItems = state.stock.filter((s) => s.qty <= s.minQty);
  const openOrders = filteredOrders.filter((o) => o.status !== 'Shipped');

  const totalSalesRevenue = filteredOrders.reduce(
    (sum, o) => sum + o.qty * o.unitPrice,
    0
  );
  const totalPurchaseSpend = filteredPurchases.reduce(
    (sum, p) => sum + p.qty * p.unitCost,
    0
  );

  // Product Sales Analytics (includes 0-sale items)
  const productSales = finishedItems
    .map((prod) => {
      const matchingOrders = filteredOrders.filter((o) => o.productId === prod.id);
      const unitsSold = matchingOrders.reduce((s, o) => s + o.qty, 0);
      const revenue = matchingOrders.reduce((s, o) => s + o.qty * o.unitPrice, 0);
      return {
        id: prod.id,
        name: prod.name,
        shortName: shortenProductName(prod.name),
        unitsSold,
        revenue,
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold);

  const topCustomers = state.customers
    .map((c) => {
      const custOrders = filteredOrders.filter((o) => o.customerId === c.id);
      return {
        ...c,
        orderCount: custOrders.length,
        spend: custOrders.reduce((s, o) => s + o.qty * o.unitPrice, 0),
      };
    })
    .sort((a, b) => b.spend - a.spend);

  const pipeline = [
    { label: 'Pending', bar: 'bg-amber-500', ring: 'border-amber-200/70 bg-amber-50/40', text: 'text-amber-700' },
    { label: 'Confirmed', bar: 'bg-indigo-500', ring: 'border-indigo-200/70 bg-indigo-50/40', text: 'text-indigo-700' },
    { label: 'Ready to Ship', bar: 'bg-sky-500', ring: 'border-sky-200/70 bg-sky-50/40', text: 'text-sky-700' },
    { label: 'Shipped', bar: 'bg-emerald-500', ring: 'border-emerald-200/70 bg-emerald-50/40', text: 'text-emerald-700' },
  ].map((p) => ({
    ...p,
    count: filteredOrders.filter((o) => o.status === p.label).length,
  }));

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Operations Overview
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live Sync
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Real-time product performance, inventory valuation (₹), and order pipeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            Full Analytics
            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stock', true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5 text-slate-500" />
            Add Stock
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders', true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            New Order
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <DateFilterBar
        value={dateFilter}
        onChange={setDateFilter}
        ordersCount={filteredOrders.length}
        purchasesCount={filteredPurchases.length}
      />

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Stock Value
            </span>
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 ring-1 ring-indigo-100">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatINRCompact(totalStockValue)}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{state.stock.length} items</span>
            <span>·</span>
            <span>{totalUnits} units in warehouse</span>
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Sales Revenue
            </span>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-100">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatINRCompact(totalSalesRevenue)}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-emerald-700">{filteredOrders.length} orders</span>
            <span>·</span>
            <span>{openOrders.length} active</span>
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Stock Purchases
            </span>
            <span className="rounded-xl bg-violet-50 p-2.5 text-violet-600 ring-1 ring-violet-100">
              <ClipboardList className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatINRCompact(totalPurchaseSpend)}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{filteredPurchases.length}</span>
            <span>procurement entries</span>
          </div>
        </div>

        <div
          className={`group rounded-2xl border p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
            lowStockItems.length > 0
              ? 'border-amber-200/90 bg-gradient-to-br from-amber-50/70 via-white to-white'
              : 'border-slate-200/80 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Low Stock Alerts
            </span>
            <span className="rounded-xl bg-amber-100/90 p-2.5 text-amber-700 ring-1 ring-amber-200">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {lowStockItems.length}
            </span>
            {lowStockItems.length > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                Action Needed
              </span>
            )}
          </div>
          <div className="mt-1.5 text-xs text-slate-600">
            {lowStockItems.length > 0
              ? 'Items below minimum threshold'
              : 'All stock levels healthy'}
          </div>
        </div>
      </div>

      {/* CHARTS ROW 1 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900">
                Product Sales Performance
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Live revenue (₹) and units sold across finished products
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders', true)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              + Add Order
            </button>
          </div>

          <ProductSalesBarChart data={productSales} />
        </div>

        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900">
                Order Status Pipeline
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Live breakdown of orders by fulfillment stage
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Manage Orders →
            </button>
          </div>

          <div className="grid flex-1 grid-cols-2 gap-3">
            {pipeline.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => onNavigate('orders')}
                className={`flex flex-col justify-between rounded-xl border px-4 py-4 text-left transition hover:shadow-xs ${p.ring}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${p.text}`}>
                    {p.label}
                  </span>
                  <span className={`h-2.5 w-2.5 rounded-full ${p.bar}`} />
                </div>
                <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {p.count}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500">
            <span>Total Orders in Period</span>
            <strong className="font-bold text-slate-900 tabular-nums">
              {filteredOrders.length} orders ({openOrders.length} open)
            </strong>
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-7">
          <div className="mb-4 border-b border-slate-100 pb-4">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Sales vs. Purchases Trend (₹)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Revenue vs. stock purchase spend — &ldquo;Now (Live)&rdquo; updates automatically
            </p>
          </div>
          <SalesVsPurchasesTrendChart
            liveSales={totalSalesRevenue}
            livePurchases={totalPurchaseSpend}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900">
                Top Customers
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">Highest lifetime spend (₹)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('customers')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {topCustomers.slice(0, 4).map((c, idx) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs transition hover:border-slate-200 hover:bg-white"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-slate-900">{c.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {c.city} · {c.orderCount} {c.orderCount === 1 ? 'order' : 'orders'}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 font-bold text-slate-900 tabular-nums">
                  {formatINR(c.spend)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Low Stock Alerts
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Items currently at or below their minimum reorder quantity
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('stock')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            View Stock <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {lowStockItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-amber-200/80 bg-amber-50/40 px-4 py-3 text-xs transition hover:bg-amber-50/70"
            >
              <div className="min-w-0">
                <div className="truncate font-semibold text-slate-900">{item.name}</div>
                <div className="mt-0.5 text-slate-600">
                  Remaining:{' '}
                  <strong className="text-amber-800 tabular-nums">
                    {item.qty} {item.unit}
                  </strong>{' '}
                  <span className="text-slate-400">(Min: {item.minQty})</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => quickReorder(item.id)}
                className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-slate-800"
              >
                + Restock
              </button>
            </div>
          ))}
          {lowStockItems.length === 0 && (
            <div className="py-6 text-center text-xs text-slate-400 md:col-span-2">
              Everything is well stocked!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
