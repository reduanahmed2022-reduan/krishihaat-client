'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { LogoMark } from '@/components/layout/brand-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { DISTRICTS } from '@/lib/districts';
import { cn } from '@/lib/utils';

interface Profile {
  id: string;
  email: string;
  name: string;
  image: string;
  role: 'user' | 'operator' | 'admin';
  phone: string;
  district: string;
  address: string;
  farmName: string;
  isVerified: boolean;
}

interface FormState {
  name: string;
  image: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const BLOCKED_IMAGE_HOSTS = new Set(['example.test', 'example.com', 'example.org', 'example.net']);

function shouldBlockImageUrl(src: string): boolean {
  const value = src.trim();
  if (!value) return true;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return (
      BLOCKED_IMAGE_HOSTS.has(host) ||
      host.endsWith('.example.test') ||
      host.endsWith('.example.com') ||
      host.endsWith('.example.org') ||
      host.endsWith('.example.net')
    );
  } catch {
    return false;
  }
}

function validate(values: FormState, role: Profile['role']): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = 'Name is required.';
  else if (values.name.trim().length > 100) errors.name = 'Name is too long.';

  if (values.image.trim()) {
    try {
      const url = new URL(values.image.trim());
      if (url.protocol !== 'http:' && url.protocol !== 'https:') errors.image = 'Image must be a valid URL.';
    } catch {
      errors.image = 'Image must be a valid URL.';
    }
  }

  if (!values.phone.trim()) errors.phone = 'Phone number is required.';
  if (!values.district.trim()) errors.district = 'District is required.';
  if (!values.address.trim()) errors.address = 'Address is required.';

  if (role === 'operator' && !values.farmName.trim()) {
    errors.farmName = 'Farm or group name is required for operators.';
  }

  return errors;
}

function toFormState(profile: Profile): FormState {
  return {
    name: profile.name ?? '',
    image: profile.image ?? '',
    phone: profile.phone ?? '',
    district: profile.district ?? '',
    address: profile.address ?? '',
    farmName: profile.farmName ?? '',
  };
}

const inputClass = (hasError?: string) =>
  cn('w-full rounded-control border bg-surface px-3 py-2.5 text-sm text-ink', hasError ? 'border-danger' : 'border-line');

export default function ProfilePage() {
  return (
    <DashboardShell title="Profile" allowRoles={['user', 'operator', 'admin']}>
      <ProfileContent />
    </DashboardShell>
  );
}

