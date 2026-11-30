import React from 'react';
import {
  ArrowRight,
  Check,
  RotateCcw,
  Shield,
  UserCheck,
} from 'lucide-react';
import { RoleView } from '../types/erp';

interface RoleLauncherProps {
  onSelectRole: (role: RoleView) => void;
  onResetDemo: () => void;
}

const ROLES: {
  id: RoleView;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  accentText: string;
  btnClass: string;
  points: string[];
}[] = [
  {
    id: 'admin',
    title: 'Admin',
    subtitle: 'Owner & Full Operations',
    icon: Shield,
    accentBg: 'bg-amber-50 border-amber-200',
    accentText: 'text-amber-700',
    btnClass: 'bg-slate-900 hover:bg-slate-800 text-white',
    points: [
      'Sales Analytics (Top & Low Products)',
      'Add Products, Orders & Stock (₹)',
      'Purchases, Customers & GST Bills',
    ],
  },
  {
    id: 'staff',
    title: 'Staff',
    subtitle: 'Simple Order Management',
    icon: UserCheck,
    accentBg: 'bg-indigo-50 border-indigo-200',
    accentText: 'text-indigo-700',
    btnClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    points: [
      '1 Form: Name, Phone, Place, Product, Qty',
      'Auto-Saves Customer & Deducts Stock',
      'Update Qty & Mark Shipped (₹ Hidden)',
    ],
  },
];

export const RoleLauncher: React.FC<RoleLauncherProps> = ({
  onSelectRole,
  onResetDemo,
}) => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-6 text-slate-900">
      <div className="w-full max-w-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center">
          <img
            src="/woodberry-logo.jpg"
            alt="Wood Berry Designs ERP"
            className="mx-auto h-20 w-20 rounded-2xl border border-slate-200 bg-white object-cover shadow-md"
          />
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Wood Berry Designs ERP
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manufacturing &amp; Inventory Demo · Select a role to open (no login needed)
          </p>
        </div>

        {/* 2 Role Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => onSelectRole(role.id)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${role.accentBg} ${role.accentText}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-slate-900">
                    {role.title}
                  </h2>
                  <p className="text-xs font-medium text-slate-500">{role.subtitle}</p>

                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    {role.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`mt-6 flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${role.btnClass}`}
                >
                  Open {role.title}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer note + Reset */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
          <span>
            Both views share live factory data — updates in Staff sync immediately with Admin.
          </span>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
