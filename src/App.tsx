import React, { useState } from 'react';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingCart,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { RoleLauncher } from './components/RoleLauncher';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { SettingsPage } from './pages/SettingsPage';
import { StaffAccountsPage } from './pages/StaffAccountsPage';
import { StaffEntryPage, StaffTab } from './pages/StaffEntryPage';
import { StockPage } from './pages/StockPage';
import { ErpProvider, useErpStore } from './store/useErpStore';

type AdminTab =
  | 'dashboard'
  | 'analytics'
  | 'stock'
  | 'orders'
  | 'purchases'
  | 'customers'
  | 'staff'
  | 'settings';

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
  { id: 'staff', label: 'Staff Accounts', icon: UserCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const STAFF_NAV: {
  id: StaffTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [{ id: 'orders', label: 'Order Management', icon: ShoppingCart }];

const ErpShell: React.FC = () => {
  const {
    state,
    toasts,
    dismissToast,
    setRoleView,
    setActiveStaffName,
    resetDemo,
  } = useErpStore();

  const [rolePicked, setRolePicked] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [stockModalSignal, setStockModalSignal] = useState(0);
  const [orderModalSignal, setOrderModalSignal] = useState(0);
  const [staffTab] = useState<StaffTab>('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
          onSelectRole={(role, staffName) => {
            setRoleView(role);
            setActiveStaffName(role === 'staff' ? staffName : undefined);
            setRolePicked(true);
          }}
          onResetDemo={resetDemo}
          staffMembers={state.staffMembers ?? []}
          adminAccount={state.adminAccount}
        />
      ) : (
        <div className="flex min-h-screen bg-[#F6F8FB] text-slate-900">
          {/* Dark Left Sidebar for BOTH Admin and Staff */}
          <>
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />
            )}
            <aside
              className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-800/80 bg-slate-950 text-slate-200 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:overflow-y-auto no-print ${
                mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setRolePicked(false)}
                  className="flex items-center gap-3 text-left transition hover:opacity-90"
                  title="Back to Sign In screen"
                >
                  <img
                    src="/woodberry-logo.jpg"
                    alt="Wood Berry Designs ERP"
                    className="h-9 w-9 rounded-xl border border-slate-700/80 bg-white object-cover shadow-md"
                  />
                  <div>
                    <div className="text-xs font-bold tracking-tight text-white">
                      Wood Berry Designs
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {isAdmin
                        ? 'Admin Workspace'
                        : state.activeStaffName || 'Staff Workspace'}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-5 pt-5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {isAdmin ? 'Operations' : 'Dispatch'}
              </div>

              <nav className="flex-1 space-y-1 px-3">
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
                      className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all ${
                        active
                          ? 'border border-amber-500/25 bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent text-amber-300 shadow-sm'
                          : 'border border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            active ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'
                          }`}
                        />
                        {item.label}
                      </span>
                      {badge !== undefined && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                            active
                              ? 'bg-amber-500/20 text-amber-200'
                              : 'bg-slate-800/90 text-amber-300'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-slate-800/80 p-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveStaffName(undefined);
                    setMobileMenuOpen(false);
                    setRolePicked(false);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-600/20 px-3.5 py-2.5 text-xs font-semibold text-rose-300 transition hover:border-rose-500 hover:bg-rose-600 hover:text-white"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </aside>
          </>

          {/* Main Content */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Top Bar */}
            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 px-4 py-3 backdrop-blur-md sm:px-6 no-print">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(true)}
                    className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-2xs hover:bg-slate-50 lg:hidden"
                    aria-label="Open menu"
                  >
                    <Menu className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-2.5 text-left">
                    <img
                      src="/woodberry-logo.jpg"
                      alt="Wood Berry Designs ERP"
                      className="h-7 w-7 rounded-lg border border-slate-200 bg-white object-cover lg:hidden"
                    />
                    <span className="text-sm font-bold text-slate-900 lg:hidden">
                      Wood Berry Designs
                    </span>
                    <span className="hidden items-center gap-2 text-sm lg:inline-flex">
                      <span className="font-medium text-slate-400">
                        {isAdmin ? 'Admin' : 'Staff'}
                      </span>
                      <span className="text-slate-300">/</span>
                      <span className="font-semibold text-slate-900">
                        {currentPageLabel}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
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
                  {adminTab === 'staff' && <StaffAccountsPage />}
                  {adminTab === 'settings' && <SettingsPage />}
                </>
              ) : (
                <StaffEntryPage />
              )}
            </main>
          </div>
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
