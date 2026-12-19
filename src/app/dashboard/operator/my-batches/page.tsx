'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { BatchImage } from '@/components/shared/batch-image';
import { StatusPill, orderTone } from '@/components/dashboard/status-pill';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { apiFetch, authApiFetch, ApiRequestError } from '@/lib/api';
import { DISTRICTS } from '@/lib/districts';
import { formatBdt, formatDate, formatKg } from '@/lib/format';
import { cn } from '@/lib/utils';

interface Crop { id: string; name: string; category: string; isActive: boolean; }
interface Batch {
  id: string; cropId: string; cropName: string; category: string; title: string; description: string;
  image: string; district: string; harvestDate: string; totalKg: number; availableKg: number;
  pricePerKg: number; minOrderKg: number; deliveryCharge: number; status: string; farmName: string;
}
type LoadState = { status: 'loading' } | { status: 'ready'; batches: Batch[] } | { status: 'error'; message: string };
type EditState = {
  cropId: string; title: string; description: string; image: string; district: string;
  harvestDate: string; totalKg: string; pricePerKg: string; minOrderKg: string; deliveryCharge: string;
};

function soldKg(b: Batch) { return Math.max(0, b.totalKg - b.availableKg); }
function toDateInput(iso: string) { const d = new Date(iso); if (Number.isNaN(d.getTime())) return ''; return d.toISOString().slice(0,10); }
function canDelete(b: Batch) { return b.status !== 'dispatched' && b.status !== 'delivered' && soldKg(b) === 0; }
const inputClass = (err?: string) => cn('w-full rounded-control border bg-surface px-3 py-2.5 text-sm text-ink', err ? 'border-danger' : 'border-line');

export default function MyBatchesPage() {
  return <DashboardShell title="My batches" allowRoles={['operator']}><MyBatchesContent /></DashboardShell>;
}

