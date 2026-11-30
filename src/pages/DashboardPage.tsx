import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  IndianRupee,
  Plus,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  ProductSalesBarChart,
  SalesVsPurchasesTrendChart,
  StockDonutChart,
} from '../components/AnalyticsCharts';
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

  const finishedItems = state.stock.filter((s) => s.type === 'finished');
  const rawItems = state.stock.filter((s) => s.type === 'raw');

  const finishedValue = finishedItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const rawValue = rawItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const totalStockValue = finishedValue + rawValue;
  const totalUnits = state.stock.reduce((sum, s) => sum + s.qty, 0);

  const lowStockItems = state.stock.filter((s) => s.qty <= s.minQty);
  const openOrders = state.orders.filter((o) => o.status !== 'Shipped');

  const totalSalesRevenue = state.orders.reduce(
    (sum, o) => sum + o.qty * o.unitPrice,
    0
  );
  const totalPurchaseSpend = state.purchases.reduce(
    (sum, p) => sum + p.qty * p.unitCost,
    0
  );

  // Product Sales Analytics (includes 0-sale items)
  const productSales = finishedItems
    .map((prod) => {
      const matchingOrders = state.orders.filter((o) => o.productId === prod.id);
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

  const bestSeller = productSales[0];
  const lowestSeller = productSales[productSales.length - 1];

  const topCustomers = state.customers
    .map((c) => {
      const custOrders = state.orders.filter((o) => o.customerId === c.id);
      return {
        ...c,
        orderCount: custOrders.length,
        spend: custOrders.reduce((s, o) => s + o.qty * o.unitPrice, 0),
      };
    })
    .sort((a, b) => b.spend - a.spend);

  const pipeline = [
    { label: 'Pending', bar: 'bg-amber-500' },
    { label: 'Confirmed', bar: 'bg-indigo-500' },
    { label: 'Ready to Ship', bar: 'bg-sky-500' },
    { label: 'Shipped', bar: 'bg-emerald-500' },
  ].map((p) => ({
    ...p,
    count: state.orders.filter((o) => o.status === p.label).length,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Wood Berry Designs ERP — Overview
          </h1>
          <p className="text-xs text-slate-500">
            Live visual charts for product sales, stock value (₹), and purchases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Full Analytics →
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stock', true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Stock
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders', true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            <Plus className="h-3.5 w-3.5" />
            New Order
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Stock Value</span>
            <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatINRCompact(totalStockValue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {state.stock.length} items · {totalUnits} units total
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Sales Revenue</span>
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatINRCompact(totalSalesRevenue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {state.orders.length} orders ({openOrders.length} active)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Stock Purchases</span>
            <span className="rounded-lg bg-violet-50 p-2 text-violet-600">
              <ClipboardList className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatINRCompact(totalPurchaseSpend)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {state.purchases.length} purchases recorded
          </div>
        </div>

        <div
          className={`rounded-xl border p-4 shadow-sm ${
            lowStockItems.length > 0
              ? 'border-amber-200 bg-amber-50/50'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Low Stock Alerts</span>
            <span className="rounded-lg bg-amber-100 p-2 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{lowStockItems.length}</div>
          <div className="mt-1 text-xs text-slate-600">
            {lowStockItems.length > 0 ? 'Items need restock' : 'All stock levels healthy'}
          </div>
        </div>
      </div>

      {/* CHARTS ROW 1 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Product Sales Chart (High vs. Low Selling)
              </h2>
              <p className="text-xs text-slate-500">
                Live revenue (₹) and units sold for every finished product
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders', true)}
              className="text-xs font-medium text-amber-700 hover:text-amber-800"
            >
              Add Order →
            </button>
          </div>

          {productSales.length > 0 && (
            <div className="mt-3 mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {bestSeller && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
                  <TrendingUp className="h-4 w-4 shrink-0 text-emerald-600" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase text-emerald-700">
                      Selling Most
                    </div>
                    <div className="truncate font-bold text-slate-900">
                      {bestSeller.name} ({bestSeller.unitsSold} sold)
                    </div>
                  </div>
                </div>
              )}
              {lowestSeller && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs">
                  <TrendingDown className="h-4 w-4 shrink-0 text-rose-600" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase text-rose-700">
                      Selling Low
                    </div>
                    <div className="truncate font-bold text-slate-900">
                      {lowestSeller.name} ({lowestSeller.unitsSold} sold)
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <ProductSalesBarChart data={productSales} />
        </div>

        <div className="flex flex-col justify-between gap-5 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Stock Value Donut Chart (₹)
                </h2>
                <p className="text-xs text-slate-500">Finished Products vs. Raw Materials</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('stock')}
                className="text-xs font-medium text-amber-700 hover:text-amber-800"
              >
                Open Stock →
              </button>
            </div>
            <StockDonutChart
              finishedValue={finishedValue}
              rawValue={rawValue}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Order Status Pipeline</h2>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="text-xs font-medium text-amber-700 hover:text-amber-800"
              >
                Manage Orders →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {pipeline.map((p) => (
                <div
                  key={p.label}
                  className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5"
                >
                  <div className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                    {p.label}
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-lg font-bold text-slate-900">{p.count}</span>
                    <span className={`h-2 w-2 rounded-full ${p.bar}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-3 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Sales vs. Purchases Trend Chart (₹)
            </h2>
            <p className="text-xs text-slate-500">
              Revenue vs. stock purchase spend — &ldquo;Now (Live)&rdquo; updates automatically
            </p>
          </div>
          <SalesVsPurchasesTrendChart
            liveSales={totalSalesRevenue}
            livePurchases={totalPurchaseSpend}
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Top Customers &amp; Total Spend (₹)
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('customers')}
              className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800"
            >
              All Customers <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {topCustomers.slice(0, 4).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-900">{c.name}</div>
                  <div className="text-slate-500">
                    {c.city} · {c.orderCount} orders
                  </div>
                </div>
                <div className="font-bold text-slate-900">{formatINR(c.spend)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">Low Stock Alerts</h2>
          <button
            type="button"
            onClick={() => onNavigate('stock')}
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800"
          >
            View Stock <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {lowStockItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-amber-100 bg-amber-50/40 px-3.5 py-2.5 text-xs"
            >
              <div>
                <div className="font-semibold text-slate-900">{item.name}</div>
                <div className="text-slate-500">
                  Left: <strong>{item.qty}</strong> {item.unit} (Min: {item.minQty})
                </div>
              </div>
              <button
                type="button"
                onClick={() => quickReorder(item.id)}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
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
