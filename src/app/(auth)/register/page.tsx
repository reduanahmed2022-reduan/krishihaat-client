'use client';

import dynamic from 'next/dynamic';

const RegisterForm = dynamic(() => import('@/components/auth/register-form'), {
  ssr: false,
  loading: () => (
    <section className="public-container py-16">
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-8 text-sm text-muted">Loading...</div>
    </section>
  ),
});

export default function RegisterPage() {
  return <RegisterForm />;
}
