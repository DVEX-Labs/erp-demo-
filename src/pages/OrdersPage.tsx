import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Minus, PackagePlus, Plus, Trash2, Truck } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useErpStore } from '../store/useErpStore';
import { CustomerOrder, OrderStatus } from '../types/erp';
import { formatDateShort, formatINR } from '../utils/format';

interface OrdersPageProps {
  openModalSignal?: number;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ openModalSignal = 0 }) => {
  const {
    state,
    createOrder,
    updateOrderQty,
    setOrderStatus,
    deleteOrder,
    quickReorder,
  } = useErpStore();

  const finishedProducts = useMemo(
    () => state.stock.filter((s) => s.type === 'finished'),
    [state.stock]
  );

  const [addOpen, setAddOpen] = useState(false);
  const [customerId, setCustomerId] = useState(state.customers[0]?.id ?? '');
  const [productId, setProductId] = useState(finishedProducts[0]?.id ?? '');
  const [qty, setQty] = useState(2);

  const [filter, setFilter] = useState<'All' | OrderStatus>('All');
  const [invoiceOrder, setInvoiceOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    if (openModalSignal > 0) {
      setAddOpen(true);
    }
  }, [openModalSignal]);

  useEffect(() => {
    if (!state.customers.some((c) => c.id === customerId)) {
      setCustomerId(state.customers[0]?.id ?? '');
    }
  }, [state.customers, customerId]);

  useEffect(() => {
    if (!finishedProducts.some((p) => p.id === productId)) {
      setProductId(finishedProducts[0]?.id ?? '');
    }
  }, [finishedProducts, productId]);

  const selectedProd = finishedProducts.find((p) => p.id === productId);
  const draftTotal = (selectedProd?.price ?? 0) * Math.max(1, qty);

  const handleAddOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !productId || qty <= 0) return;
    createOrder({
      customerId,
      productId,
      qty,
      source: 'Admin',
    });
    setQty(2);
    setAddOpen(false);
  };

  const visibleOrders = state.orders.filter(
    (o) => filter === 'All' || o.status === filter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Customer Orders</h1>
          <p className="text-xs text-slate-500">
            Creating or updating an order automatically deducts available Finished Stock.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-amber-700"
        >
          <Plus className="h-3.5 w-3.5" />
          New Order
        </button>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-1.5">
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
                onClick={() => setFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  filter === st
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st} ({count})
              </button>
            );
          }
        )}
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 text-center font-medium">Qty</th>
                <th className="px-4 py-3 text-right font-medium">Amount (₹)</th>
                <th className="px-4 py-3 font-medium">Stock Status</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleOrders.map((ord) => {
                const cust = state.customers.find((c) => c.id === ord.customerId);
                const prod = state.stock.find((s) => s.id === ord.productId);
                const inStock = prod?.qty ?? 0;
                const stillNeeded = Math.max(0, ord.qty - ord.deductedQty);
                const shortBy = Math.max(0, stillNeeded - inStock);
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
                      <div className="text-[11px] text-slate-400">{cust?.city}</div>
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
                            title="Decrease qty"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[20px] font-mono font-bold text-slate-900">
                            {ord.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateOrderQty(ord.id, ord.qty + 1)}
                            className="rounded border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-100"
                            title="Increase qty"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="font-mono font-bold text-slate-900">{ord.qty}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      {formatINR(ord.qty * ord.unitPrice)}
                    </td>
                    <td className="px-4 py-3">
                      {isShipped ? (
                        <span className="font-medium text-emerald-700">Dispatched</span>
                      ) : stillNeeded === 0 ? (
                        <span className="font-medium text-emerald-700">
                          Deducted ({ord.deductedQty}/{ord.qty})
                        </span>
                      ) : shortBy > 0 ? (
                        <span className="font-semibold text-rose-700">
                          Short {shortBy} ({ord.deductedQty} deducted)
                        </span>
                      ) : (
                        <span className="font-medium text-emerald-700">
                          Ready ({inStock} in stock)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={ord.status} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {!isShipped && shortBy > 0 && (
                          <button
                            type="button"
                            onClick={() => quickReorder(ord.productId, shortBy)}
                            className="inline-flex items-center gap-1 rounded-md bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-violet-700"
                          >
                            <PackagePlus className="h-3 w-3" />
                            Restock (+{shortBy})
                          </button>
                        )}

                        {(ord.status === 'Pending' || ord.status === 'Confirmed') &&
                          shortBy === 0 && (
                            <button
                              type="button"
                              onClick={() => setOrderStatus(ord.id, 'Ready to Ship')}
                              className="rounded-md bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700"
                            >
                              Ready to Ship
                            </button>
                          )}

                        {ord.status === 'Ready to Ship' && (
                          <button
                            type="button"
                            onClick={() => setOrderStatus(ord.id, 'Shipped')}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            <Truck className="h-3 w-3" />
                            Ship Now
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(ord)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <FileText className="h-3 w-3" />
                          Bill
                        </button>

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
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup Modal: Create New Order */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Create Customer Order"
        subtitle="Available Finished Stock is deducted automatically."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddOrder} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Customer</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            >
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            >
              {finishedProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatINR(p.price)} ({p.qty} in stock)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Quantity</label>
              <input
                type="number"
                min={1}
                required
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-right">
              <div className="text-[10px] text-slate-500">Order Total</div>
              <div className="text-sm font-bold text-slate-900">{formatINR(draftTotal)}</div>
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
              className="rounded-lg bg-amber-600 px-4 py-2 font-semibold text-white hover:bg-amber-700"
            >
              Create Order
            </button>
          </div>
        </form>
      </Modal>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
