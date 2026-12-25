'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { AuthShell } from '@/components/auth/auth-shell';
import { GoogleMark } from '@/components/auth/google-mark';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { DISTRICTS } from '@/lib/districts';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.').max(128).refine(
      (val) => /[A-Z]/.test(val) && /[a-z]/.test(val),
      'Password must contain at least one uppercase and one lowercase letter.',
    ),
    phone: z.string().max(30).optional(),
    district: z.string().optional(),
    address: z.string().optional(),
    role: z.enum(['user', 'operator']),
    farmName: z.string().trim().max(120).optional(),
  })
  .superRefine((values, ctx) => {
    if (values.district && !DISTRICTS.includes(values.district as (typeof DISTRICTS)[number])) {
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

export default function RegisterForm() {
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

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

  const handleGoogleSignUp = async () => {
    setServerError(null);
    setIsGoogleLoading(true);

    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${window.location.origin}/`,
    });

    if (error) {
      const message = error.message ?? 'Google sign-up could not be started.';
      setServerError(message);
      toast.error(message);
      setIsGoogleLoading(false);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);

    const payload: Record<string, unknown> = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
    };

    // Only include optional fields if they have values
    if (values.phone && values.phone.trim()) {
      payload.phone = values.phone.trim();
    }
    if (values.district && values.district.trim()) {
      payload.district = values.district.trim();
    }
    if (values.address && values.address.trim()) {
      payload.address = values.address.trim();
    }

    if (values.role === 'operator' && values.farmName?.trim()) {
      payload.farmName = values.farmName.trim();
    }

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
    <AuthShell
      eyebrow="Join KrishiHaat"
      title="Create your account"
      description="Register as a buyer or farmer/operator. Admin accounts cannot be self-registered."
      footer={
        <p className="text-sm text-muted">
          Already have an account?{' '}
          <Link href="/login" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'px-1' })}>
            Log in
          </Link>
        </p>
      }
    >
      <form className="space-y-3.5" onSubmit={onSubmit} noValidate>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Full name" error={errors.name?.message}>
            <input className={inputClass(errors.name?.message)} autoComplete="name" placeholder="Your full name" {...register('name')} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <input className={inputClass(errors.email?.message)} type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
          </Field>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message} hint="At least 8 characters.">
            <div className="relative">
              <input
                className={`${inputClass(errors.password?.message)} pr-11`}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a password"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </Field>
          <Field label="Phone" error={errors.phone?.message}>
            <input className={inputClass(errors.phone?.message)} autoComplete="tel" placeholder="01XXXXXXXXX" {...register('phone')} />
          </Field>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="District" error={errors.district?.message}>
            <select className={inputClass(errors.district?.message)} defaultValue="" {...register('district')}>
              <option value="" disabled>Select a district</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>{district}</option>
              ))}
            </select>
          </Field>
          <Field label="Address" error={errors.address?.message}>
            <input className={inputClass(errors.address?.message)} autoComplete="street-address" placeholder="House, area, upazila" {...register('address')} />
          </Field>
        </div>

        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-ink">Account type</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-2.5 transition ${selectedRole === 'user' ? 'border-brand-primary bg-brand-primary/[0.04] ring-2 ring-brand-primary/10' : 'border-line bg-cream/30 hover:border-brand-primary/30'}`}>
              <input type="radio" value="user" className="mt-0.5 h-4 w-4 accent-brand-primary" {...register('role')} />
              <span>
                <span className="block text-sm font-medium text-ink">Buyer (User)</span>
                <span className="block text-xs text-muted">Pre-order harvests and track orders.</span>
              </span>
            </label>
            <label className={`flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-2.5 transition ${selectedRole === 'operator' ? 'border-brand-primary bg-brand-primary/[0.04] ring-2 ring-brand-primary/10' : 'border-line bg-cream/30 hover:border-brand-primary/30'}`}>
              <input type="radio" value="operator" className="mt-0.5 h-4 w-4 accent-brand-primary" {...register('role')} />
              <span>
                <span className="block text-sm font-medium text-ink">Farmer / Operator</span>
                <span className="block text-xs text-muted">List harvest batches after verification.</span>
              </span>
            </label>
          </div>
          {errors.role?.message && <span className="block text-xs text-danger" role="alert">{errors.role.message}</span>}
        </fieldset>

        {selectedRole === 'operator' && (
          <Field label="Farm name" error={errors.farmName?.message}>
            <input className={inputClass(errors.farmName?.message)} placeholder="Your farm or group name" {...register('farmName')} />
          </Field>
        )}

        {serverError && (
          <p className="rounded-control border border-danger/20 bg-danger/5 px-3 py-2.5 text-sm text-danger" role="alert">
            {serverError}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting || isGoogleLoading || isPending}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted">or</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full gap-3"
        onClick={handleGoogleSignUp}
        disabled={isSubmitting || isGoogleLoading || isPending}
      >
        <GoogleMark className="h-5 w-5 shrink-0" />
        <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
      </Button>
    </AuthShell>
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
  return `w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition focus:border-brand-primary/40 focus:bg-surface focus:outline-none focus:ring-4 focus:ring-brand-primary/10 ${
    hasError ? 'border-danger/70 bg-danger/[0.02]' : 'border-line'
  }`;
}
