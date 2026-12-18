'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { apiFetch, authApiFetch, ApiRequestError } from '@/lib/api';
import { DISTRICTS } from '@/lib/districts';
import { cn } from '@/lib/utils';

interface Crop { id: string; name: string; category: string; isActive: boolean; }

type FormState = {
  cropId: string; title: string; description: string; image: string; district: string;
  harvestDate: string; totalKg: string; pricePerKg: string; minOrderKg: string; deliveryCharge: string;
};
type Errors = Partial<Record<keyof FormState, string>>;
const EMPTY: FormState = { cropId:'', title:'', description:'', image:'', district:'', harvestDate:'', totalKg:'', pricePerKg:'', minOrderKg:'', deliveryCharge:'0' };
const inputClass = (err?: string) => cn('w-full rounded-control border bg-surface px-3 py-2.5 text-sm text-ink', err ? 'border-danger' : 'border-line');

function validate(v: FormState): Errors {
  const e: Errors = {};
  if (!v.cropId) e.cropId = 'Select an active crop.';
  if (!v.title.trim()) e.title = 'Title is required.';
  if (!v.description.trim()) e.description = 'Description is required.';
  if (!v.image.trim()) e.image = 'Image URL is required.';
  else { try { const u = new URL(v.image.trim()); if (!['http:','https:'].includes(u.protocol)) e.image = 'Image must be a valid URL.'; } catch { e.image = 'Image must be a valid URL.'; } }
  if (!v.district) e.district = 'District is required.';
  if (!v.harvestDate) e.harvestDate = 'Harvest date is required.';
  else if (new Date(v.harvestDate).getTime() <= Date.now()) e.harvestDate = 'Harvest date must be in the future.';
  const total = Number(v.totalKg); const price = Number(v.pricePerKg); const min = Number(v.minOrderKg); const delivery = Number(v.deliveryCharge);
  if (!v.totalKg || !Number.isFinite(total) || total <= 0) e.totalKg = 'Total kg must be greater than 0.';
  if (!v.pricePerKg || !Number.isFinite(price) || price <= 0) e.pricePerKg = 'Price per kg must be greater than 0.';
  if (!v.minOrderKg || !Number.isFinite(min) || !Number.isInteger(min) || min <= 0) e.minOrderKg = 'Minimum order must be a positive whole number.';
  else if (Number.isFinite(total) && total > 0 && min > total) e.minOrderKg = 'Minimum order cannot exceed total kg.';
  if (v.deliveryCharge === '' || !Number.isFinite(delivery) || delivery < 0) e.deliveryCharge = 'Delivery charge cannot be negative.';
  return e;
}

export default function AddBatchPage() {
  return <DashboardShell title="Add batch" allowRoles={['operator']}><AddBatchContent /></DashboardShell>;
}

function AddBatchContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [previewBroken, setPreviewBroken] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch<Crop[]>('/api/crops?active=true', { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setCrops(data.filter((c) => c.isActive)); })
      .catch(() => { if (!controller.signal.aborted) setCrops([]); })
      .finally(() => { if (!controller.signal.aborted) setLoadingCrops(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => { setPreviewBroken(false); }, [form.image]);
  const previewSrc = useMemo(() => {
    const v = form.image.trim();
    if (!v || previewBroken) return '';
    try { const u = new URL(v); if (!['http:','https:'].includes(u.protocol)) return ''; return v; } catch { return ''; }
  }, [form.image, previewBroken]);

  const isVerified = user?.isVerified === true;
  if (!isVerified) {
    return (
      <Card><CardBody className="p-8"><p className="text-sm font-semibold uppercase tracking-wide text-warning">Account verification required</p><h2 className="mt-2 text-2xl font-bold text-brand-deep">Add Batch is locked</h2><p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Your operator account must be verified by an admin before you can create harvest batches. Once verified, you can list batches for buyers to pre-order.</p></CardBody></Card>
    );
  }

  function setField<K extends keyof FormState>(key: K, value: string) {
    setForm((p) => ({ ...p, [key]: value }));
    setErrors((p) => ({ ...p, [key]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) { toast.error('Please fix the highlighted fields.'); return; }
    setSaving(true);
    try {
      await authApiFetch('/api/batches', {
        method: 'POST',
        body: JSON.stringify({
          cropId: form.cropId,
          title: form.title.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          district: form.district,
          harvestDate: new Date(form.harvestDate).toISOString(),
          totalKg: Number(form.totalKg),
          pricePerKg: Number(form.pricePerKg),
          minOrderKg: Number(form.minOrderKg),
          deliveryCharge: Number(form.deliveryCharge),
        }),
      });
      toast.success('Batch created.');
      router.push('/dashboard/operator/my-batches');
      router.refresh();
    } catch (error: unknown) {
      toast.error(error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not create batch.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardBody className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Active crop" htmlFor="batch-crop" error={errors.cropId}>
              <select id="batch-crop" value={form.cropId} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setField('cropId', e.target.value)} className={inputClass(errors.cropId)} disabled={loadingCrops}>
                <option value="">{loadingCrops ? 'Loading crops...' : 'Select a crop'}</option>
                {crops.map((crop) => <option key={crop.id} value={crop.id}>{crop.name} ({crop.category})</option>)}
              </select>
            </Field>
            <Field label="Harvest date" htmlFor="batch-harvest" error={errors.harvestDate}>
              <input id="batch-harvest" type="date" value={form.harvestDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('harvestDate', e.target.value)} className={inputClass(errors.harvestDate)} />
            </Field>
          </div>

          <Field label="Batch title" htmlFor="batch-title" error={errors.title}>
            <input id="batch-title" value={form.title} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('title', e.target.value)} maxLength={200} className={inputClass(errors.title)} />
          </Field>

          <Field label="Description" htmlFor="batch-description" error={errors.description}>
            <textarea id="batch-description" value={form.description} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>)=>setField('description', e.target.value)} maxLength={2000} rows={4} className={inputClass(errors.description)} />
          </Field>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_180px]">
            <Field label="Image URL" htmlFor="batch-image" error={errors.image} hint="Use a direct image URL.">
              <input id="batch-image" value={form.image} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('image', e.target.value)} placeholder="https://..." className={inputClass(errors.image)} />
            </Field>
            <div>
              <p className="text-sm font-medium text-ink">Preview</p>
              <div className="mt-1.5 h-28 overflow-hidden rounded-control border border-line bg-section-green">
                {previewSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewSrc} alt="Batch preview" className="h-full w-full object-cover" onError={() => setPreviewBroken(true)} />
                ) : (
                  <div className="flex h-full items-center justify-center px-3 text-center text-xs text-muted">Image preview will appear here</div>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="District" htmlFor="batch-district" error={errors.district}>
              <select id="batch-district" value={form.district} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setField('district', e.target.value)} className={inputClass(errors.district)}>
                <option value="">Select district</option>
                {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>
            <ReadOnlyField label="Farm / group name" value={user?.farmName || '—'} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Total kg" htmlFor="batch-totalKg" error={errors.totalKg}><input id="batch-totalKg" type="number" min="1" step="0.01" value={form.totalKg} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('totalKg', e.target.value)} className={inputClass(errors.totalKg)} /></Field>
            <Field label="Price per kg (BDT)" htmlFor="batch-pricePerKg" error={errors.pricePerKg}><input id="batch-pricePerKg" type="number" min="1" step="0.01" value={form.pricePerKg} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('pricePerKg', e.target.value)} className={inputClass(errors.pricePerKg)} /></Field>
            <Field label="Minimum order kg" htmlFor="batch-minOrderKg" error={errors.minOrderKg}><input id="batch-minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('minOrderKg', e.target.value)} className={inputClass(errors.minOrderKg)} /></Field>
            <Field label="Delivery charge (BDT)" htmlFor="batch-deliveryCharge" error={errors.deliveryCharge}><input id="batch-deliveryCharge" type="number" min="0" step="0.01" value={form.deliveryCharge} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setField('deliveryCharge', e.target.value)} className={inputClass(errors.deliveryCharge)} /></Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ReadOnlyField label="Operator name" value={user?.name || '—'} />
            <ReadOnlyField label="Operator email" value={user?.email || '—'} />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <button type="submit" disabled={saving} className={buttonStyles({ className: 'min-w-36' })}>{saving ? 'Creating...' : 'Create batch'}</button>
            <p className="text-xs text-muted">Batch will be created as open with full available quantity.</p>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label htmlFor={htmlFor} className="text-sm font-medium text-ink">{label}</label>{children}{hint && !error ? <p className="text-xs text-muted">{hint}</p> : null}{error ? <p className="text-xs text-danger" role="alert">{error}</p> : null}</div>;
}
function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return <div className="space-y-1.5"><p className="text-sm font-medium text-ink">{label}</p><div className="rounded-control border border-line bg-cream px-3 py-2.5 text-sm text-muted break-all">{value}</div><p className="text-xs text-muted">Read-only</p></div>;
}
