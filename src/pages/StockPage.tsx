import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  IndianRupee,
  Layers,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useErpStore } from '../store/useErpStore';
import { StockItem, StockType } from '../types/erp';
import { formatINR, formatINRCompact } from '../utils/format';

interface StockPageProps {
  isStaffView?: boolean;
  openModalSignal?: number;
}

export const StockPage: React.FC<StockPageProps> = ({
  isStaffView = false,
  openModalSignal = 0,
}) => {
  const {
    state,
    addStockItem,
    changeStockQty,
    updateStockItem,
    deleteStockItem,
    createPurchase,
    notify,
  } = useErpStore();

  const [filter, setFilter] = useState<'all' | 'raw' | 'finished' | 'low'>('all');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  // Add item form state
  const [name, setName] = useState('');
  const [type, setType] = useState<StockType>('finished');
  const [qty, setQty] = useState(10);
  const [price, setPrice] = useState(15000);

  // Edit item modal state
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editPrice, setEditPrice] = useState(0);
  const [editMinQty, setEditMinQty] = useState(0);

  // Quick restock / order more modal state
  const [reorderItem, setReorderItem] = useState<StockItem | null>(null);
  const [reorderQty, setReorderQty] = useState(25);
  const [reorderCost, setReorderCost] = useState(0);
  const [reorderNote, setReorderNote] = useState('');
  const [receiveNow, setReceiveNow] = useState(true);

  useEffect(() => {
    if (openModalSignal > 0 && !isStaffView) {
      setAddOpen(true);
    }
  }, [openModalSignal, isStaffView]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStockItem({ name, type, qty, price });
    setName('');
    setQty(10);
    setPrice(type === 'raw' ? 500 : 15000);
    setAddOpen(false);
  };

  const openEditModal = (item: StockItem) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditUnit(item.unit);
    setEditPrice(item.price);
    setEditMinQty(item.minQty);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editName.trim()) return;
    updateStockItem(editingItem.id, {
      name: editName,
      unit: editUnit,
      price: editPrice,
      minQty: editMinQty,
    });
    setEditingItem(null);
  };

  const openReorderModal = (item: StockItem) => {
    const suggested =
      item.type === 'raw'
        ? Math.max(25, item.minQty * 2 - item.qty)
        : Math.max(5, item.minQty * 2 - item.qty);
    setReorderItem(item);
    setReorderQty(suggested);
    setReorderCost(item.price);
    setReorderNote(item.type === 'raw' ? 'Restock from Stock alert' : '');
    setReceiveNow(true);
  };

  const handleConfirmReorder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderItem || reorderQty <= 0) return;

    if (reorderItem.type === 'raw') {
      createPurchase({
        materialId: reorderItem.id,
        qty: reorderQty,
        unitCost: reorderCost,
        note: reorderNote.trim() || 'Restock order',
        receiveImmediately: receiveNow,
      });
    } else {
      changeStockQty(reorderItem.id, reorderQty);
      notify(
        `Produced +${reorderQty} ${reorderItem.unit} of ${reorderItem.name}.`,
        'success'
      );
    }
    setReorderItem(null);
  };

  const finishedItems = state.stock.filter((s) => s.type === 'finished');
  const rawItems = state.stock.filter((s) => s.type === 'raw');
  const lowStockItems = state.stock.filter((s) => s.qty <= s.minQty);
  const finishedValue = finishedItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const rawValue = rawItems.reduce((sum, s) => sum + s.qty * s.price, 0);
  const totalValue = finishedValue + rawValue;
  const totalUnits = state.stock.reduce((sum, s) => sum + s.qty, 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.stock.filter((item) => {
      if (filter === 'raw' && item.type !== 'raw') return false;
      if (filter === 'finished' && item.type !== 'finished') return false;
      if (filter === 'low' && item.qty > item.minQty) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
      );
    });
  }, [state.stock, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Stock &amp; Inventory
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {isStaffView
              ? 'Adjust stock quantities with 1 click.'
              : 'Manage raw materials & finished products, adjust counts, and restock low items.'}
          </p>
        </div>

        {!isStaffView && (
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Stock Item
          </button>
        )}
      </div>

      {/* 4 Summary KPI Cards (Admin only) */}
      {!isStaffView && (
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
              {formatINRCompact(totalValue)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {state.stock.length} items · {totalUnits} units total
            </div>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Finished Products
              </span>
              <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-100">
                <Boxes className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
              {formatINRCompact(finishedValue)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500">
              {finishedItems.length} finished SKUs
            </div>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Raw Materials
              </span>
              <span className="rounded-xl bg-violet-50 p-2.5 text-violet-600 ring-1 ring-violet-100">
                <Layers className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatINRCompact(rawValue)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500">
              {rawItems.length} material SKUs
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFilter(filter === 'low' ? 'all' : 'low')}
            className={`group rounded-2xl border p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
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
                  {filter === 'low' ? 'Filtered' : 'Click to filter'}
                </span>
              )}
            </div>
            <div className="mt-1.5 text-xs text-slate-600">
              {lowStockItems.length > 0
                ? 'Items at or below minimum'
                : 'All stock levels healthy'}
            </div>
          </button>
        </div>
      )}

      {/* Segmented Filter Toolbar + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1">
          {[
            { id: 'all' as const, label: `All (${state.stock.length})` },
            {
              id: 'finished' as const,
              label: `Finished Products (${finishedItems.length})`,
            },
            {
              id: 'raw' as const,
              label: `Raw Materials (${rawItems.length})`,
            },
            {
              id: 'low' as const,
              label: `Low Stock (${lowStockItems.length})`,
            },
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
            placeholder="Search item or SKU..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Stock Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Item Name</th>
                <th className="px-4 py-3.5 font-semibold">Type</th>
                {!isStaffView && (
                  <th className="px-4 py-3.5 text-right font-semibold">Unit Price (₹)</th>
                )}
                <th className="px-4 py-3.5 text-center font-semibold">Stock Qty</th>
                {!isStaffView && (
                  <th className="px-4 py-3.5 text-right font-semibold">Total Value (₹)</th>
                )}
                <th className="px-4 py-3.5 font-semibold">Status</th>
                {!isStaffView && (
                  <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => {
                const isLow = item.qty <= item.minQty;
                const isOut = item.qty <= 0;
                const status = isOut
                  ? 'Out of Stock'
                  : isLow
                  ? 'Low Stock'
                  : 'OK';

                const healthPct =
                  item.minQty > 0
                    ? Math.min(100, Math.round((item.qty / (item.minQty * 2)) * 100))
                    : 100;
                const barColor = isOut
                  ? 'bg-rose-500'
                  : isLow
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';

                return (
                  <tr
                    key={item.id}
                    className={`transition hover:bg-slate-50/80 ${
                      isLow ? 'bg-amber-50/25' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="font-mono text-[11px] text-slate-400">{item.code}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={item.type === 'raw' ? 'Raw Material' : 'Finished Product'}
                      />
                    </td>
                    {!isStaffView && (
                      <td className="px-4 py-3.5 text-right font-medium text-slate-700 tabular-nums">
                        {formatINR(item.price)}
                      </td>
                    )}
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => changeStockQty(item.id, -1)}
                            className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 transition hover:bg-slate-100"
                            title="Decrease 1"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[68px] text-center font-mono font-bold text-slate-900 tabular-nums">
                            {item.qty} {item.unit}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeStockQty(item.id, 1)}
                            className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 transition hover:bg-slate-100"
                            title="Add 1"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => changeStockQty(item.id, 10)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 transition hover:bg-slate-100"
                          >
                            +10
                          </button>
                        </div>
                        <div className="flex w-32 items-center gap-2">
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${healthPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-400 tabular-nums">
                            Min {item.minQty}
                          </span>
                        </div>
                      </div>
                    </td>
                    {!isStaffView && (
                      <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                        {formatINR(item.qty * item.price)}
                      </td>
                    )}
                    <td className="px-4 py-3.5">
                      <StatusBadge label={status} />
                    </td>
                    {!isStaffView && (
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {item.qty <= item.minQty && (
                            <button
                              type="button"
                              onClick={() => openReorderModal(item)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition ${
                                item.type === 'raw'
                                  ? 'bg-amber-600 hover:bg-amber-700'
                                  : 'bg-slate-900 hover:bg-slate-800'
                              }`}
                            >
                              {item.type === 'raw' ? 'Order More' : 'Produce'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            title="Edit item"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteStockItem(item.id)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={isStaffView ? 4 : 7}
                    className="px-4 py-10 text-center text-xs text-slate-400"
                  >
                    No stock items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup Modal: Quick Restock / Produce */}
      <Modal
        open={Boolean(reorderItem)}
        onClose={() => setReorderItem(null)}
        title={
          reorderItem?.type === 'raw'
            ? `Order More · ${reorderItem.name}`
            : `Produce Stock · ${reorderItem?.name ?? ''}`
        }
        subtitle={
          reorderItem
            ? `Current: ${reorderItem.qty} ${reorderItem.unit} (Min: ${reorderItem.minQty})`
            : ''
        }
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleConfirmReorder} className="space-y-4 text-xs">
          <div className={reorderItem?.type === 'raw' ? 'grid grid-cols-2 gap-3' : ''}>
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Quantity ({reorderItem?.unit ?? 'units'}) *
              </label>
              <input
                type="number"
                min={1}
                required
                autoFocus
                value={reorderQty}
                onChange={(e) => setReorderQty(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {reorderItem?.type === 'raw' && (
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Unit Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={reorderCost}
                  onChange={(e) => setReorderCost(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          {reorderItem?.type === 'raw' && (
            <>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Supplier / Note
                </label>
                <input
                  type="text"
                  value={reorderNote}
                  onChange={(e) => setReorderNote(e.target.value)}
                  placeholder="e.g. Deccan Timber · Urgent"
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

              <div className="flex items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/50 px-3.5 py-2.5">
                <span className="font-medium text-slate-600">Estimated Purchase Total</span>
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {formatINR(reorderQty * reorderCost)}
                </span>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReorderItem(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800"
            >
              {reorderItem?.type === 'raw'
                ? receiveNow
                  ? 'Order & Receive Now'
                  : 'Place Purchase Order'
                : `Add +${reorderQty} to Stock`}
            </button>
          </div>
        </form>
      </Modal>

      {/* Popup Modal: Edit Stock Item */}
      <Modal
        open={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title="Edit Stock Item"
        subtitle={editingItem ? `Update details for ${editingItem.code}` : ''}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Item Name *</label>
            <input
              required
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Unit</label>
              <input
                required
                value={editUnit}
                onChange={(e) => setEditUnit(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Price (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={editPrice}
                onChange={(e) => setEditPrice(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Min Stock</label>
              <input
                type="number"
                min={0}
                required
                value={editMinQty}
                onChange={(e) => setEditMinQty(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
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

      {/* Popup Modal: Add Stock Item */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Stock Item"
        subtitle="Add a new finished product or raw material to inventory."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAdd} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Item Name *</label>
            <input
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Teak Coffee Table"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Type</label>
            <select
              value={type}
              onChange={(e) => {
                const next = e.target.value as StockType;
                setType(next);
                setPrice(next === 'raw' ? 500 : 15000);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            >
              <option value="finished">Finished Product</option>
              <option value="raw">Raw Material</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Quantity</label>
              <input
                type="number"
                min={0}
                required
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700">Price (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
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
              Add Item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