function MyBatchesContent() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [crops, setCrops] = useState<Crop[]>([]);
  const [retry, setRetry] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete'|'dispatch'|'deliver'|'cancel'; batch: Batch } | null>(null);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [search, setSearch] = useState('');

  const load = async (signal?: AbortSignal) => {
    const [batches, cropList] = await Promise.all([
      authApiFetch<Batch[]>('/api/batches/my', { signal }),
      apiFetch<Crop[]>('/api/crops?active=true', { signal }).catch(() => [] as Crop[]),
    ]);
    if (signal?.aborted) return;
    setCrops(cropList.filter((c) => c.isActive));
    setState({ status: 'ready', batches });
  };

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    load(controller.signal).catch((error: unknown) => {
      if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
      setState({ status: 'error', message: error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not load batches.' });
    });
    return () => controller.abort();
  }, [retry]);

  async function refresh() {
    try { await load(); } catch (error: unknown) { toast.error(error instanceof Error ? error.message : 'Could not refresh batches.'); }
  }

  async function runAction() {
    if (!confirmAction) return;
    const { type, batch } = confirmAction;
    setBusyId(batch.id);
    try {
      if (type === 'delete') {
        await authApiFetch(`/api/batches/${batch.id}`, { method: 'DELETE' });
        toast.success('Batch deleted.');
      } else {
        const status = type === 'dispatch' ? 'dispatched' : type === 'deliver' ? 'delivered' : 'cancelled';
        await authApiFetch(`/api/batches/${batch.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
        toast.success(type === 'dispatch' ? 'Batch marked as dispatched.' : type === 'deliver' ? 'Batch marked as delivered.' : 'Batch cancelled. Confirmed paid orders were marked refund pending.');
      }
      setConfirmAction(null);
      await refresh();
    } catch (error: unknown) {
      toast.error(error instanceof ApiRequestError || error instanceof Error ? error.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  }

  const filtered = useMemo(() => {
    if (state.status !== 'ready') return [];
    const q = search.trim().toLowerCase();
    if (!q) return state.batches;
    return state.batches.filter((b) => [b.title,b.cropName,b.category,b.district,b.status].some((v) => String(v).toLowerCase().includes(q)));
  }, [search, state]);

  return (
    <div className="space-y-5">
      <Card>
        <CardBody className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full">
              <label htmlFor="my-batches-search" className="text-sm font-medium text-ink">Search batches</label>
              <p className="mt-1 text-xs text-muted">Search by title, crop, category, district, or status.</p>
              <div className="mt-2 flex gap-2">
                <input id="my-batches-search" type="search" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search my batches..." className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" />
                {search ? <button type="button" onClick={()=>setSearch('')} className={buttonStyles({variant:'secondary', size:'sm'})}>Clear</button> : null}
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
      {state.status === 'loading' ? (
        <div className="space-y-3" aria-hidden="true">{[0,1,2].map((i)=><div key={i} className="h-28 animate-pulse rounded-card border border-line bg-surface" />)}</div>
      ) : state.status === 'error' ? (
        <Card><CardBody className="p-6"><h2 className="text-lg font-semibold text-brand-deep">Could not load batches</h2><p className="mt-2 text-sm text-muted">{state.message}</p><button type="button" onClick={()=>setRetry(n=>n+1)} className={buttonStyles({className:'mt-4'})}>Try again</button></CardBody></Card>
      ) : filtered.length === 0 ? (
        <Card><CardBody className="p-8 text-center"><h2 className="text-xl font-semibold text-brand-deep">{search.trim() ? 'No batches match your search' : 'No batches yet'}</h2><p className="mt-2 text-sm text-muted">{search.trim() ? 'Try a different search term or clear the search.' : 'Create a harvest batch to start receiving pre-orders.'}</p>{search.trim() ? <button type="button" onClick={()=>setSearch('')} className={buttonStyles({variant:'secondary', className:'mt-5'})}>Clear search</button> : <Link href="/dashboard/operator/add-batch" prefetch={false} className={buttonStyles({className:'mt-5'})}>Add batch</Link>}</CardBody></Card>
      ) : (
        <Card>
          <CardBody className="p-0">
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-cream text-xs uppercase tracking-wide text-muted"><tr><th className="px-5 py-3 font-semibold">Batch</th><th className="px-5 py-3 font-semibold">Crop</th><th className="px-5 py-3 font-semibold">Harvest</th><th className="px-5 py-3 font-semibold">Sold / total</th><th className="px-5 py-3 font-semibold">Price/kg</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Actions</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((b) => (
                    <tr key={b.id} className="align-top">
                      <td className="px-5 py-4"><div className="flex items-center gap-3"><BatchImage src={b.image} alt={b.title} className="h-12 w-12 shrink-0 rounded-control" /><div><p className="font-medium text-ink">{b.title}</p><p className="text-xs text-muted">{b.district}</p></div></div></td>
                      <td className="px-5 py-4 text-muted">{b.cropName}</td>
                      <td className="px-5 py-4 text-muted">{formatDate(b.harvestDate)}</td>
                      <td className="px-5 py-4 text-ink">{formatKg(soldKg(b))} / {formatKg(b.totalKg)}</td>
                      <td className="px-5 py-4 text-ink">{formatBdt(b.pricePerKg)}</td>
                      <td className="px-5 py-4"><StatusPill label={b.status.charAt(0).toUpperCase()+b.status.slice(1)} tone={orderTone(b.status)} /></td>
                      <td className="px-5 py-4"><Actions b={b} busyId={busyId} onEdit={setEditing} onConfirm={setConfirmAction} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-line lg:hidden">
              {filtered.map((b) => (
                <div key={b.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <BatchImage src={b.image} alt={b.title} className="h-16 w-16 shrink-0 rounded-control" />
                    <div className="min-w-0 flex-1"><p className="font-medium text-ink">{b.title}</p><p className="text-xs text-muted">{b.cropName} · {b.district}</p><div className="mt-2"><StatusPill label={b.status.charAt(0).toUpperCase()+b.status.slice(1)} tone={orderTone(b.status)} /></div></div>
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-sm"><div><dt className="text-xs text-muted">Harvest</dt><dd className="text-ink">{formatDate(b.harvestDate)}</dd></div><div><dt className="text-xs text-muted">Sold / total</dt><dd className="text-ink">{formatKg(soldKg(b))} / {formatKg(b.totalKg)}</dd></div><div><dt className="text-xs text-muted">Price/kg</dt><dd className="text-ink">{formatBdt(b.pricePerKg)}</dd></div></dl>
                  <Actions b={b} busyId={busyId} onEdit={setEditing} onConfirm={setConfirmAction} />
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {confirmAction ? <ConfirmModal action={confirmAction} busy={busyId === confirmAction.batch.id} onClose={() => setConfirmAction(null)} onConfirm={runAction} /> : null}
      {editing ? <EditModal batch={editing} crops={crops} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await refresh(); }} /> : null}
    </div>
  );
}

function Actions({ b, busyId, onEdit, onConfirm }: { b: Batch; busyId: string|null; onEdit: (b:Batch)=>void; onConfirm: (a:{type:'delete'|'dispatch'|'deliver'|'cancel'; batch:Batch})=>void }) {
  const busy = busyId === b.id;
  return (
    <div className="flex flex-wrap gap-2">
      {b.status === 'open' ? <button type="button" disabled={busy} onClick={()=>onEdit(b)} className={buttonStyles({variant:'secondary', size:'sm'})}>Edit</button> : <span className="text-xs text-muted self-center">Edit locked</span>}
      {b.status === 'open' ? <button type="button" disabled={busy} onClick={()=>onConfirm({type:'dispatch', batch:b})} className={buttonStyles({variant:'secondary', size:'sm'})}>Mark Dispatched</button> : null}
      {b.status === 'dispatched' ? <button type="button" disabled={busy} onClick={()=>onConfirm({type:'deliver', batch:b})} className={buttonStyles({variant:'secondary', size:'sm'})}>Mark Delivered</button> : null}
      {b.status === 'open' ? <button type="button" disabled={busy} onClick={()=>onConfirm({type:'cancel', batch:b})} className={buttonStyles({variant:'ghost', size:'sm', className:'text-danger hover:bg-danger/5'})}>Cancel Batch</button> : null}
      {canDelete(b) ? <button type="button" disabled={busy} onClick={()=>onConfirm({type:'delete', batch:b})} className={buttonStyles({variant:'ghost', size:'sm', className:'text-danger hover:bg-danger/5'})}>Delete</button> : null}
      {!canDelete(b) && b.status !== 'dispatched' && b.status !== 'delivered' ? <span className="text-xs text-muted self-center">Delete unavailable</span> : null}
      <Link href={`/dashboard/operator/my-batches/${b.id}`} prefetch={false} className={buttonStyles({variant:'ghost', size:'sm'})}>View Orders</Link>
    </div>
  );
}

function ConfirmModal({ action, busy, onClose, onConfirm }: { action: {type:'delete'|'dispatch'|'deliver'|'cancel'; batch:Batch}; busy:boolean; onClose:()=>void; onConfirm:()=>void }) {
  const copy = {
    delete: { title:'Delete batch?', body:'This will permanently delete the batch. This action is only allowed when there are no confirmed/paid orders.', cta:'Delete batch' },
    dispatch: { title:'Mark as dispatched?', body:'Confirmed orders for this batch will be marked as dispatched.', cta:'Mark Dispatched' },
    deliver: { title:'Mark as delivered?', body:'Dispatched orders for this batch will be marked as delivered.', cta:'Mark Delivered' },
    cancel: { title:'Cancel this batch?', body:'This will cancel the batch. Confirmed paid orders will become cancelled and marked Refund Pending. This cannot be undone.', cta:'Cancel Batch' },
  }[action.type];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 px-4">
      <div className="w-full max-w-lg rounded-card border border-line bg-surface p-6 shadow-soft">
        <h3 className="text-lg font-semibold text-brand-deep">{copy.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{copy.body}</p>
        <p className="mt-3 text-sm font-medium text-ink">{action.batch.title}</p>
        <div className="mt-6 flex flex-wrap gap-3 justify-end">
          <button type="button" onClick={onClose} disabled={busy} className={buttonStyles({variant:'secondary'})}>Keep batch</button>
          <button type="button" onClick={onConfirm} disabled={busy} className={buttonStyles({className: action.type==='delete' || action.type==='cancel' ? 'bg-danger hover:bg-danger/90' : ''})}>{busy ? 'Working...' : copy.cta}</button>
        </div>
      </div>
    </div>
  );
}

function EditModal({ batch, crops, onClose, onSaved }: { batch: Batch; crops: Crop[]; onClose: ()=>void; onSaved: ()=>Promise<void> }) {
  const [form, setForm] = useState<EditState>({ cropId: batch.cropId, title: batch.title, description: batch.description, image: batch.image, district: batch.district, harvestDate: toDateInput(batch.harvestDate), totalKg: String(batch.totalKg), pricePerKg: String(batch.pricePerKg), minOrderKg: String(batch.minOrderKg), deliveryCharge: String(batch.deliveryCharge) });
  const [errors, setErrors] = useState<Partial<Record<keyof EditState,string>>>({});
  const [saving, setSaving] = useState(false);
  const cropOptions = useMemo(() => {
    const list = [...crops];
    if (batch.cropId && !list.some(c=>c.id===batch.cropId)) list.unshift({ id: batch.cropId, name: batch.cropName, category: batch.category, isActive: false });
    return list;
  }, [batch, crops]);

  function setField<K extends keyof EditState>(k:K,v:string){ setForm(p=>({...p,[k]:v})); setErrors(p=>({...p,[k]:undefined})); }
  function validate(v:EditState){
    const e: Partial<Record<keyof EditState,string>> = {};
    if(!v.cropId) e.cropId='Select a crop.';
    if(!v.title.trim()) e.title='Title is required.';
    if(!v.description.trim()) e.description='Description is required.';
    if(!v.image.trim()) e.image='Image URL is required.'; else { try{ const u=new URL(v.image.trim()); if(!['http:','https:'].includes(u.protocol)) e.image='Image must be a valid URL.'; } catch { e.image='Image must be a valid URL.'; } }
    if(!v.district) e.district='District is required.';
    if(!v.harvestDate) e.harvestDate='Harvest date is required.'; else if(new Date(v.harvestDate).getTime() <= Date.now()) e.harvestDate='Harvest date must be in the future.';
    const total=Number(v.totalKg), price=Number(v.pricePerKg), min=Number(v.minOrderKg), del=Number(v.deliveryCharge);
    if(!v.totalKg || !Number.isFinite(total) || total<=0) e.totalKg='Total kg must be greater than 0.';
    if(!v.pricePerKg || !Number.isFinite(price) || price<=0) e.pricePerKg='Price per kg must be greater than 0.';
    if(!v.minOrderKg || !Number.isFinite(min) || !Number.isInteger(min) || min<=0) e.minOrderKg='Minimum order must be a positive whole number.';
    else if(Number.isFinite(total) && min>total) e.minOrderKg='Minimum order cannot exceed total kg.';
    if(v.deliveryCharge==='' || !Number.isFinite(del) || del<0) e.deliveryCharge='Delivery charge cannot be negative.';
    return e;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = validate(form); setErrors(next); if(Object.keys(next).length>0){ toast.error('Please fix the highlighted fields.'); return; }
    setSaving(true);
    try {
      await authApiFetch(`/api/batches/${batch.id}`, { method:'PATCH', body: JSON.stringify({ cropId: form.cropId, title: form.title.trim(), description: form.description.trim(), image: form.image.trim(), district: form.district, harvestDate: new Date(form.harvestDate).toISOString(), totalKg: Number(form.totalKg), pricePerKg: Number(form.pricePerKg), minOrderKg: Number(form.minOrderKg), deliveryCharge: Number(form.deliveryCharge) }) });
      toast.success('Batch updated.');
      await onSaved();
    } catch (error: unknown) {
      toast.error(error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not update batch.');
    } finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 px-4 py-6">
      <div className="max-h-full w-full max-w-3xl overflow-y-auto rounded-card border border-line bg-surface p-6 shadow-soft">
        <div className="flex items-start justify-between gap-4"><div><h3 className="text-lg font-semibold text-brand-deep">Edit batch</h3><p className="mt-1 text-sm text-muted">Only open batches can be edited. Sold quantity cannot be reduced.</p></div><button type="button" onClick={onClose} className={buttonStyles({variant:'ghost',size:'sm'})}>Close</button></div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Crop" htmlFor="edit-crop" error={errors.cropId}><select id="edit-crop" value={form.cropId} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setField('cropId', e.target.value)} className={inputClass(errors.cropId)}>{cropOptions.map(c=><option key={c.id} value={c.id}>{c.name} ({c.category}){!c.isActive ? ' - inactive' : ''}</option>)}</select></Field>
            <Field label="Harvest date" htmlFor="edit-harvest" error={errors.harvestDate}><input id="edit-harvest" type="date" value={form.harvestDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('harvestDate', e.target.value)} className={inputClass(errors.harvestDate)} /></Field>
          </div>
          <Field label="Title" htmlFor="edit-title" error={errors.title}><input id="edit-title" value={form.title} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('title', e.target.value)} className={inputClass(errors.title)} /></Field>
          <Field label="Description" htmlFor="edit-description" error={errors.description}><textarea id="edit-description" rows={4} value={form.description} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>)=>setField('description', e.target.value)} className={inputClass(errors.description)} /></Field>
          <Field label="Image URL" htmlFor="edit-image" error={errors.image}><input id="edit-image" value={form.image} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('image', e.target.value)} className={inputClass(errors.image)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="District" htmlFor="edit-district" error={errors.district}><select id="edit-district" value={form.district} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setField('district', e.target.value)} className={inputClass(errors.district)}>{DISTRICTS.map(d=><option key={d} value={d}>{d}</option>)}</select></Field>
            <Field label="Total kg" htmlFor="edit-totalKg" error={errors.totalKg}><input id="edit-totalKg" type="number" min="1" step="0.01" value={form.totalKg} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('totalKg', e.target.value)} className={inputClass(errors.totalKg)} /></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price per kg" htmlFor="edit-pricePerKg" error={errors.pricePerKg}><input id="edit-pricePerKg" type="number" min="1" step="0.01" value={form.pricePerKg} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('pricePerKg', e.target.value)} className={inputClass(errors.pricePerKg)} /></Field>
            <Field label="Min order kg" htmlFor="edit-minOrderKg" error={errors.minOrderKg}><input id="edit-minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('minOrderKg', e.target.value)} className={inputClass(errors.minOrderKg)} /></Field>
            <Field label="Delivery charge" htmlFor="edit-deliveryCharge" error={errors.deliveryCharge}><input id="edit-deliveryCharge" type="number" min="0" step="0.01" value={form.deliveryCharge} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('deliveryCharge', e.target.value)} className={inputClass(errors.deliveryCharge)} /></Field>
          </div>
          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <button type="button" onClick={onClose} disabled={saving} className={buttonStyles({variant:'secondary'})}>Cancel</button>
            <button type="submit" disabled={saving} className={buttonStyles()}>{saving ? 'Saving...' : 'Save changes'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label htmlFor={htmlFor} className="text-sm font-medium text-ink">{label}</label>{children}{hint && !error ? <p className="text-xs text-muted">{hint}</p> : null}{error ? <p className="text-xs text-danger" role="alert">{error}</p> : null}</div>;
}
