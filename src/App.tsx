import React, { useState } from 'react';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  HelpCircle,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Shield,
  ShoppingCart,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { DemoGuideModal } from './components/DemoGuideModal';
import { RoleLauncher } from './components/RoleLauncher';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { StaffEntryPage, StaffTab } from './pages/StaffEntryPage';
import { StockPage } from './pages/StockPage';
import { ErpProvider, useErpStore } from './store/useErpStore';
import { RoleView } from './types/erp';

type AdminTab =
  | 'dashboard'
  | 'analytics'
  | 'stock'
  | 'orders'
  | 'purchases'
  | 'customers';

const ADMIN_NAV: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'stock', label: 'Stock', icon: Boxes },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'purchases', label: 'Purchases', icon: ClipboardList },
  { id: 'customers', label: 'Customers', icon: Users },
];

const STAFF_NAV: {
  id: StaffTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [{ id: 'orders', label: 'Order Management', icon: ShoppingCart }];

const ROLE_BUTTONS: {
  id: RoleView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'admin', label: 'Admin', icon: Shield },
  { id: 'staff', label: 'Staff', icon: UserCheck },
];

const ErpShell: React.FC = () => {
  const { state, toasts, dismissToast, setRoleView, resetDemo } = useErpStore();

  const [rolePicked, setRolePicked] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [stockModalSignal, setStockModalSignal] = useState(0);
  const [orderModalSignal, setOrderModalSignal] = useState(0);
  const [staffTab] = useState<StaffTab>('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const lowStockCount = state.stock.filter((s) => s.qty <= s.minQty).length;
  const pendingOrdersCount = state.orders.filter((o) => o.status === 'Pending').length;

  const getBadge = (id: string): number | undefined => {
    if (id === 'stock' && lowStockCount > 0) return lowStockCount;
    if (id === 'orders' && pendingOrdersCount > 0) return pendingOrdersCount;
    return undefined;
  };

  const isAdmin = state.roleView === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : STAFF_NAV;
  const currentPageLabel = isAdmin
    ? ADMIN_NAV.find((n) => n.id === adminTab)?.label ?? 'Dashboard'
    : 'Order Management';

  return (
    <>
      {!rolePicked ? (
        <RoleLauncher
          onSelectRole={(role) => {
            setRoleView(role);
            setRolePicked(true);
          }}
          onResetDemo={resetDemo}
        />
      ) : (
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
          {/* Dark Left Sidebar for BOTH Admin and Staff */}
          <>
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
            )}
            <aside
              className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col bg-slate-900 text-slate-200 transition-transform lg:static lg:translate-x-0 no-print ${
                mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setRolePicked(false)}
                  className="flex items-center gap-2.5 text-left hover:opacity-90"
                  title="Back to Admin / Staff selector"
                >
                  <img
                    src="/woodberry-logo.jpg"
                    alt="Wood Berry Designs ERP"
                    className="h-9 w-9 rounded-lg bg-white object-cover shadow"
                  />
                  <div>
                    <div className="text-xs font-bold leading-tight text-white">
                      Wood Berry Designs ERP
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {isAdmin ? 'Admin Mode' : 'Staff Mode'}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded p-1 text-slate-400 hover:text-white lg:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="mt-4 flex-1 space-y-1 px-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isAdmin
                    ? adminTab === item.id
                    : staffTab === item.id;
                  const badge = getBadge(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (isAdmin) {
                          setStockModalSignal(0);
                          setOrderModalSignal(0);
                          setAdminTab(item.id as AdminTab);
                        }
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                        active
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        {item.label}
                      </span>
                      {badge !== undefined && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            active ? 'bg-white/20 text-white' : 'bg-slate-800 text-amber-300'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-slate-800 p-4 text-[11px] text-slate-400">
                {isAdmin
                  ? 'Admin: Analytics & Full Control (₹)'
                  : 'Staff: Order Entry · Prices Hidden'}
              </div>
            </aside>
          </>

          {/* Main Content */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Top Bar */}
            <header className="sticky top-0 z-20 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6 no-print">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(true)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
                    aria-label="Open menu"
                  >
                    <Menu className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRolePicked(false)}
                    className="flex items-center gap-2 text-left hover:opacity-80"
                    title="Back to Admin / Staff start screen"
                  >
                    <img
                      src="/woodberry-logo.jpg"
                      alt="Wood Berry Designs ERP"
                      className="h-7 w-7 rounded-md border border-slate-200 bg-white object-cover lg:hidden"
                    />
                    <span className="text-sm font-bold text-slate-900 lg:hidden">
                      Wood Berry Designs ERP
                    </span>
                    <span className="hidden text-sm font-semibold text-slate-800 lg:inline">
                      {isAdmin ? 'Admin' : 'Staff'} / {currentPageLabel}
                    </span>
                    <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block">
                      Switch Role Screen
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* 1-Click Role Switcher */}
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1">
                    {ROLE_BUTTONS.map((btn) => {
                      const Icon = btn.icon;
                      const active = state.roleView === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          onClick={() => setRoleView(btn.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'bg-slate-900 text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{btn.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Guide</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetDemo}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Reset Demo</span>
                  </button>
                </div>
              </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
              {isAdmin ? (
                <>
                  {adminTab === 'dashboard' && (
                    <DashboardPage
                      onNavigate={(t, openAdd) => {
                        setAdminTab(t as AdminTab);
                        if (openAdd && t === 'stock') {
                          setStockModalSignal((n) => n + 1);
                        } else if (openAdd && t === 'orders') {
                          setOrderModalSignal((n) => n + 1);
                        } else {
                          setStockModalSignal(0);
                          setOrderModalSignal(0);
                        }
                      }}
                    />
                  )}
                  {adminTab === 'analytics' && <AnalyticsPage />}
                  {adminTab === 'stock' && <StockPage openModalSignal={stockModalSignal} />}
                  {adminTab === 'orders' && <OrdersPage openModalSignal={orderModalSignal} />}
                  {adminTab === 'purchases' && <PurchasesPage />}
                  {adminTab === 'customers' && <CustomersPage />}
                </>
              ) : (
                <StaffEntryPage />
              )}
            </main>
          </div>

          <DemoGuideModal
            open={guideOpen}
            onClose={() => setGuideOpen(false)}
            onNavigate={(t) => {
              setStockModalSignal(0);
              setOrderModalSignal(0);
              setAdminTab(t as AdminTab);
            }}
          />
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2 no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs text-white shadow-lg ${
              t.tone === 'error'
                ? 'border-rose-300 bg-rose-900'
                : 'border-slate-700 bg-slate-900'
            }`}
          >
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-white/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
};

export function App() {
  return (
    <ErpProvider>
      <ErpShell />
    </ErpProvider>
  );
}

export default App;
