import React from 'react';
import { Printer } from 'lucide-react';
import { Modal } from './Modal';
import { useErpStore } from '../store/useErpStore';
import { CustomerOrder } from '../types/erp';
import { formatDateShort, formatINR } from '../utils/format';

interface InvoiceModalProps {
  order: CustomerOrder | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const { state } = useErpStore();
  if (!order) return null;

  const customer = state.customers.find((c) => c.id === order.customerId);
  const product = state.stock.find((s) => s.id === order.productId);
  const subtotal = order.qty * order.unitPrice;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={`Order Bill · ${order.orderNo}`}
      subtitle={state.companyName}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4 text-sm">
        <div className="flex justify-between rounded-lg bg-slate-50 p-3.5 text-xs">
          <div>
            <div className="text-slate-400">From</div>
            <div className="font-semibold text-slate-900">{state.companyName}</div>
            <div className="text-slate-500">Date: {formatDateShort(order.createdAt)}</div>
          </div>
          <div className="text-right">
            <div className="text-slate-400">Customer</div>
            <div className="font-semibold text-slate-900">{customer?.name ?? 'Customer'}</div>
            <div className="text-slate-500">
              {customer?.city} · {customer?.phone}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3.5 py-2.5 font-medium">Product</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Qty</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Rate</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-slate-100">
                <td className="px-3.5 py-3 font-medium text-slate-900">
                  {product?.name ?? 'Product'}
                </td>
                <td className="px-3.5 py-3 text-right">{order.qty}</td>
                <td className="px-3.5 py-3 text-right">{formatINR(order.unitPrice)}</td>
                <td className="px-3.5 py-3 text-right font-semibold">{formatINR(subtotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="space-y-1 border-t border-slate-200 pt-3 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatINR(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>GST (18%)</span>
            <span>{formatINR(gst)}</span>
          </div>
          <div className="flex justify-between pt-1 text-sm font-bold text-slate-900">
            <span>Total</span>
            <span>{formatINR(total)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Bill
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
