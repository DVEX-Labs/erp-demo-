import React, { useMemo, useState } from 'react';
import {
  Download,
  IndianRupee,
  ShoppingCart,
  TrendingUp,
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
import { downloadCSV, formatINR, formatINRCompact } from '../utils/format';

function shortenProductName(name: string): string {
  const words = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
  return words.slice(0, 2).join(' ');
}

export const AnalyticsPage: React.FC = () => {
  const { state, notify } = useErpStore();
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
  const rawItems = state.stock.filter((s) => s.type === 'raw');

  const finishedValue = finishedItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const rawValue = rawItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const totalStockValue = finishedValue + rawValue;

  const totalSalesRevenue = filteredOrders.reduce(
    (sum, o) => sum + o.qty * o.unitPrice,
    0
  );
  const totalPurchaseSpend = filteredPurchases.reduce(
    (sum, p) => sum + p.qty * p.unitCost,
    0
  );
  const netMarginSpread = totalSalesRevenue - totalPurchaseSpend;
  const marginPct =
    totalSalesRevenue > 0
      ? Math.round((netMarginSpread / totalSalesRevenue) * 100)
      : 0;

  const productSales = finishedItems
    .map((prod) => {
      const matchingOrders = filteredOrders.filter((o) => o.productId === prod.id);
      const unitsSold = matchingOrders.reduce((s, o) => s + o.qty, 0);
      const revenue = matchingOrders.reduce((s, o) => s + o.qty * o.unitPrice, 0);
      return {
        id: prod.id,
        code: prod.code,
        name: prod.name,
        shortName: shortenProductName(prod.name),
        unitPrice: prod.price,
        inStock: prod.qty,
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

  const topPurchasedItems = state.stock
    .map((item) => {
      const itemPurchases = filteredPurchases.filter((p) => p.materialId === item.id);
      return {
        ...item,
        purchaseCount: itemPurchases.length,
        totalQty: itemPurchases.reduce((s, p) => s + p.qty, 0),
        spend: itemPurchases.reduce((s, p) => s + p.qty * p.unitCost, 0),
      };
    })
    .filter((x) => x.purchaseCount > 0)
    .sort((a, b) => b.spend - a.spend);

  const handleExportOrders = () => {
    downloadCSV(
      'woodberry-orders-analytics.csv',
      ['OrderNo', 'Date', 'Customer', 'City', 'Product', 'Qty', 'UnitPriceINR', 'TotalINR', 'Status'],
      filteredOrders.map((o) => {
        const cust = state.customers.find((c) => c.id === o.customerId);
        const prod = state.stock.find((s) => s.id === o.productId);
        return [
          o.orderNo,
          o.createdAt,
          cust?.name ?? '',
          cust?.city ?? '',
          prod?.name ?? '',
          o.qty,
          o.unitPrice,
          o.qty * o.unitPrice,
          o.status,
        ];
      })
    );
    notify('Downloaded Orders Analytics CSV.');
  };

  const handleExportStock = () => {
    downloadCSV(
      'woodberry-stock-valuation.csv',
      ['Code', 'ItemName', 'Type', 'Qty', 'Unit', 'PriceINR', 'ValuationINR'],
      state.stock.map((s) => [
        s.code,
        s.name,
        s.type,
        s.qty,
        s.unit,
        s.price,
        s.qty * s.price,
      ])
    );
    notify('Downloaded Stock Valuation CSV.');
  };

  return (
    <div className="space-y-6">
      {/* Header + CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sales &amp; Inventory Analytics
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Track top &amp; low selling products, sales vs. purchases (₹), and customer/purchase totals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportStock}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Export Stock CSV
          </button>
          <button
            type="button"
            onClick={handleExportOrders}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export Orders CSV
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

      {/* 4 Financial Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Sales (Orders)
            </span>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-100">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {formatINRCompact(totalSalesRevenue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Exact: {formatINR(totalSalesRevenue)}
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Material Purchases
            </span>
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 ring-1 ring-indigo-100">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-indigo-700 tabular-nums">
            {formatINRCompact(totalPurchaseSpend)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Exact: {formatINR(totalPurchaseSpend)} ({filteredPurchases.length} POs)
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Sales − Purchases
            </span>
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600 ring-1 ring-amber-100">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div
            className={`mt-3 text-2xl font-bold tracking-tight tabular-nums ${
              netMarginSpread >= 0 ? 'text-slate-900' : 'text-rose-700'
            }`}
          >
            {formatINRCompact(netMarginSpread)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {totalSalesRevenue > 0
              ? `${marginPct}% net operating margin`
              : 'Net operating spread'}
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Stock Valuation
            </span>
            <span className="rounded-xl bg-slate-100 p-2.5 text-slate-700 ring-1 ring-slate-200">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatINRCompact(totalStockValue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Finished {formatINRCompact(finishedValue)} · Raw {formatINRCompact(rawValue)}
          </div>
        </div>
      </div>

      {/* Charts Row 1: Product Sales (Left) + Sales vs Purchases Trend (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-6">
          <div className="mb-4 border-b border-slate-100 pb-4">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Product Sales Chart (High vs. Low Selling)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Compare units sold &amp; revenue (₹) across every product
            </p>
          </div>
          <ProductSalesBarChart data={productSales} />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-6">
          <div className="mb-4 border-b border-slate-100 pb-4">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Sales vs. Purchases Trend Chart (₹)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Revenue vs. raw material spend (Now updates live with Orders &amp; POs)
            </p>
          </div>
          <SalesVsPurchasesTrendChart
            liveSales={totalSalesRevenue}
            livePurchases={totalPurchaseSpend}
          />
        </div>
      </div>

      {/* Row 2: Top Customers (Left) + Top Purchased Materials (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-6">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Top Customers (₹)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Highest customer spend for the selected period
            </p>
          </div>
          <div className="space-y-2.5">
            {topCustomers.slice(0, 3).map((c, idx) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs transition hover:border-slate-200 hover:bg-white"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-[11px] font-bold text-white">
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

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-6">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Top Purchased Materials (₹)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Raw materials procured for the selected period
            </p>
          </div>
          <div className="space-y-2.5">
            {topPurchasedItems.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs transition hover:border-slate-200 hover:bg-white"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-slate-900">{item.name}</div>
                  <div className="text-[11px] text-slate-500">
                    +{item.totalQty} {item.unit} ({item.purchaseCount}{' '}
                    {item.purchaseCount === 1 ? 'purchase' : 'purchases'})
                  </div>
                </div>
                <div className="shrink-0 font-bold text-slate-900 tabular-nums">
                  {formatINR(item.spend)}
                </div>
              </div>
            ))}
            {topPurchasedItems.length === 0 && (
              <div className="py-4 text-center text-xs text-slate-400">
                No purchases recorded in this period.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Sales Ranking Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-bold tracking-tight text-slate-900">
            All Products Sales Ranking
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 text-right font-medium">Unit Price (₹)</th>
                <th className="px-4 py-3 text-right font-medium">In Stock</th>
                <th className="px-4 py-3 text-right font-medium">Units Sold</th>
                <th className="px-4 py-3 text-right font-medium">Sales Revenue (₹)</th>
                <th className="px-4 py-3 font-medium">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {productSales.map((p, idx) => {
                const isBest = idx === 0 && p.unitsSold > 0;
                const isLow =
                  p.unitsSold === 0 || (productSales.length > 1 && idx === productSales.length - 1);
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="font-mono text-[11px] text-slate-400">{p.code}</div>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {formatINR(p.unitPrice)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-700">
                      {p.inStock}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                      {p.unitsSold}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      {formatINR(p.revenue)}
                    </td>
                    <td className="px-4 py-3">
                      {isBest ? (
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          Top Seller
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                          Low Sales
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          Active
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
