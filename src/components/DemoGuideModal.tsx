import React from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import { useErpStore } from '../store/useErpStore';

interface DemoGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

export const DemoGuideModal: React.FC<DemoGuideModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  const { setRoleView } = useErpStore();

  const steps = [
    {
      title: '1. Show Sales Analytics (Admin)',
      desc: 'Start on Dashboard to show Top Selling vs. Lowest Selling products, Sales vs. Purchases (₹), and Stock Value breakdown.',
      btn: 'Dashboard',
      run: () => {
        setRoleView('admin');
        onNavigate('dashboard');
        onClose();
      },
    },
    {
      title: '2. Add Product & See It in Staff',
      desc: 'Add any product in Stock — switch to Staff at the top and see it immediately with ₹ prices hidden.',
      btn: 'Open Stock',
      run: () => {
        setRoleView('admin');
        onNavigate('stock');
        onClose();
      },
    },
    {
      title: '3. Create Order & Auto-Deduct Stock',
      desc: 'In Orders, create an order in 1 click — Stock deducts automatically. If short, click Restock (+X) to top up and ship.',
      btn: 'Open Orders',
      run: () => {
        setRoleView('admin');
        onNavigate('orders');
        onClose();
      },
    },
    {
      title: '4. Staff Order Management (1 Combined Form)',
      desc: 'Switch to Staff to enter Customer Name, Phone, Place, Product & Qty in one form — Customer saves, Stock deducts, and Admin charts update automatically.',
      btn: 'Staff View',
      run: () => {
        setRoleView('staff');
        onClose();
      },
    },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Simple 4-Step Client Demo Guide"
      subtitle="Everything connects live — click Reset Demo anytime to start fresh."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Every page has a simple form right at the top to add new data in seconds.</span>
        </div>
        {steps.map((s) => (
          <div
            key={s.title}
            className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {s.title}
              </div>
              <p className="mt-1 text-xs text-slate-600">{s.desc}</p>
            </div>
            <button
              type="button"
              onClick={s.run}
              className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              {s.btn}
            </button>
          </div>
        ))}
      </div>
    </Modal>
  );
};
