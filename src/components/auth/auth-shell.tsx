import { BrandLogo } from '@/components/layout/brand-logo';

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

const AUTH_IMAGE = {
  src: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80',
  alt: 'Fresh farm produce arranged in wooden crates at a local market',
};

export function AuthShell({ eyebrow, title, description, children, footer }: AuthShellProps) {
  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(31,90,58,0.08),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(200,154,58,0.10),transparent_30%)]" />
      <div className="public-container relative py-8 sm:py-10 lg:py-14">
        <div className="grid overflow-hidden rounded-[28px] border border-line/80 bg-surface shadow-soft lg:min-h-[720px] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="order-2 relative hidden min-h-[320px] lg:order-1 lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={AUTH_IMAGE.src}
              alt={AUTH_IMAGE.alt}
              className="absolute inset-0 h-full w-full object-cover"
              loading="eager"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/75 via-brand-deep/25 to-brand-deep/10" />
            <div className="absolute inset-x-0 bottom-0 p-8 xl:p-10">
              <div className="max-w-md rounded-2xl border border-white/15 bg-brand-deep/25 p-6 text-white backdrop-blur-[2px]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/75">Farm to home</p>
                <h2 className="mt-3 font-display text-3xl font-bold leading-tight xl:text-4xl">
                  Fresh harvests, planned with care.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/85">
                  KrishiHaat connects buyers with verified farmer groups for harvest pre-orders, clear pricing, and trusted local delivery planning.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 text-xs text-white/85">
                  <span className="rounded-full border border-white/20 px-3 py-1.5">Verified operators</span>
                  <span className="rounded-full border border-white/20 px-3 py-1.5">Harvest pre-orders</span>
                  <span className="rounded-full border border-white/20 px-3 py-1.5">Secure payments</span>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 flex items-center bg-surface/95 px-5 py-8 sm:px-8 sm:py-10 lg:order-2 lg:px-10 xl:px-14">
            <div className="mx-auto w-full max-w-lg">
              <BrandLogo className="mb-8" showTagline />
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-primary">{eyebrow}</p>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-brand-deep sm:text-4xl">{title}</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{description}</p>
              <div className="mt-8">{children}</div>
              <div className="mt-6">{footer}</div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 text-xs text-muted lg:hidden">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-harvest" />
          <span>Verified farmer groups. Clear harvest pre-orders. Trusted local delivery.</span>
        </div>
      </div>
    </section>
  );
}
