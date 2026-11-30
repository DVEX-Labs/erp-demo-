import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Search, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useErpStore } from '../store/useErpStore';
import { StockType } from '../types/erp';
import { formatINR } from '../utils/format';

interface StockPageProps {
  isStaffView?: boolean;
  openModalSignal?: number;
}

export const StockPage: React.FC<StockPageProps> = ({
  isStaffView = false,
  openModalSignal = 0,
}) => {
  const { state, addStockItem, changeStockQty, deleteStockItem, quickReorder } =
    useErpStore();

  const [filter, setFilter] = useState<'all' | 'raw' | 'finished' | 'low'>('all');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  // Simple 4-field form state
  const [name, setName] = useState('');
  const [type, setType] = useState<StockType>('finished');
  const [qty, setQty] = useState(10);
  const [price, setPrice] = useState(15000);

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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Stock &amp; Inventory</h1>
          <p className="text-xs text-slate-500">
            {isStaffView
              ? 'Adjust stock quantities with 1 click.'
              : 'Manage raw materials & finished products, adjust counts, and restock low items.'}
          </p>
        </div>

        {!isStaffView && (
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Stock Item
          </button>
        )}
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all' as const, label: `All (${state.stock.length})` },
            {
              id: 'finished' as const,
              label: `Finished Products (${state.stock.filter((s) => s.type === 'finished').length})`,
            },
            {
              id: 'raw' as const,
              label: `Raw Materials (${state.stock.filter((s) => s.type === 'raw').length})`,
            },
            {
              id: 'low' as const,
              label: `Low Stock (${state.stock.filter((s) => s.qty <= s.minQty).length})`,
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filter === t.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item..."
            className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Stock Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Item Name</th>
                <th className="px-4 py-3 font-medium">Type</th>
                {!isStaffView && <th className="px-4 py-3 text-right font-medium">Price (₹)</th>}
                <th className="px-4 py-3 text-center font-medium">Stock Qty</th>
                <th className="px-4 py-3 font-medium">Status</th>
                {!isStaffView && <th className="px-4 py-3 text-right font-medium">Quick Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => {
                const status =
                  item.qty <= 0
                    ? 'Out of Stock'
                    : item.qty <= item.minQty
                    ? 'Low Stock'
                    : 'OK';

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="font-mono text-[11px] text-slate-400">{item.code}</div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={item.type === 'raw' ? 'Raw Material' : 'Finished Product'}
                      />
                    </td>
                    {!isStaffView && (
                      <td className="px-4 py-3 text-right font-medium text-slate-900">
                        {formatINR(item.price)}
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => changeStockQty(item.id, -1)}
                          className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          title="Decrease 1"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[65px] text-center font-mono font-bold text-slate-900">
                          {item.qty} {item.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeStockQty(item.id, 1)}
                          className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          title="Add 1"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => changeStockQty(item.id, 10)}
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={status} />
                    </td>
                    {!isStaffView && (
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {item.type === 'raw' && item.qty <= item.minQty && (
                            <button
                              type="button"
                              onClick={() => quickReorder(item.id)}
                              className="rounded-md bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                            >
                              Order More
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteStockItem(item.id)}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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
                    colSpan={isStaffView ? 4 : 6}
                    className="px-4 py-8 text-center text-xs text-slate-400"
                  >
                    No stock items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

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
