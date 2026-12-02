import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  UserCheck,
} from 'lucide-react';
import { AdminAccount, RoleView, StaffMember } from '../types/erp';

interface RoleLauncherProps {
  onSelectRole: (role: RoleView, staffName?: string) => void;
  onResetDemo?: () => void;
  staffMembers?: StaffMember[];
  adminAccount?: AdminAccount;
}

const ROLE_PRESETS: Record<
  RoleView,
  {
    label: string;
    email: string;
    icon: React.ComponentType<{ className?: string }>;
    btnClass: string;
  }
> = {
  admin: {
    label: 'Admin',
    email: 'admin@woodberrydesigns.in',
    icon: Shield,
    btnClass: 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm',
  },
  staff: {
    label: 'Staff',
    email: 'staff@woodberrydesigns.in',
    icon: UserCheck,
    btnClass: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm',
  },
};

export const RoleLauncher: React.FC<RoleLauncherProps> = ({
  onSelectRole,
  staffMembers = [],
  adminAccount,
}) => {
  const activeStaff = staffMembers.filter((m) => m.active);
  const defaultStaff = activeStaff[0];
  const adminEmail = adminAccount?.email || ROLE_PRESETS.admin.email;
  const adminPassword = adminAccount?.password || 'woodberry@2026';

  const [selectedRole, setSelectedRole] = useState<RoleView>('admin');
  const [email, setEmail] = useState(adminEmail);
  const [password, setPassword] = useState(adminPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [authError, setAuthError] = useState('');

  const activePreset = ROLE_PRESETS[selectedRole];

  const handleRoleSwitch = (role: RoleView) => {
    setSelectedRole(role);
    setAuthError('');
    if (role === 'staff' && defaultStaff) {
      setEmail(defaultStaff.email);
      setPassword(defaultStaff.password);
    } else if (role === 'admin') {
      setEmail(adminEmail);
      setPassword(adminPassword);
    } else {
      setEmail(ROLE_PRESETS[role].email);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (selectedRole === 'staff') {
      const matched = staffMembers.find(
        (m) => m.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (matched && !matched.active) {
        setAuthError(
          `Account "${matched.name}" is currently paused by Admin.`
        );
        return;
      }
      onSelectRole('staff', matched?.name ?? defaultStaff?.name);
      return;
    }
    onSelectRole('admin');
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F6F8FB] px-4 py-10 text-slate-900">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-indigo-500/5 blur-3xl" />

      <div className="relative w-full max-w-[420px]">
        {/* Centered Brand Header */}
        <div className="mb-6 text-center">
          <img
            src="/woodberry-logo.jpg"
            alt="Wood Berry Designs"
            className="mx-auto h-14 w-14 rounded-2xl border border-slate-200/80 bg-white object-cover shadow-sm"
          />
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
            Wood Berry Designs
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Sign in to your workspace
          </p>
        </div>

        {/* Minimalist Auth Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/5 sm:p-8">
          {/* Segmented Role Pill Toggle */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100/90 p-1">
            {(['admin', 'staff'] as RoleView[]).map((roleKey) => {
              const preset = ROLE_PRESETS[roleKey];
              const Icon = preset.icon;
              const isSelected = selectedRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => handleRoleSwitch(roleKey)}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          {/* Staff Quick-Pick Pills (when Staff selected & accounts exist) */}
          {selectedRole === 'staff' && activeStaff.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400">
                Staff:
              </span>
              {activeStaff.slice(0, 4).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setEmail(m.email);
                    setPassword(m.password);
                    setAuthError('');
                  }}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                    email.toLowerCase() === m.email.toLowerCase()
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Work Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@woodberrydesigns.in"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-900/5"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-900/5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-slate-500">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className={`group flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${activePreset.btnClass}`}
            >
              <span>Sign In to {activePreset.label}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>
        </div>

        {/* Subtle Footer */}
        <p className="mt-6 text-center text-[11px] text-slate-400">
          Wood Berry Designs ERP
        </p>
      </div>
    </div>
  );
};
