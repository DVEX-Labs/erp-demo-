import React, { useMemo, useState } from 'react';
import {
  IndianRupee,
  Pencil,
  Phone,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { useErpStore } from '../store/useErpStore';
import { Customer } from '../types/erp';
import { formatINR, formatINRCompact } from '../utils/format';

type SortKey = 'spend' | 'orders' | 'name';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export const CustomersPage: React.FC = () => {
  const { state, addCustomer, updateCustomer, deleteCustomer } = useErpStore();

  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editName, setEditName] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const [sortBy, setSortBy] = useState<SortKey>('spend');
  const [search, setSearch] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCustomer({ name, city, phone });
    setName('');
    setCity('');
    setPhone('');
    setAddOpen(false);
  };

  const openEditModal = (cust: Customer) => {
    setEditingCustomer(cust);
    setEditName(cust.name);
    setEditCity(cust.city);
    setEditPhone(cust.phone);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer || !editName.trim()) return;
    updateCustomer(editingCustomer.id, {
      name: editName,
      city: editCity,
      phone: editPhone,
    });
    setEditingCustomer(null);
  };

  const enrichedCustomers = useMemo(() => {
    return state.customers.map((cust) => {
      const custOrders = state.orders.filter((o) => o.customerId === cust.id);
      const spend = custOrders.reduce((s, o) => s + o.qty * o.unitPrice, 0);
      return {
        ...cust,
        orderCount: custOrders.length,
        spend,
      };
    });
  }, [state.customers, state.orders]);

  const totalSpend = enrichedCustomers.reduce((s, c) => s + c.spend, 0);
  const avgSpend =
    enrichedCustomers.length > 0
      ? Math.round(totalSpend / enrichedCustomers.length)
      : 0;
  const activeBuyers = enrichedCustomers.filter((c) => c.orderCount > 0).length;
  const totalCustomerOrders = enrichedCustomers.reduce((s, c) => s + c.orderCount, 0);
  const avgOrdersPerCustomer =
    enrichedCustomers.length > 0
      ? (totalCustomerOrders / enrichedCustomers.length).toFixed(1)
      : '0.0';

  const visibleCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'spend') return b.spend - a.spend || b.orderCount - a.orderCount;
        if (sortBy === 'orders') return b.orderCount - a.orderCount || b.spend - a.spend;
        return a.name.localeCompare(b.name);
      });
  }, [enrichedCustomers, search, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Customers &amp; Dealers
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Add B2B dealers or retail buyers and track their total orders and spend (₹).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Customer
        </button>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Customers
            </span>
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 ring-1 ring-indigo-100">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {state.customers.length}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Registered B2B &amp; retail buyers
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Lifetime Spend
            </span>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-100">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {formatINRCompact(totalSpend)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Exact: {formatINR(totalSpend)}
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Avg. Spend / Customer
            </span>
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600 ring-1 ring-amber-100">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatINRCompact(avgSpend)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Exact: {formatINR(avgSpend)} · {activeBuyers} active
          </div>
        </div>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Customer Orders
            </span>
            <span className="rounded-xl bg-sky-50 p-2.5 text-sky-600 ring-1 ring-sky-100">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {totalCustomerOrders}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {avgOrdersPerCustomer} avg orders / customer
          </div>
        </div>
      </div>

      {/* Sort + Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-slate-500">Sort by:</span>
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1">
            {[
              { id: 'spend' as const, label: 'Highest Spend' },
              { id: 'orders' as const, label: 'Most Orders' },
              { id: 'name' as const, label: 'A–Z' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  sortBy === s.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, city, phone..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Customer Name</th>
                <th className="px-4 py-3.5 font-semibold">City</th>
                <th className="px-4 py-3.5 font-semibold">Phone</th>
                <th className="px-4 py-3.5 text-right font-semibold">Orders</th>
                <th className="px-4 py-3.5 text-right font-semibold">Total Spend (₹)</th>
                <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleCustomers.map((cust) => (
                <tr key={cust.id} className="transition hover:bg-slate-50/80">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-[11px] font-bold text-white">
                        {getInitials(cust.name)}
                      </span>
                      <span className="font-semibold text-slate-900">{cust.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{cust.city}</td>
                  <td className="px-4 py-3.5">
                    <a
                      href={`tel:${cust.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-slate-900"
                    >
                      <Phone className="h-3 w-3 text-slate-400" />
                      <span className="tabular-nums">{cust.phone}</span>
                    </a>
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {cust.orderCount}
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                    {formatINR(cust.spend)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(cust)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        title="Edit customer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomer(cust.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="Delete customer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleCustomers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-400">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup Modal: Edit Customer */}
      <Modal
        open={Boolean(editingCustomer)}
        onClose={() => setEditingCustomer(null)}
        title="Edit Customer / Dealer"
        subtitle="Update customer contact details."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Customer / Firm Name *
            </label>
            <input
              required
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">City</label>
              <input
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Phone</label>
              <input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingCustomer(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Popup Modal: Add Customer */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Customer / Dealer"
        subtitle="New customers become available immediately in Orders and Staff."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAdd} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Customer / Firm Name *
            </label>
            <input
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Royal Living Showrooms"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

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
              Add Customer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
