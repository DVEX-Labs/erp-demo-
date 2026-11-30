import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  Search,
  Trash2,
  Truck,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useErpStore } from '../store/useErpStore';
import { formatDateShort } from '../utils/format';

export type StaffTab = 'orders';

export const StaffEntryPage: React.FC = () => {
  const {
    state,
    createStaffOrder,
    updateOrderQty,
    setOrderStatus,
    deleteOrder,
  } = useErpStore();

  const finishedProducts = useMemo(
    () => state.stock.filter((s) => s.type === 'finished'),
    [state.stock]
  );

  // Combined Customer + Order Form
  const [selectedExistingId, setSelectedExistingId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [place, setPlace] = useState('');
  const [productId, setProductId] = useState(finishedProducts[0]?.id ?? '');
  const [qty, setQty] = useState(2);

  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!finishedProducts.some((p) => p.id === productId)) {
      setProductId(finishedProducts[0]?.id ?? '');
    }
  }, [finishedProducts, productId]);

  const handleSelectExisting = (custId: string) => {
    setSelectedExistingId(custId);
    if (!custId) {
      setCustomerName('');
      setPhone('');
      setPlace('');
      return;
    }
    const found = state.customers.find((c) => c.id === custId);
    if (found) {
      setCustomerName(found.name);
      setPhone(found.phone);
      setPlace(found.city);
    }
  };

  const selectedProduct = finishedProducts.find((p) => p.id === productId);
  const availStock = selectedProduct?.qty ?? 0;
  const formShortBy = Math.max(0, qty - availStock);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !productId || qty <= 0) return;

    createStaffOrder({
      existingCustomerId: selectedExistingId || undefined,
      customerName,
      phone,
      city: place,
      productId,
      qty,
    });

    setSelectedExistingId('');
    setCustomerName('');
    setPhone('');
    setPlace('');
    setQty(2);
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.orders;
    return state.orders.filter((ord) => {
      const cust = state.customers.find((c) => c.id === ord.customerId);
      const prod = state.stock.find((s) => s.id === ord.productId);
      return (
        ord.orderNo.toLowerCase().includes(q) ||
        (cust?.name.toLowerCase().includes(q) ?? false) ||
        (cust?.city.toLowerCase().includes(q) ?? false) ||
        (cust?.phone.toLowerCase().includes(q) ?? false) ||
        (prod?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [search, state.orders, state.customers, state.stock]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Order Management
        </h1>
        <p className="text-xs text-slate-500">
          Enter customer details &amp; product quantity in one simple form — stock deducts automatically (₹ prices hidden).
        </p>
      </div>

      {/* Combined Customer + Order Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">+ New Customer Order</h2>
            <p className="text-[11px] text-slate-500">
              Type a new customer or pick an existing buyer to auto-fill details
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-medium text-slate-500">
              Repeat Customer:
            </label>
            <select
              value={selectedExistingId}
              onChange={(e) => handleSelectExisting(e.target.value)}
              className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 focus:border-amber-500 focus:outline-none"
            >
              <option value="">+ New Customer</option>
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="mb-1 block text-[11px] font-medium text-slate-600">
              Customer Name *
            </label>
            <input
              required
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (selectedExistingId) setSelectedExistingId('');
              }}
              placeholder="e.g. Rahul Furniture Hub"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1 block text-[11px] font-medium text-slate-600">
              Phone Number *
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1 block text-[11px] font-medium text-slate-600">
              Place / City *
            </label>
            <input
              required
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              placeholder="e.g. Pune"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-6">
            <label className="mb-1 block text-[11px] font-medium text-slate-600">
              Purchase Product *
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
            >
              {finishedProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.qty} in stock)
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-[11px] font-medium text-slate-600">
              Quantity *
            </label>
            <input
              type="number"
              min={1}
              required
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              className="w-full rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-amber-700"
            >
              Submit Order
            </button>
          </div>
        </div>

        {/* Live Stock Availability Hint */}
        {selectedProduct && (
          <div className="flex items-center gap-2 text-xs">
            {formShortBy === 0 ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {availStock} units available — submitting will deduct {qty} automatically.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                {availStock} units in stock — {availStock} will be deducted now, {formShortBy} flagged for restocking in Admin.
              </span>
            )}
          </div>
        )}
      </form>

      {/* Orders List + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-900">
          All Orders ({filteredOrders.length})
        </h2>
        <div className="relative min-w-[230px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, place, phone..."
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer &amp; Contact</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 text-center font-medium">Quantity</th>
                <th className="px-4 py-3 font-medium">Stock Status</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((ord) => {
                const cust = state.customers.find((c) => c.id === ord.customerId);
                const prod = state.stock.find((s) => s.id === ord.productId);
                const short = Math.max(0, ord.qty - ord.deductedQty);
                const isShipped = ord.status === 'Shipped';

                return (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-900">{ord.orderNo}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateShort(ord.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{cust?.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {cust?.city} · {cust?.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {prod?.name}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {!isShipped ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateOrderQty(ord.id, ord.qty - 1)}
                            disabled={ord.qty <= 1}
                            className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            title="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[22px] font-mono font-bold text-slate-900">
                            {ord.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateOrderQty(ord.id, ord.qty + 1)}
                            className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100"
                            title="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900">{ord.qty}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isShipped ? (
                        <span className="font-medium text-emerald-700">Dispatched</span>
                      ) : short === 0 ? (
                        <span className="font-medium text-emerald-700">
                          Deducted ({ord.deductedQty}/{ord.qty})
                        </span>
                      ) : (
                        <span className="font-semibold text-rose-700">
                          Short {short} ({ord.deductedQty} deducted)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={ord.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {ord.status === 'Ready to Ship' && (
                          <button
                            type="button"
                            onClick={() => setOrderStatus(ord.id, 'Shipped')}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <Truck className="h-3 w-3" />
                            Mark Shipped
                          </button>
                        )}
                        {!isShipped && (
                          <button
                            type="button"
                            onClick={() => deleteOrder(ord.id)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete order & restore stock"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400">
                    No orders match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
