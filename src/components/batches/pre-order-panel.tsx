'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useAuth } from '@/components/providers/auth-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { getBatchAvailability } from '@/lib/batch-status';
import { DISTRICTS } from '@/lib/districts';
import { formatBdt, formatKg } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Batch } from '@/types/public';

interface PreOrderPanelProps {
  batch: Batch;
}

interface OrderResponse {
  order: {
    tranId: string;
  };
  gatewayUrl: string;
  tranId: string;
}

interface FormValues {
  phone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

function initialValues(defaultPhone: string, defaultDistrict: string, defaultAddress: string, minOrderKg: number): FormValues {
  return {
    phone: defaultPhone,
    deliveryDistrict: defaultDistrict,
    deliveryAddress: defaultAddress,
    quantityKg: String(minOrderKg),
  };
}

export function PreOrderPanel({ batch }: PreOrderPanelProps) {
  const { user, isPending } = useAuth();
  const availability = getBatchAvailability(batch);

  if (isPending) {
    return <p className="mt-5 text-sm text-muted">Checking your account...</p>;
  }

  if (!availability.canOrder) {
    return (
      <div className="mt-5 rounded-control bg-warning/10 px-4 py-3 text-sm leading-relaxed text-warning" role="note">
        {availability.reason}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mt-5 space-y-4">
        <div className="rounded-control bg-section-green px-4 py-3 text-sm leading-relaxed text-brand-deep" role="note">
          Log in as a buyer to pre-order this harvest. You will return to this batch after login.
        </div>
        <Link
          href={`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`}
          prefetch={false}
          className={buttonStyles({ className: 'w-full' })}
        >
          Log in to pre-order
        </Link>
      </div>
    );
  }

  if (user.role !== 'user') {
    return (
      <div className="mt-5 rounded-control bg-warning/10 px-4 py-3 text-sm leading-relaxed text-warning" role="note">
        Only buyers can place orders.
      </div>
    );
  }

  return <PreOrderForm batch={batch} userName={user.name} userEmail={user.email} defaultPhone={user.phone} defaultDistrict={user.district} defaultAddress={user.address} />;
}

function PreOrderForm({
  batch,
  userName,
  userEmail,
  defaultPhone,
  defaultDistrict,
  defaultAddress,
}: {
  batch: Batch;
  userName: string;
  userEmail: string;
  defaultPhone: string;
  defaultDistrict: string;
  defaultAddress: string;
}) {
  const [values, setValues] = useState<FormValues>(() =>
    initialValues(defaultPhone, defaultDistrict, defaultAddress, batch.minOrderKg),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const quantity = Number(values.quantityKg);
  const quantityValid = Number.isInteger(quantity) && quantity > 0;
  const total = quantityValid ? quantity * batch.pricePerKg + batch.deliveryCharge : batch.deliveryCharge;

  const summary = useMemo(() => {
    if (!quantityValid) {
      return {
        quantityLabel: '—',
        totalLabel: formatBdt(batch.deliveryCharge),
      };
    }
    return {
      quantityLabel: formatKg(quantity),
      totalLabel: formatBdt(total),
    };
  }, [batch.deliveryCharge, quantity, quantityValid, total]);

  function setField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    const phone = values.phone.trim();
    const address = values.deliveryAddress.trim();
    const qty = Number(values.quantityKg);

    if (!phone) next.phone = 'Phone number is required.';
    if (!values.deliveryDistrict) next.deliveryDistrict = 'Select a delivery district.';
    else if (!DISTRICTS.includes(values.deliveryDistrict as (typeof DISTRICTS)[number])) {
      next.deliveryDistrict = 'Select a valid delivery district.';
    }
    if (!address) next.deliveryAddress = 'Delivery address is required.';

    if (!values.quantityKg.trim()) {
      next.quantityKg = 'Quantity is required.';
    } else if (!Number.isInteger(qty) || qty <= 0) {
      next.quantityKg = 'Enter a whole number of kilograms.';
    } else if (qty < batch.minOrderKg) {
      next.quantityKg = `Minimum order is ${batch.minOrderKg} kg.`;
    } else if (qty > batch.availableKg) {
      next.quantityKg = `Only ${batch.availableKg} kg is available right now.`;
    }

    return next;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authApiFetch<OrderResponse>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          batchId: batch.id,
          quantityKg: Number(values.quantityKg),
          phone: values.phone.trim(),
          deliveryDistrict: values.deliveryDistrict,
          deliveryAddress: values.deliveryAddress.trim(),
        }),
      });

      if (!result?.gatewayUrl) {
        throw new Error('Payment gateway URL was not returned.');
      }

      window.location.assign(result.gatewayUrl);
    } catch (error: unknown) {
      const message =
        error instanceof ApiRequestError || error instanceof Error
          ? error.message
          : 'Could not start the order. Please try again.';
      toast.error(message);
      setIsSubmitting(false);
    }
  }

  return (
    <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
      <div className="rounded-control bg-section-green px-4 py-3 text-sm leading-relaxed text-brand-deep" role="note">
        This batch is open. Review your delivery details, then continue to secure SSLCommerz sandbox payment.
      </div>

      <Field label="Full name" htmlFor="order-name">
        <input id="order-name" className={inputClass()} value={userName} readOnly disabled />
      </Field>

      <Field label="Email" htmlFor="order-email">
        <input id="order-email" className={inputClass()} value={userEmail} readOnly disabled />
      </Field>

      <Field label="Phone number" htmlFor="order-phone" error={errors.phone} required>
        <input
          id="order-phone"
          className={inputClass(errors.phone)}
          value={values.phone}
          onChange={(e) => setField('phone', e.target.value)}
          autoComplete="tel"
          inputMode="tel"
          placeholder="01XXXXXXXXX"
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? 'order-phone-error' : undefined}
        />
      </Field>

      <Field label="Delivery district" htmlFor="order-district" error={errors.deliveryDistrict} required>
        <select
          id="order-district"
          className={inputClass(errors.deliveryDistrict)}
          value={values.deliveryDistrict}
          onChange={(e) => setField('deliveryDistrict', e.target.value)}
          aria-invalid={!!errors.deliveryDistrict}
          aria-describedby={errors.deliveryDistrict ? 'order-district-error' : undefined}
        >
          <option value="">Select a district</option>
          {DISTRICTS.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Delivery address" htmlFor="order-address" error={errors.deliveryAddress} required>
        <textarea
          id="order-address"
          className={inputClass(errors.deliveryAddress)}
          value={values.deliveryAddress}
          onChange={(e) => setField('deliveryAddress', e.target.value)}
          rows={3}
          placeholder="House, road, area, upazila"
          aria-invalid={!!errors.deliveryAddress}
          aria-describedby={errors.deliveryAddress ? 'order-address-error' : undefined}
        />
      </Field>

      <Field label="Quantity (kg)" htmlFor="order-quantity" error={errors.quantityKg} required hint={`Minimum ${batch.minOrderKg} kg, up to ${batch.availableKg} kg available.`}>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Decrease quantity"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-lg font-medium text-brand-deep transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSubmitting || (Number.isInteger(quantity) && quantity <= batch.minOrderKg)}
            onClick={() => {
              const current = Number(values.quantityKg);
              const next = Number.isInteger(current) ? Math.max(batch.minOrderKg, current - 1) : batch.minOrderKg;
              setField('quantityKg', String(next));
            }}
          >
            -
          </button>
          <input
            id="order-quantity"
            className={cn(inputClass(errors.quantityKg), 'text-center tabular-nums')}
            type="number"
            min={batch.minOrderKg}
            max={batch.availableKg}
            step={1}
            inputMode="numeric"
            value={values.quantityKg}
            onChange={(e) => setField('quantityKg', e.target.value)}
            aria-invalid={!!errors.quantityKg}
            aria-describedby={errors.quantityKg ? 'order-quantity-error' : 'order-quantity-hint'}
          />
          <button
            type="button"
            aria-label="Increase quantity"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-lg font-medium text-brand-deep transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSubmitting || (Number.isInteger(quantity) && quantity >= batch.availableKg)}
            onClick={() => {
              const current = Number(values.quantityKg);
              const next = Number.isInteger(current) ? Math.min(batch.availableKg, current + 1) : batch.minOrderKg;
              setField('quantityKg', String(next));
            }}
          >
            +
          </button>
        </div>
      </Field>

      <div className="rounded-control border border-line bg-cream px-4 py-4" aria-live="polite">
        <p className="text-sm font-semibold text-brand-deep">Order summary</p>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Quantity</dt>
            <dd className="font-medium tabular-nums text-ink">{summary.quantityLabel}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Price per kg</dt>
            <dd className="font-medium tabular-nums text-ink">{formatBdt(batch.pricePerKg)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Delivery charge</dt>
            <dd className="font-medium tabular-nums text-ink">{formatBdt(batch.deliveryCharge)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
            <dt className="font-semibold text-ink">Total</dt>
            <dd className="font-semibold tabular-nums text-brand-deep">{summary.totalLabel}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">
          {quantityValid
            ? `${quantity} kg x ${formatBdt(batch.pricePerKg)} + ${formatBdt(batch.deliveryCharge)} delivery = ${summary.totalLabel}`
            : 'Enter a valid quantity to see the total.'}
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Redirecting to payment...' : 'Continue to secure payment'}
      </Button>

      <p className="text-xs leading-relaxed text-muted">
        You will be redirected to SSLCommerz (sandbox) to complete payment. Your order is confirmed only after payment is verified.
      </p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  required,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  const errorId = `${htmlFor}-error`;
  const hintId = `${htmlFor}-hint`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label} {required ? <span className="text-danger">*</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function inputClass(error?: string): string {
  return `w-full rounded-control border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 disabled:cursor-not-allowed disabled:bg-cream disabled:text-muted ${
    error ? 'border-danger' : 'border-line'
  }`;
}
