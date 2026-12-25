'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
// (using native img for admin-entered crop URLs)
import { Pencil, Plus, Power, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch } from '@/lib/api';
import { CROP_CATEGORIES } from '@/lib/constants';

interface Crop {
  id: string; name: string; category: string; image: string; season: string; description: string; isActive: boolean;
}
type FormState = { name: string; category: string; image: string; season: string; description: string; isActive: boolean };
const emptyForm: FormState = { name: '', category: '', image: '', season: '', description: '', isActive: true };

function CropImage({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return <div className="flex h-14 w-14 items-center justify-center rounded-control bg-section-green text-xs font-semibold text-brand-primary">Crop</div>;
  return <img src={src} alt={alt} width={56} height={56} className="h-14 w-14 rounded-control border border-line object-cover" onError={() => setBroken(true)} loading="lazy" />;
}

function StatusBadge({ active }: { active: boolean }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>{active ? 'Active' : 'Inactive'}</span>;
}

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<{ mode: 'add' | 'edit'; crop?: Crop } | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Crop | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await authApiFetch<Crop[]>('/api/crops');
      setCrops(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load crops.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const openAdd = () => { setForm(emptyForm); setModal({ mode: 'add' }); };
  const openEdit = (crop: Crop) => { setForm({ name: crop.name, category: crop.category, image: crop.image, season: crop.season, description: crop.description, isActive: crop.isActive }); setModal({ mode: 'edit', crop }); };

  const save = async () => {
    const payload = { name: form.name.trim(), category: form.category, image: form.image.trim(), season: form.season.trim(), description: form.description.trim(), isActive: form.isActive };
    if (!payload.name || !payload.category || !payload.image || !payload.season || !payload.description) { toast.error('Please fill all required fields.'); return; }
    setSaving(true);
    try {
      if (modal?.mode === 'edit' && modal.crop) {
        await authApiFetch<Crop>(`/api/crops/${modal.crop.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        toast.success('Crop updated.');
      } else {
        await authApiFetch<Crop>('/api/crops', { method: 'POST', body: JSON.stringify(payload) });
        toast.success('Crop created.');
      }
      setModal(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save crop.');
    } finally { setSaving(false); }
  };

  const toggleActive = async (crop: Crop) => {
    setBusyId(crop.id);
    try {
      await authApiFetch<Crop>(`/api/crops/${crop.id}`, { method: 'PATCH', body: JSON.stringify({ isActive: !crop.isActive }) });
      toast.success(crop.isActive ? 'Crop deactivated.' : 'Crop activated.');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update crop status.');
    } finally { setBusyId(null); }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await authApiFetch<{ id: string }>(`/api/crops/${confirmDelete.id}`, { method: 'DELETE' });
      toast.success('Crop deleted.');
      setConfirmDelete(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete crop.');
    } finally { setDeleting(false); }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return crops;
    return crops.filter((c) => [c.name,c.category,c.season,c.description].some((v)=>String(v||'').toLowerCase().includes(q)));
  }, [crops, search]);

  return (
    <DashboardShell title="Manage crops" allowRoles={['admin']}>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full max-w-xl">
          <p className="text-sm text-muted">Add, edit, activate/deactivate, or delete unused crops.</p>
          <label className="mt-3 block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Search crops</span>
            <div className="flex gap-2">
              <input type="search" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search crop name or category..." className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" />
              {search ? <button type="button" onClick={()=>setSearch('')} className={buttonStyles({variant:'secondary', size:'sm'})}>Clear</button> : null}
            </div>
          </label>
        </div>
        <Button onClick={openAdd} className="self-start"><Plus className="h-4 w-4" aria-hidden="true" />Add crop</Button>
      </div>

      {error ? (
        <Card className="mb-6 border-danger/20 bg-danger/5"><CardBody className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-danger">{error}</p><Button variant="secondary" onClick={() => void load()}>Try again</Button></CardBody></Card>
      ) : null}

      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="space-y-3 p-5">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-control bg-cream" />)}</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center"><p className="text-base font-semibold text-brand-deep">{search.trim() ? 'No crops match your search' : 'No crops yet'}</p><p className="mt-2 text-sm text-muted">{search.trim() ? 'Try a different search term or clear the search.' : 'Add the first crop so operators can create batches.'}</p>{search.trim() ? <Button variant="secondary" className="mt-4" onClick={()=>setSearch('')}>Clear search</Button> : null}</div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-cream/70 text-muted"><tr>
                    <th className="px-4 py-3 font-medium">Crop</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Season</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Actions</th>
                  </tr></thead>
                  <tbody>
                    {filtered.map((crop) => (
                      <tr key={crop.id} className="border-t border-line align-middle">
                        <td className="px-4 py-3"><div className="flex items-center gap-3"><CropImage src={crop.image} alt={crop.name} /><span className="font-medium text-ink">{crop.name}</span></div></td>
                        <td className="px-4 py-3 text-muted">{crop.category}</td>
                        <td className="px-4 py-3 text-muted">{crop.season}</td>
                        <td className="px-4 py-3"><StatusBadge active={crop.isActive} /></td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => openEdit(crop)} className="inline-flex items-center gap-1 rounded-control border border-line px-3 py-2 text-xs font-medium text-brand-deep hover:bg-cream"><Pencil className="h-3.5 w-3.5" />Edit</button>
                            <button type="button" disabled={busyId === crop.id} onClick={() => void toggleActive(crop)} className="inline-flex items-center gap-1 rounded-control border border-line px-3 py-2 text-xs font-medium text-brand-deep hover:bg-cream disabled:opacity-60"><Power className="h-3.5 w-3.5" />{crop.isActive ? 'Deactivate' : 'Activate'}</button>
                            <button type="button" onClick={() => setConfirmDelete(crop)} className="inline-flex items-center gap-1 rounded-control border border-danger/20 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/5"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="space-y-3 p-4 md:hidden">
                {filtered.map((crop) => (
                  <div key={crop.id} className="rounded-control border border-line p-4">
                    <div className="flex items-start gap-3">
                      <CropImage src={crop.image} alt={crop.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2"><p className="font-medium text-ink">{crop.name}</p><StatusBadge active={crop.isActive} /></div>
                        <p className="mt-1 text-xs text-muted">{crop.category} · {crop.season}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => openEdit(crop)} className="inline-flex items-center gap-1 rounded-control border border-line px-3 py-2 text-xs font-medium text-brand-deep hover:bg-cream"><Pencil className="h-3.5 w-3.5" />Edit</button>
                      <button type="button" disabled={busyId === crop.id} onClick={() => void toggleActive(crop)} className="inline-flex items-center gap-1 rounded-control border border-line px-3 py-2 text-xs font-medium text-brand-deep hover:bg-cream disabled:opacity-60"><Power className="h-3.5 w-3.5" />{crop.isActive ? 'Deactivate' : 'Activate'}</button>
                      <button type="button" onClick={() => setConfirmDelete(crop)} className="inline-flex items-center gap-1 rounded-control border border-danger/20 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/5"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardBody>
      </Card>

      {modal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-card border border-line bg-surface p-5 shadow-soft sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div><h2 className="text-xl font-bold text-brand-deep">{modal.mode === 'edit' ? 'Edit crop' : 'Add crop'}</h2><p className="mt-1 text-sm text-muted">Use clear crop names and a stable image URL.</p></div>
              <button type="button" onClick={() => setModal(null)} className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line text-muted hover:bg-cream" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink">Name *</span><input value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} placeholder="e.g. Mango" className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" /></label>
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink">Category *</span>
                <select value={form.category} onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))} className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink">
                  <option value="">Select category</option>
                  {CROP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="block sm:col-span-2"><span className="mb-1.5 block text-sm font-medium text-ink">Image URL *</span><input value={form.image} onChange={(e) => setForm((s) => ({ ...s, image: e.target.value }))} placeholder="https://..." className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" /></label>
              <div className="sm:col-span-2">
                <p className="mb-2 text-sm font-medium text-ink">Image preview</p>
                <div className="flex items-center gap-4 rounded-control border border-line bg-cream/50 p-3">
                  <CropImage src={form.image.trim()} alt={form.name.trim() || 'Crop preview'} />
                  <p className="text-xs text-muted break-all">{form.image.trim() || 'Preview will appear when a valid image URL is entered.'}</p>
                </div>
              </div>
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink">Season *</span><input value={form.season} onChange={(e) => setForm((s) => ({ ...s, season: e.target.value }))} placeholder="e.g. May to July" className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" /></label>
              <label className="flex items-center gap-3 self-end rounded-control border border-line px-3 py-2.5">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((s) => ({ ...s, isActive: e.target.checked }))} className="h-4 w-4" />
                <span className="text-sm text-ink">Active (visible for operator batch creation)</span>
              </label>
              <label className="block sm:col-span-2"><span className="mb-1.5 block text-sm font-medium text-ink">Description *</span>
                <textarea value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} rows={4} className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" placeholder="Short crop description" />
              </label>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setModal(null)} disabled={saving}>Cancel</Button>
              <Button onClick={() => void save()} disabled={saving}>{saving ? 'Saving...' : modal.mode === 'edit' ? 'Save changes' : 'Create crop'}</Button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-lg rounded-card border border-line bg-surface p-6 shadow-soft">
            <h2 className="text-xl font-bold text-brand-deep">Delete crop?</h2>
            <p className="mt-2 text-sm text-muted">This will permanently delete <span className="font-medium text-ink">{confirmDelete.name}</span>. If any batch uses this crop, deletion will be blocked and you should deactivate it instead.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirmDelete(null)} disabled={deleting}>Cancel</Button>
              <Button variant="danger" onClick={() => void doDelete()} disabled={deleting}>{deleting ? 'Deleting...' : 'Delete crop'}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
