import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  PackageCheck,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useErpStore } from '../store/useErpStore';
import { PurchaseStatus, StockType } from '../types/erp';
import { formatDateShort, formatINR, formatINRCompact } from '../utils/format';

export const PurchasesPage: React.FC = () => {
  const { state, createPurchase, receivePurchase, deletePurchase } = useErpStore();

  const rawMaterials = useMemo(
    () => state.stock.filter((s) => s.type === 'raw'),
    [state.stock]
  );
  const finishedProducts = useMemo(
    () => state.stock.filter((s) => s.type === 'finished'),
    [state.stock]
  );

  const defaultItem = rawMaterials[0] ?? state.stock[0];
  const [addOpen, setAddOpen] = useState(false);
  const [isNewItem, setIsNewItem] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<StockType>('raw');
  const [newUnit, setNewUnit] = useState('pcs');
  const [itemId, setItemId] = useState(defaultItem?.id ?? '');
  const [qty, setQty] = useState(20);
  const [unitCost, setUnitCost] = useState(defaultItem?.price ?? 500);
  const [note, setNote] = useState('');
  const [receiveNow, setReceiveNow] = useState(true);
  const [filter, setFilter] = useState<'All' | PurchaseStatus>('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const found = state.stock.find((s) => s.id === itemId);
    if (!found && defaultItem) {
      setItemId(defaultItem.id);
      setUnitCost(defaultItem.price);
    }
  }, [state.stock, itemId, defaultItem]);

  const handleSelectItem = (nextId: string) => {
    setItemId(nextId);
    const found = state.stock.find((s) => s.id === nextId);
    if (found) setUnitCost(found.price);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (qty <= 0) return;

    if (isNewItem) {
      if (!newName.trim()) return;
      createPurchase({
        newItem: { name: newName, type: newType, unit: newUnit },
        qty,
        unitCost,
        note,
        receiveImmediately: receiveNow,
      });
    } else {
      if (!itemId) return;
      createPurchase({
        materialId: itemId,
        qty,
        unitCost,
        note,
        receiveImmediately: receiveNow,
      });
    }

    setIsNewItem(false);
    setNewName('');
    setNewType('raw');
    setNewUnit('pcs');
    setQty(20);
    setNote('');
    setReceiveNow(true);
    setAddOpen(false);
  };

  const draftTotal = Math.max(0, qty) * Math.max(0, unitCost);
  const totalSpend = state.purchases.reduce((s, p) => s + p.qty * p.unitCost, 0);
  const orderedCount = state.purchases.filter((p) => p.status === 'Ordered').length;
  const receivedCount = state.purchases.filter((p) => p.status === 'Received').length;

  const visiblePurchases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.purchases.filter((po) => {
      if (filter !== 'All' && po.status !== filter) return false;
      if (!q) return true;
      const item = state.stock.find((m) => m.id === po.materialId);
      return (
        po.poNo.toLowerCase().includes(q) ||
        po.note.toLowerCase().includes(q) ||
        (item?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [state.purchases, state.stock, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Stock Purchases &amp; Restocking
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Record materials or products purchased for your factory — synced with Stock and Analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Purchase
        </button>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setFilter('All')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Purchase Spend
            </span>
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 ring-1 ring-indigo-100">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatINRCompact(totalSpend)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Exact: {formatINR(totalSpend)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilter('All')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Purchase Orders
            </span>
            <span className="rounded-xl bg-violet-50 p-2.5 text-violet-600 ring-1 ring-violet-100">
              <ClipboardList className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {state.purchases.length}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Total procurement entries
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'Received' ? 'All' : 'Received')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Received in Stock
            </span>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-100">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {receivedCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Added to warehouse inventory
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'Ordered' ? 'All' : 'Ordered')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pending Delivery
            </span>
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600 ring-1 ring-amber-100">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-amber-700 tabular-nums">
            {orderedCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Awaiting supplier arrival
          </div>
        </button>
      </div>

      {/* Segmented Filter + Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1">
          {[
            { id: 'All' as const, label: `All (${state.purchases.length})` },
            { id: 'Received' as const, label: `Received (${receivedCount})` },
            { id: 'Ordered' as const, label: `Ordered (${orderedCount})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                filter === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search PO #, item, supplier..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Purchases History Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Purchase #</th>
                <th className="px-4 py-3.5 font-semibold">Item</th>
                <th className="px-4 py-3.5 text-right font-semibold">Qty</th>
                <th className="px-4 py-3.5 text-right font-semibold">Unit Cost (₹)</th>
                <th className="px-4 py-3.5 text-right font-semibold">Total Cost (₹)</th>
                <th className="px-4 py-3.5 font-semibold">Purchased From</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visiblePurchases.map((po) => {
                const item = state.stock.find((m) => m.id === po.materialId);
                const isOrdered = po.status === 'Ordered';
                return (
                  <tr key={po.id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-bold text-slate-900">{po.poNo}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateShort(po.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {item?.name ?? 'Item'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item?.type === 'raw' ? 'Raw Material' : 'Finished Product'}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-700 tabular-nums">
                      +{po.qty} {item?.unit}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-600 tabular-nums">
                      {formatINR(po.unitCost)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {formatINR(po.qty * po.unitCost)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{po.note || '—'}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={isOrdered ? 'Ordered' : 'Added to Stock'}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {isOrdered && (
                          <button
                            type="button"
                            onClick={() => receivePurchase(po.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-emerald-700"
                          >
                            <PackageCheck className="h-3 w-3" />
                            Receive
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deletePurchase(po.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete purchase & revert stock"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visiblePurchases.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-xs text-slate-400">
                    No purchases found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup Modal: Record Stock Purchase */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Record Stock Purchase"
        subtitle="Adds purchased quantity directly into Stock."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="font-medium text-slate-700">
                {isNewItem ? 'New Material / Product *' : 'Material / Product *'}
              </label>
              <button
                type="button"
                onClick={() => {
                  const next = !isNewItem;
                  setIsNewItem(next);
                  if (next) {
                    setUnitCost(newType === 'raw' ? 500 : 15000);
                  } else if (defaultItem) {
                    const found = state.stock.find((s) => s.id === itemId);
                    if (found) setUnitCost(found.price);
                  }
                }}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
              >
                {isNewItem ? '← Select existing item' : '+ Add New Item'}
              </button>
            </div>

            {!isNewItem ? (
              <select
                value={itemId}
                onChange={(e) => handleSelectItem(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              >
                {rawMaterials.length > 0 && (
                  <optgroup label="Raw Materials">
                    {rawMaterials.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.qty} {item.unit} left)
                      </option>
                    ))}
                  </optgroup>
                )}
                {finishedProducts.length > 0 && (
                  <optgroup label="Finished Products">
                    {finishedProducts.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.qty} {item.unit} left)
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            ) : (
              <div className="space-y-3 rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-3">
                <input
                  required
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Teak Wood Planks or Oak Side Table"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-amber-500 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Type
                    </label>
                    <select
                      value={newType}
                      onChange={(e) => {
                        const next = e.target.value as StockType;
                        setNewType(next);
                        setNewUnit(next === 'raw' ? 'pcs' : 'units');
                        setUnitCost(next === 'raw' ? 500 : 15000);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="raw">Raw Material</option>
                      <option value="finished">Finished Product</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      Unit
                    </label>
                    <input
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      placeholder="pcs / planks / units"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Quantity *</label>
              <input
                type="number"
                min={1}
                required
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Unit Cost (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={unitCost}
                onChange={(e) => setUnitCost(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Purchased From / Bill #
            </label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Deccan Timber · Bill #104"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-700">
            <input
              type="checkbox"
              checked={receiveNow}
              onChange={(e) => setReceiveNow(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
            />
            <span>Receive into stock immediately (uncheck to mark as Ordered)</span>
          </label>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <span className="text-slate-500">Total Cost</span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {formatINR(draftTotal)}
            </span>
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
              {receiveNow ? 'Add & Receive' : 'Place Purchase Order'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
