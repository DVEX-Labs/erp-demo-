import React, { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, Lock, Mail, Shield, User } from 'lucide-react';
import { useErpStore } from '../store/useErpStore';

export const SettingsPage: React.FC = () => {
  const { state, updateAdminAccount } = useErpStore();

  const currentAdmin = state.adminAccount ?? {
    name: 'Aarav Mehta',
    email: 'admin@woodberrydesigns.in',
    password: 'woodberry@2026',
  };

  const [name, setName] = useState(currentAdmin.name);
  const [email, setEmail] = useState(currentAdmin.email);
  const [password, setPassword] = useState(currentAdmin.password);
  const [showPassword, setShowPassword] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(currentAdmin.name);
    setEmail(currentAdmin.email);
    setPassword(currentAdmin.password);
  }, [currentAdmin.name, currentAdmin.email, currentAdmin.password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    updateAdminAccount({ name, email, password });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Manage your Master Admin Account credentials used to sign in to the Admin workspace.
        </p>
      </div>

      {/* Master Admin Account Card */}
      <form
        onSubmit={handleSubmit}
        className="max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Master Admin Account
            </h2>
            <p className="text-xs text-slate-500">
              Owner login details synced with your Sign In screen
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4 text-xs">
          <div>
            <label
              htmlFor="admin-name"
              className="mb-1.5 block font-semibold text-slate-700"
            >
              Owner Name *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Mehta"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block font-semibold text-slate-700"
            >
              Master Email *
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@woodberrydesigns.in"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block font-semibold text-slate-700"
            >
              Master Password *
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-10 font-mono text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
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
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Saved!
              </>
            ) : (
              'Save Master Account'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