function ProfileContent() {
  const { refetch } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<FormState>({ name: '', image: '', phone: '', district: '', address: '', farmName: '' });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [previewBroken, setPreviewBroken] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    authApiFetch<Profile>('/api/users/me', { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setProfile(data);
        setForm(toFormState(data));
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
        const message = error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not load profile.';
        setLoadError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    setPreviewBroken(false);
  }, [form.image]);

  const previewSrc = useMemo(() => {
    const value = form.image.trim();
    if (!value || shouldBlockImageUrl(value) || previewBroken) return '';
    return value;
  }, [form.image, previewBroken]);

  function setField<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    const nextErrors = validate(form, profile.role);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    const payload: Record<string, string> = {
      name: form.name.trim(),
      image: form.image.trim(),
      phone: form.phone.trim(),
      district: form.district.trim(),
      address: form.address.trim(),
    };
    if (profile.role === 'operator') {
      payload.farmName = form.farmName.trim();
    }

    setSaving(true);
    try {
      const updated = await authApiFetch<Profile>('/api/users/me', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setProfile(updated);
      setForm(toFormState(updated));
      await refetch();
      toast.success('Profile updated.');
    } catch (error: unknown) {
      const message = error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not update profile.';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]" aria-hidden="true">
        <div className="h-72 animate-pulse rounded-card border border-line bg-surface" />
        <div className="h-96 animate-pulse rounded-card border border-line bg-surface" />
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <Card>
        <CardBody className="p-6">
          <h2 className="text-lg font-semibold text-brand-deep">Could not load profile</h2>
          <p className="mt-2 text-sm text-muted">{loadError ?? 'Profile data was not available.'}</p>
          <button type="button" onClick={() => window.location.reload()} className={buttonStyles({ className: 'mt-4' })}>
            Reload page
          </button>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <Card className="self-start">
        <CardBody className="p-6">
          <div className="flex flex-col items-center text-center">
            <div className="h-28 w-28 overflow-hidden rounded-full border border-line bg-section-green ring-1 ring-line/60">
              {previewSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewSrc}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                  onError={() => setPreviewBroken(true)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brand-deep text-white" aria-label="KrishiHaat logo avatar" role="img">
                  <LogoMark className="h-[72%] w-[72%]" />
                </div>
              )}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-brand-deep">{profile.name || 'Your profile'}</h2>
            <p className="mt-1 break-all text-sm text-muted">{profile.email}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="inline-flex rounded-full border border-brand-primary/20 bg-brand-primary/10 px-3 py-1 text-xs font-semibold text-brand-deep">
                {profile.role === 'operator' ? 'Operator' : profile.role === 'admin' ? 'Admin' : 'Buyer'}
              </span>
              {profile.role === 'operator' ? (
                <span className={cn('inline-flex rounded-full border px-3 py-1 text-xs font-semibold', profile.isVerified ? 'border-brand-primary/20 bg-brand-primary/10 text-brand-deep' : 'border-amber-200 bg-amber-50 text-amber-800')}>
                  {profile.isVerified ? 'Verified' : 'Pending verification'}
                </span>
              ) : null}
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <div className="border-b border-line px-6 py-5">
          <h2 className="text-lg font-semibold text-brand-deep">Account details</h2>
          <p className="mt-1 text-sm text-muted">Update your contact details. Email and role cannot be changed here.</p>
        </div>
        <CardBody className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" htmlFor="profile-name" error={errors.name}>
                <input id="profile-name" value={form.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setField('name', e.target.value)} maxLength={100} autoComplete="name" className={inputClass(errors.name)} />
              </Field>
              <Field label="Phone number" htmlFor="profile-phone" error={errors.phone}>
                <input id="profile-phone" value={form.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setField('phone', e.target.value)} maxLength={30} autoComplete="tel" className={inputClass(errors.phone)} />
              </Field>
            </div>

            <Field label="Photo URL" htmlFor="profile-image" error={errors.image} hint="Use a direct image URL. Leave empty to use the KrishiHaat logo.">
              <input id="profile-image" value={form.image} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setField('image', e.target.value)} placeholder="https://..." autoComplete="url" className={inputClass(errors.image)} />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="District" htmlFor="profile-district" error={errors.district}>
                <select
                  id="profile-district"
                  value={form.district}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setField('district', e.target.value)}
                  className={inputClass(errors.district)}
                >
                  <option value="">Select district</option>
                  {DISTRICTS.map((district) => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </Field>

              {profile.role === 'operator' ? (
                <Field label="Farm / group name" htmlFor="profile-farmName" error={errors.farmName}>
                  <input id="profile-farmName" value={form.farmName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setField('farmName', e.target.value)} maxLength={120} className={inputClass(errors.farmName)} />
                </Field>
              ) : (
                <ReadOnlyField label="Farm / group name" value={profile.farmName || 'Not applicable'} />
              )}
            </div>

            <Field label="Address" htmlFor="profile-address" error={errors.address}>
              <textarea
                id="profile-address"
                value={form.address}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setField('address', e.target.value)}
                maxLength={300}
                rows={3}
                className={inputClass(errors.address)}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <ReadOnlyField label="Email" value={profile.email} />
              <ReadOnlyField label="Role" value={profile.role === 'operator' ? 'Operator' : profile.role === 'admin' ? 'Admin' : 'Buyer'} />
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
              <button type="submit" disabled={saving} className={buttonStyles({ className: 'min-w-36' })}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
              <p className="text-xs text-muted">Changes update your account name and photo across the dashboard.</p>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">{label}</label>
      {children}
      {hint && !error ? <p className="text-xs text-muted">{hint}</p> : null}
      {error ? <p className="text-xs text-danger" role="alert">{error}</p> : null}
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-ink">{label}</p>
      <div className="rounded-control border border-line bg-cream px-3 py-2.5 text-sm text-muted break-all">{value}</div>
      <p className="text-xs text-muted">Read-only</p>
    </div>
  );
}
