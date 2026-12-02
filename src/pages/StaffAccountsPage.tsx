import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  PauseCircle,
  Pencil,
  Phone,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { useErpStore } from '../store/useErpStore';
import { StaffMember } from '../types/erp';
import { formatDateShort } from '../utils/format';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export const StaffAccountsPage: React.FC = () => {
  const {
    state,
    addStaffMember,
    updateStaffMember,
    toggleStaffActive,
    deleteStaffMember,
    notify,
  } = useErpStore();

  const [filter, setFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [search, setSearch] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add Staff modal state
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('woodberry@2026');
  const [desk, setDesk] = useState('Order Desk');

  // Edit Staff modal state
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editDesk, setEditDesk] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addStaffMember({ name, email, phone, password, desk });
    setName('');
    setEmail('');
    setPhone('');
    setPassword('woodberry@2026');
    setDesk('Order Desk');
    setAddOpen(false);
  };

  const openEditModal = (member: StaffMember) => {
    setEditing(member);
    setEditName(member.name);
    setEditEmail(member.email);
    setEditPhone(member.phone);
    setEditPassword(member.password);
    setEditDesk(member.desk);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editName.trim() || !editEmail.trim()) return;
    updateStaffMember(editing.id, {
      name: editName,
      email: editEmail,
      phone: editPhone,
      password: editPassword,
      desk: editDesk,
    });
    setEditing(null);
  };

  const handleCopyPassword = async (member: StaffMember) => {
    try {
      await navigator.clipboard.writeText(member.password);
      setCopiedId(member.id);
      notify(`Copied password for ${member.name}.`, 'info');
      setTimeout(() => setCopiedId((prev) => (prev === member.id ? null : prev)), 1800);
    } catch {
      notify(`Password: ${member.password}`, 'info');
    }
  };

  const staffMembers = state.staffMembers ?? [];
  const activeCount = staffMembers.filter((m) => m.active).length;
  const pausedCount = staffMembers.filter((m) => !m.active).length;
  const uniqueDesks = new Set(
    staffMembers.map((m) => m.desk.trim().toLowerCase()).filter(Boolean)
  ).size;

  const visibleStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staffMembers.filter((m) => {
      if (filter === 'active' && !m.active) return false;
      if (filter === 'paused' && m.active) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.desk.toLowerCase().includes(q)
      );
    });
  }, [staffMembers, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Staff Accounts
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Create staff logins, manage credentials, and pause or activate portal access.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Staff
        </button>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Staff
            </span>
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 ring-1 ring-indigo-100">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {staffMembers.length}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Registered staff accounts
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'active' ? 'all' : 'active')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Access
            </span>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 ring-1 ring-emerald-100">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {activeCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Can sign in to Staff Portal
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'paused' ? 'all' : 'paused')}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Paused
            </span>
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600 ring-1 ring-amber-100">
              <PauseCircle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-amber-700 tabular-nums">
            {pausedCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Temporarily disabled
          </div>
        </button>

        <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Desks / Roles
            </span>
            <span className="rounded-xl bg-sky-50 p-2.5 text-sky-600 ring-1 ring-sky-100">
              <Briefcase className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {uniqueDesks}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Active factory teams
          </div>
        </div>
      </div>

      {/* Segmented Filter + Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1">
          {[
            { id: 'all' as const, label: `All (${staffMembers.length})` },
            { id: 'active' as const, label: `Active (${activeCount})` },
            { id: 'paused' as const, label: `Paused (${pausedCount})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                filter === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[230px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, desk..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Staff Details Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Staff Member</th>
                <th className="px-4 py-3.5 font-semibold">Work Email</th>
                <th className="px-4 py-3.5 font-semibold">Phone</th>
                <th className="px-4 py-3.5 font-semibold">Password</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 font-semibold">Joined</th>
                <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleStaff.map((member) => {
                const revealed = Boolean(revealedIds[member.id]);
                const copied = copiedId === member.id;
                return (
                  <tr key={member.id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-[11px] font-bold text-white">
                          {getInitials(member.name)}
                        </span>
                        <div>
                          <div className="font-semibold text-slate-900">{member.name}</div>
                          <div className="text-[11px] text-slate-400">{member.desk}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {member.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <a
                        href={`tel:${member.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1.5 text-slate-600 transition hover:text-slate-900"
                      >
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span className="tabular-nums">{member.phone}</span>
                      </a>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                        <span className="font-mono text-[11px] text-slate-700">
                          {revealed ? member.password : '••••••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((prev) => ({
                              ...prev,
                              [member.id]: !prev[member.id],
                            }))
                          }
                          className="text-slate-400 hover:text-slate-700"
                          title={revealed ? 'Hide password' : 'Show password'}
                        >
                          {revealed ? (
                            <EyeOff className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyPassword(member)}
                          className="text-slate-400 hover:text-slate-700"
                          title="Copy password"
                        >
                          {copied ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          member.active
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-amber-200 bg-amber-50 text-amber-700'
                        }`}
                      >
                        {member.active ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {formatDateShort(member.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleStaffActive(member.id)}
                          className={`rounded-lg p-1.5 transition ${
                            member.active
                              ? 'text-amber-600 hover:bg-amber-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={member.active ? 'Pause account' : 'Activate account'}
                        >
                          {member.active ? (
                            <PauseCircle className="h-3.5 w-3.5" />
                          ) : (
                            <PlayCircle className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(member)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          title="Edit staff"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteStaffMember(member.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete staff account"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visibleStaff.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-400">
                    No staff accounts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup Modal: Add Staff */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Staff Account"
        subtitle="Create login credentials for a staff member."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAdd} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Full Name *</label>
            <input
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rohan Verma"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Work Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rohan@woodberrydesigns.in"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Desk / Role</label>
              <input
                value={desk}
                onChange={(e) => setDesk(e.target.value)}
                placeholder="Order Desk"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Password *</label>
            <input
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono focus:border-amber-500 focus:outline-none"
            />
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
              Create Staff Account
            </button>
          </div>
        </form>
      </Modal>

      {/* Popup Modal: Edit Staff */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Staff Account"
        subtitle="Update staff profile, desk, or password."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Full Name *</label>
            <input
              required
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Work Email *</label>
            <input
              type="email"
              required
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Phone</label>
              <input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Desk / Role</label>
              <input
                value={editDesk}
                onChange={(e) => setEditDesk(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Password *</label>
            <input
              required
              value={editPassword}
              onChange={(e) => setEditPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
