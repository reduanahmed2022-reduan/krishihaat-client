'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAuth } from '@/components/providers/auth-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authClient } from '@/lib/auth-client';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (!isPending && user) {
      router.replace('/');
    }
  }, [isPending, router, user]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);

    const { error } = await authClient.signIn.email({
      email: values.email.trim(),
      password: values.password,
      callbackURL: '/',
    });

    if (error) {
      const message = error.message ?? 'Login failed. Please check your details.';
      setServerError(message);
      toast.error(message);
      return;
    }

    toast.success('Logged in successfully.');
    router.replace('/');
    router.refresh();
  });

  const handleGoogleLogin = async () => {
    setServerError(null);
    setIsGoogleLoading(true);

    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${window.location.origin}/`,
    });

    if (error) {
      const message = error.message ?? 'Google login could not be started.';
      setServerError(message);
      toast.error(message);
      setIsGoogleLoading(false);
    }
  };

  return (
    <section className="public-container section-spacing">
      <div className="mx-auto max-w-xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">Welcome back</p>
          <h1 className="text-3xl font-bold text-brand-deep sm:text-4xl">Log in to KrishiHaat</h1>
          <p className="text-muted">Use your email and password, or continue with Google.</p>
        </div>

        <Card>
          <CardBody className="p-6 sm:p-8">
            <form className="space-y-5" onSubmit={onSubmit} noValidate>
              <Field label="Email" error={errors.email?.message}>
                <input className={inputClass(errors.email?.message)} type="email" autoComplete="email" {...register('email')} />
              </Field>

              <Field label="Password" error={errors.password?.message}>
                <input className={inputClass(errors.password?.message)} type="password" autoComplete="current-password" {...register('password')} />
              </Field>

              {serverError && (
                <p className="rounded-control border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger" role="alert">
                  {serverError}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting || isGoogleLoading || isPending}>
                {isSubmitting ? 'Logging in...' : 'Log in'}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-line" />
              <span className="text-xs uppercase tracking-wider text-muted">or</span>
              <div className="h-px flex-1 bg-line" />
            </div>

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleGoogleLogin}
              disabled={isSubmitting || isGoogleLoading || isPending}
            >
              {isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}
            </Button>

            <p className="mt-6 text-center text-sm text-muted">
              New to KrishiHaat?{' '}
              <Link href="/register" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'px-1' })}>
                Create an account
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
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {error && <span className="block text-xs text-danger" role="alert">{error}</span>}
    </label>
  );
}

function inputClass(hasError?: string): string {
  return `w-full rounded-control border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 ${
    hasError ? 'border-danger' : 'border-line'
  }`;
}
