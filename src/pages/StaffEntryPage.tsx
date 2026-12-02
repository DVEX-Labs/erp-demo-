import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Search,
  Trash2,
  Truck,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useErpStore } from '../store/useErpStore';
import { OrderStatus } from '../types/erp';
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

  // New Order Modal + Form State
  const [addOpen, setAddOpen] = useState(false);
  const [selectedExistingId, setSelectedExistingId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [place, setPlace] = useState('');
  const [productId, setProductId] = useState(finishedProducts[0]?.id ?? '');
  const [qty, setQty] = useState(2);

  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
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
    setAddOpen(false);
  };

  const openOrdersCount = state.orders.filter((o) => o.status !== 'Shipped').length;
  const pendingCount = state.orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Confirmed'
  ).length;
  const readyToShipCount = state.orders.filter((o) => o.status === 'Ready to Ship').length;
  const shippedCount = state.orders.filter((o) => o.status === 'Shipped').length;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((ord) => {
      if (statusFilter !== 'All' && ord.status !== statusFilter) return false;
      if (!q) return true;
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
  }, [search, statusFilter, state.orders, state.customers, state.stock]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Order Management
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Create customer orders and manage dispatch — stock deducts automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          New Order
        </button>
      </div>

      {/* 4 Staff Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setStatusFilter('All')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Open Orders
            </span>
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 ring-1 ring-indigo-100">
              <ClipboardList className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {openOrdersCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {state.orders.length} total orders recorded
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'Pending' ? 'All' : 'Pending')
          }
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pending / Confirming
            </span>
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600 ring-1 ring-amber-100">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {pendingCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Awaiting confirmation or packing
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'Ready to Ship' ? 'All' : 'Ready to Ship')
          }
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ready to Ship
            </span>
            <span className="rounded-xl bg-sky-50 p-2.5 text-sky-600 ring-1 ring-sky-100">
              <PackageCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-sky-700 tabular-nums">
            {readyToShipCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Packed and ready for dispatch
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'Shipped' ? 'All' : 'Shipped')
          }
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Shipped
            </span>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-100">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {shippedCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Dispatched to customers
          </div>
        </button>
      </div>

      {/* Segmented Status Filter + Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1">
          {(['All', 'Pending', 'Confirmed', 'Ready to Ship', 'Shipped'] as const).map(
            (st) => {
              const count =
                st === 'All'
                  ? state.orders.length
                  : state.orders.filter((o) => o.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {st} ({count})
                </button>
              );
            }
          )}
        </div>

        <div className="relative min-w-[230px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, place..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Order</th>
                <th className="px-4 py-3.5 font-semibold">Customer &amp; Contact</th>
                <th className="px-4 py-3.5 font-semibold">Product</th>
                <th className="px-4 py-3.5 text-center font-semibold">Quantity</th>
                <th className="px-4 py-3.5 font-semibold">Stock Status</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((ord) => {
                const cust = state.customers.find((c) => c.id === ord.customerId);
                const prod = state.stock.find((s) => s.id === ord.productId);
                const inStock = prod?.qty ?? 0;
                const deducted = Number(ord.deductedQty) || 0;
                const stillNeeded = Math.max(0, ord.qty - deducted);
                const shortBy = Math.max(0, stillNeeded - inStock);
                const isShipped = ord.status === 'Shipped';

                return (
                  <tr key={ord.id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-bold text-slate-900">{ord.orderNo}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateShort(ord.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{cust?.name}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                        <span>{cust?.city}</span>
                        <span>·</span>
                        <a
                          href={`tel:${(cust?.phone ?? '').replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1 hover:text-slate-900"
                        >
                          <Phone className="h-2.5 w-2.5 text-slate-400" />
                          <span>{cust?.phone}</span>
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {prod?.name}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {!isShipped ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateOrderQty(ord.id, ord.qty - 1)}
                            disabled={ord.qty <= 1}
                            className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
                            title="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[22px] font-mono font-bold text-slate-900 tabular-nums">
                            {ord.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateOrderQty(ord.id, ord.qty + 1)}
                            className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 transition hover:bg-slate-100"
                            title="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          {ord.qty}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {isShipped ? (
                        <span className="font-medium text-emerald-700">Dispatched</span>
                      ) : stillNeeded === 0 ? (
                        <span className="font-medium text-emerald-700">
                          Deducted ({deducted}/{ord.qty})
                        </span>
                      ) : shortBy > 0 ? (
                        <span className="font-semibold text-rose-700">
                          Short {shortBy} ({deducted} deducted)
                        </span>
                      ) : (
                        <span className="font-medium text-emerald-700">
                          Ready ({inStock} in stock)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge label={ord.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {ord.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => setOrderStatus(ord.id, 'Confirmed')}
                            className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-indigo-700"
                          >
                            Confirm
                          </button>
                        )}
                        {ord.status === 'Confirmed' && shortBy === 0 && (
                          <button
                            type="button"
                            onClick={() => setOrderStatus(ord.id, 'Ready to Ship')}
                            className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-sky-700"
                          >
                            Mark Ready
                          </button>
                        )}
                        {ord.status === 'Ready to Ship' && (
                          <button
                            type="button"
                            onClick={() => setOrderStatus(ord.id, 'Shipped')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-emerald-700"
                          >
                            <Truck className="h-3 w-3" />
                            Mark Shipped
                          </button>
                        )}
                        {!isShipped && (
                          <button
                            type="button"
                            onClick={() => deleteOrder(ord.id)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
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
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-400">
                    No orders match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup Modal: New Customer Order */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="New Customer Order"
        subtitle="Type a new customer or pick an existing buyer to auto-fill details."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Repeat Customer (Optional)
            </label>
            <select
              value={selectedExistingId}
              onChange={(e) => handleSelectExisting(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-slate-700 focus:border-amber-500 focus:outline-none"
            >
              <option value="">+ New Customer</option>
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Customer Name *
            </label>
            <input
              required
              autoFocus
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (selectedExistingId) setSelectedExistingId('');
              }}
              placeholder="e.g. Rahul Furniture Hub"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Phone Number *
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Place / City *
              </label>
              <input
                required
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="e.g. Pune"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block font-medium text-slate-700">
                Product *
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              >
                {finishedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.qty} in stock)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Quantity *
              </label>
              <input
                type="number"
                min={1}
                required
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {selectedProduct && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                formShortBy === 0
                  ? 'border-emerald-200/80 bg-emerald-50/50 text-emerald-800'
                  : 'border-amber-200/80 bg-amber-50/50 text-amber-800'
              }`}
            >
              {formShortBy === 0 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {availStock} units available — will deduct {qty} automatically.
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    {availStock} in stock — {formShortBy} flagged for restocking in Admin.
                  </span>
                </>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-slate-300 px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800"
            >
              Submit Order
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
