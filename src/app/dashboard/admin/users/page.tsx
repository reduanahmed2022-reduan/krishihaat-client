'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch } from '@/lib/api';
import { formatDate } from '@/lib/format';

type Role = 'user' | 'operator' | 'admin';
interface AdminUser { id: string; name: string; email: string; image: string; role: Role; district: string; farmName: string; isVerified: boolean; createdAt: string | null; }

const ROLE_OPTIONS: Array<{ value: '' | Role; label: string }> = [
  { value: '', label: 'All' }, { value: 'user', label: 'User' }, { value: 'operator', label: 'Operator' }, { value: 'admin', label: 'Admin' },
];

function roleBadge(role: Role) {
  const cls = role === 'admin' ? 'bg-amber-100 text-amber-800' : role === 'operator' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700';
  const label = role === 'admin' ? 'Admin' : role === 'operator' ? 'Operator' : 'User';
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{label}</span>;
}

function verifyBadge(user: AdminUser) {
  if (user.role !== 'operator') return <span className="text-xs text-muted">—</span>;
  return user.isVerified
    ? <span className="inline-flex rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">Verified</span>
    : <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">Pending</span>;
}

function UsersContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const roleParam = searchParams.get('role');
  const roleFilter: '' | Role = roleParam === 'user' || roleParam === 'operator' || roleParam === 'admin' ? roleParam : '';
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<AdminUser | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const qs = roleFilter ? `?role=${encodeURIComponent(roleFilter)}` : '';
      const data = await authApiFetch<AdminUser[]>(`/api/admin/users${qs}`);
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load users.');
    } finally { setLoading(false); }
  }, [roleFilter]);

  useEffect(() => { void load(); }, [load]);

  const setRole = (value: '' | Role) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set('role', value); else params.delete('role');
    const q = params.toString();
    router.replace(q ? `${pathname}?${q}` : pathname);
  };

  const doVerify = async () => {
    if (!confirm) return;
    setSaving(true);
    try {
      await authApiFetch<AdminUser>(`/api/admin/users/${confirm.id}/verify`, { method: 'PATCH', body: JSON.stringify({ isVerified: !confirm.isVerified }) });
      toast.success(confirm.isVerified ? 'Operator marked as unverified.' : 'Operator verified.');
      setConfirm(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update verification.');
    } finally { setSaving(false); }
  };

  return (
    <DashboardShell title="Manage users" allowRoles={['admin']}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">Review accounts and verify operator access. Roles cannot be changed here.</p>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">Filter by role</span>
          <select value={roleFilter} onChange={(e) => setRole(e.target.value as '' | Role)} className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink sm:w-52">
            {ROLE_OPTIONS.map((o) => <option key={o.label} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>

      {error ? (
        <Card className="mb-6 border-danger/20 bg-danger/5"><CardBody className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-danger">{error}</p><Button variant="secondary" onClick={() => void load()}>Try again</Button></CardBody></Card>
      ) : null}

      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-control bg-cream" />)}</div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-base font-semibold text-brand-deep">{roleFilter ? 'No users match this filter' : 'No users found'}</p>
              <p className="mt-2 text-sm text-muted">{roleFilter ? `There are no ${roleFilter} accounts to show.` : 'User accounts will appear here.'}</p>
              {roleFilter ? <Button variant="secondary" className="mt-4" onClick={() => setRole('')}>Clear filter</Button> : null}
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-cream/70 text-muted"><tr>
                    <th className="px-4 py-3 font-medium">User</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">District</th><th className="px-4 py-3 font-medium">Joined</th><th className="px-4 py-3 font-medium">Farm</th><th className="px-4 py-3 font-medium">Verification</th><th className="px-4 py-3 font-medium">Action</th>
                  </tr></thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-t border-line align-middle">
                        <td className="px-4 py-3"><div className="flex items-center gap-3"><UserAvatar src={u.image} name={u.name} className="h-10 w-10" textClassName="text-xs" /><div className="min-w-0"><p className="truncate font-medium text-ink">{u.name || 'Unnamed user'}</p><p className="truncate text-xs text-muted">{u.email}</p></div></div></td>
                        <td className="px-4 py-3">{roleBadge(u.role)}</td>
                        <td className="px-4 py-3 text-muted">{u.district || '—'}</td>
                        <td className="px-4 py-3 text-muted">{u.createdAt ? formatDate(u.createdAt) : '—'}</td>
                        <td className="px-4 py-3 text-muted">{u.farmName || '—'}</td>
                        <td className="px-4 py-3">{verifyBadge(u)}</td>
                        <td className="px-4 py-3">{u.role === 'operator' ? <Button variant="secondary" size="sm" onClick={() => setConfirm(u)}>{u.isVerified ? 'Unverify' : 'Verify'}</Button> : <span className="text-xs text-muted">No action</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="space-y-3 p-4 lg:hidden">
                {users.map((u) => (
                  <div key={u.id} className="rounded-control border border-line p-4">
                    <div className="flex items-start gap-3">
                      <UserAvatar src={u.image} name={u.name} className="h-10 w-10" textClassName="text-xs" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2"><p className="font-medium text-ink">{u.name || 'Unnamed user'}</p>{roleBadge(u.role)}</div>
                        <p className="mt-1 break-all text-xs text-muted">{u.email}</p>
                      </div>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div><dt className="text-muted">District</dt><dd className="text-ink">{u.district || '—'}</dd></div>
                      <div><dt className="text-muted">Joined</dt><dd className="text-ink">{u.createdAt ? formatDate(u.createdAt) : '—'}</dd></div>
                      <div><dt className="text-muted">Farm</dt><dd className="text-ink">{u.farmName || '—'}</dd></div>
                      <div><dt className="text-muted">Verification</dt><dd>{verifyBadge(u)}</dd></div>
                    </dl>
                    {u.role === 'operator' ? <div className="mt-3"><Button variant="secondary" size="sm" onClick={() => setConfirm(u)}>{u.isVerified ? 'Unverify operator' : 'Verify operator'}</Button></div> : null}
                  </div>
                ))}
              </div>
            </>
          )}
        </CardBody>
      </Card>

      {confirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-lg rounded-card border border-line bg-surface p-6 shadow-soft">
            <h2 className="text-xl font-bold text-brand-deep">{confirm.isVerified ? 'Unverify operator?' : 'Verify operator?'}</h2>
            <p className="mt-2 text-sm text-muted">
              {confirm.isVerified
                ? `This will block ${confirm.name || confirm.email} from creating new batches until verified again.`
                : `This will allow ${confirm.name || confirm.email} to create batches. Only do this after checking the operator details.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirm(null)} disabled={saving}>Cancel</Button>
              <Button onClick={() => void doVerify()} disabled={saving}>{saving ? 'Saving...' : confirm.isVerified ? 'Unverify operator' : 'Verify operator'}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<DashboardShell title="Manage users" allowRoles={['admin']}><div className="h-40 animate-pulse rounded-card bg-cream" /></DashboardShell>}>
      <UsersContent />
    </Suspense>
  );
}
