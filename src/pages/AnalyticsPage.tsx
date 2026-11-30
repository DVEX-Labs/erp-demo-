import React from 'react';
import {
  Download,
  IndianRupee,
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
import { downloadCSV, formatINR, formatINRCompact } from '../utils/format';

function shortenProductName(name: string): string {
  const words = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
  return words.slice(0, 2).join(' ');
}

export const AnalyticsPage: React.FC = () => {
  const { state, notify } = useErpStore();

  const finishedItems = state.stock.filter((s) => s.type === 'finished');
  const rawItems = state.stock.filter((s) => s.type === 'raw');

  const finishedValue = finishedItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const rawValue = rawItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const totalStockValue = finishedValue + rawValue;

  const totalSalesRevenue = state.orders.reduce(
    (sum, o) => sum + o.qty * o.unitPrice,
    0
  );
  const totalPurchaseSpend = state.purchases.reduce(
    (sum, p) => sum + p.qty * p.unitCost,
    0
  );
  const netMarginSpread = totalSalesRevenue - totalPurchaseSpend;

  const productSales = finishedItems
    .map((prod) => {
      const matchingOrders = state.orders.filter((o) => o.productId === prod.id);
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

  const topPurchasedItems = state.stock
    .map((item) => {
      const itemPurchases = state.purchases.filter((p) => p.materialId === item.id);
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
      state.orders.map((o) => {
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Sales &amp; Inventory Analytics
          </h1>
          <p className="text-xs text-slate-500">
            Track top &amp; low selling products, sales vs. purchases (₹), and customer/purchase totals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportStock}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export Stock CSV
          </button>
          <button
            type="button"
            onClick={handleExportOrders}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export Orders CSV
          </button>
        </div>
      </div>

      {/* 4 Financial Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Sales (Orders)</span>
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">
            {formatINRCompact(totalSalesRevenue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Exact: {formatINR(totalSalesRevenue)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Material Purchases</span>
            <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-indigo-700">
            {formatINRCompact(totalPurchaseSpend)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Exact: {formatINR(totalPurchaseSpend)} ({state.purchases.length} POs)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Sales − Purchases</span>
            <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div
            className={`mt-2 text-2xl font-bold ${
              netMarginSpread >= 0 ? 'text-slate-900' : 'text-rose-700'
            }`}
          >
            {formatINRCompact(netMarginSpread)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Net operating spread
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Stock Valuation</span>
            <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {formatINRCompact(totalStockValue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Finished {formatINRCompact(finishedValue)} · Raw {formatINRCompact(rawValue)}
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-3 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Product Sales Chart (High vs. Low Selling)
            </h2>
            <p className="text-xs text-slate-500">
              Compare units sold &amp; revenue (₹) across every product
            </p>
          </div>
          {productSales.length > 0 && (
            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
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

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Stock Value Breakdown (₹)
            </h2>
            <p className="text-xs text-slate-500">
              Finished Products vs. Raw Materials share
            </p>
          </div>
          <StockDonutChart finishedValue={finishedValue} rawValue={rawValue} />
        </div>
      </div>

      {/* Charts Row 2: Sales vs Purchases Trend + Customers/Suppliers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-3 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Sales vs. Purchases Trend Chart (₹)
            </h2>
            <p className="text-xs text-slate-500">
              Revenue vs. raw material spend (Now updates live with Orders &amp; POs)
            </p>
          </div>
          <SalesVsPurchasesTrendChart
            liveSales={totalSalesRevenue}
            livePurchases={totalPurchaseSpend}
          />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2.5 text-sm font-semibold text-slate-900">
              Top Customers (₹)
            </h2>
            <div className="space-y-2">
              {topCustomers.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {c.city} · {c.orderCount} orders
                    </div>
                  </div>
                  <div className="font-bold text-slate-900">{formatINR(c.spend)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2.5 text-sm font-semibold text-slate-900">
              Top Purchased Materials (₹)
            </h2>
            <div className="space-y-2">
              {topPurchasedItems.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{item.name}</div>
                    <div className="text-[11px] text-slate-500">
                      +{item.totalQty} {item.unit} ({item.purchaseCount} purchases)
                    </div>
                  </div>
                  <div className="font-bold text-slate-900">{formatINR(item.spend)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Product Sales Ranking Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">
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
