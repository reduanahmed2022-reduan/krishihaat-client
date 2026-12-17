'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAuth } from '@/components/providers/auth-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authClient } from '@/lib/auth-client';
import { DISTRICTS } from '@/lib/districts';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
    phone: z.string().trim().min(6, 'Phone number is required.').max(30),
    district: z.string().trim().min(1, 'Select a district.'),
    address: z.string().trim().min(5, 'Address is required.').max(300),
    role: z.enum(['user', 'operator']),
    farmName: z.string().trim().max(120).optional(),
  })
  .superRefine((values, ctx) => {
    if (!DISTRICTS.includes(values.district as (typeof DISTRICTS)[number])) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['district'],
        message: 'Select a valid district.',
      });
    }

    if (values.role === 'operator' && !values.farmName?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['farmName'],
        message: 'Farm name is required for operators.',
      });
    }
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phone: '',
      district: '',
      address: '',
      role: 'user',
      farmName: '',
    },
  });

  const selectedRole = useWatch({ control, name: 'role' });

  useEffect(() => {
    if (!isPending && user) {
      router.replace('/');
    }
  }, [isPending, router, user]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      phone: values.phone.trim(),
      district: values.district,
      address: values.address.trim(),
      role: values.role,
      farmName: values.role === 'operator' ? (values.farmName?.trim() ?? '') : '',
    };

    const { error } = await authClient.signUp.email(payload as Parameters<typeof authClient.signUp.email>[0]);

    if (error) {
      const message = error.message ?? 'Registration failed. Please try again.';
      setServerError(message);
      toast.error(message);
      return;
    }

    toast.success(
      values.role === 'operator'
        ? 'Operator account created. It will be active after admin verification.'
        : 'Account created successfully.',
    );
    router.replace('/');
    router.refresh();
  });

  return (
    <section className="public-container section-spacing">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">Join KrishiHaat</p>
          <h1 className="text-3xl font-bold text-brand-deep sm:text-4xl">Create your account</h1>
          <p className="text-muted">Register as a buyer or as a farmer/operator. Admin accounts cannot be self-registered.</p>
        </div>

        <Card>
          <CardBody className="p-6 sm:p-8">
            <form className="space-y-5" onSubmit={onSubmit} noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Full name" error={errors.name?.message}>
                  <input className={inputClass(errors.name?.message)} autoComplete="name" {...register('name')} />
                </Field>
                <Field label="Email" error={errors.email?.message}>
                  <input className={inputClass(errors.email?.message)} type="email" autoComplete="email" {...register('email')} />
                </Field>
              </div>

              <Field label="Password" error={errors.password?.message} hint="At least 8 characters.">
                <input className={inputClass(errors.password?.message)} type="password" autoComplete="new-password" {...register('password')} />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Phone" error={errors.phone?.message}>
                  <input className={inputClass(errors.phone?.message)} autoComplete="tel" {...register('phone')} />
                </Field>
                <Field label="District" error={errors.district?.message}>
                  <select className={inputClass(errors.district?.message)} defaultValue="" {...register('district')}>
                    <option value="" disabled>Select a district</option>
                    {DISTRICTS.map((district) => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Address" error={errors.address?.message}>
                <textarea className={inputClass(errors.address?.message)} rows={3} autoComplete="street-address" {...register('address')} />
              </Field>

              <Field label="Account type" error={errors.role?.message}>
                <select className={inputClass(errors.role?.message)} {...register('role')}>
                  <option value="user">Buyer (User)</option>
                  <option value="operator">Farmer / Operator</option>
                </select>
              </Field>

              {selectedRole === 'operator' && (
                <Field label="Farm name" error={errors.farmName?.message}>
                  <input className={inputClass(errors.farmName?.message)} {...register('farmName')} />
                </Field>
              )}

              {serverError && (
                <p className="rounded-control border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger" role="alert">
                  {serverError}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting || isPending}>
                {isSubmitting ? 'Creating account...' : 'Create account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              Already have an account?{' '}
              <Link href="/login" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'px-1' })}>
                Log in
              </Link>
            </p>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && !error && <span className="block text-xs text-muted">{hint}</span>}
      {error && <span className="block text-xs text-danger" role="alert">{error}</span>}
    </label>
  );
}

function inputClass(hasError?: string): string {
  return `w-full rounded-control border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 ${
    hasError ? 'border-danger' : 'border-line'
  }`;
}
