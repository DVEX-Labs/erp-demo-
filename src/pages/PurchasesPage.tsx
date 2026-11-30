import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useErpStore } from '../store/useErpStore';
import { formatDateShort, formatINR } from '../utils/format';

export const PurchasesPage: React.FC = () => {
  const { state, createPurchase, deletePurchase } = useErpStore();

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
  const [itemId, setItemId] = useState(defaultItem?.id ?? '');
  const [qty, setQty] = useState(20);
  const [unitCost, setUnitCost] = useState(defaultItem?.price ?? 500);
  const [note, setNote] = useState('');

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
    if (!itemId || qty <= 0) return;
    createPurchase({
      materialId: itemId,
      qty,
      unitCost,
      note,
      receiveImmediately: true,
    });
    setQty(20);
    setNote('');
    setAddOpen(false);
  };

  const draftTotal = Math.max(0, qty) * Math.max(0, unitCost);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Stock Purchases &amp; Restocking
          </h1>
          <p className="text-xs text-slate-500">
            Record materials or products purchased for your factory — added directly to Stock and Analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Purchase
        </button>
      </div>

      {/* Purchases History Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Purchase #</th>
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 text-right font-medium">Qty Added</th>
                <th className="px-4 py-3 text-right font-medium">Total Cost (₹)</th>
                <th className="px-4 py-3 font-medium">Purchased From</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.purchases.map((po) => {
                const item = state.stock.find((m) => m.id === po.materialId);
                return (
                  <tr key={po.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-900">{po.poNo}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDateShort(po.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {item?.name ?? 'Item'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item?.type === 'raw' ? 'Raw Material' : 'Finished Product'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700">
                      +{po.qty} {item?.unit}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      {formatINR(po.qty * po.unitCost)}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{po.note || '—'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label="Added to Stock" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deletePurchase(po.id)}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete purchase & revert stock"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {state.purchases.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400">
                    No purchases recorded yet.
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
            <label className="mb-1 block font-medium text-slate-700">
              Material / Product *
            </label>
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

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <span className="text-slate-500">Total Cost</span>
            <span className="text-sm font-bold text-slate-900">{formatINR(draftTotal)}</span>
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
              Add Purchase
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
