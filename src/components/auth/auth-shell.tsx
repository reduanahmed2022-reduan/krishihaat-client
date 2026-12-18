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
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(31,90,58,0.06),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(200,154,58,0.07),transparent_26%)]" />
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="grid w-full overflow-hidden rounded-[22px] border border-line/80 bg-surface shadow-soft lg:grid-cols-[0.88fr_1.12fr]">
          <div className="relative hidden min-h-[560px] lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={AUTH_IMAGE.src}
              alt={AUTH_IMAGE.alt}
              className="absolute inset-0 h-full w-full object-cover"
              loading="eager"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/70 via-brand-deep/18 to-brand-deep/8" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <div className="max-w-xs rounded-2xl border border-white/15 bg-brand-deep/20 p-4 text-white backdrop-blur-[2px]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">Farm to home</p>
                <h2 className="mt-2 font-display text-xl font-bold leading-tight xl:text-2xl">
                  Fresh harvests, planned with care.
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-white/85">
                  Verified farmer groups, clear pre-orders, and trusted local delivery.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center bg-surface/95 px-5 py-5 sm:px-7 sm:py-6 lg:px-8">
            <div className="mx-auto w-full max-w-lg">
              <BrandLogo className="mb-4" showTagline />
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-primary">{eyebrow}</p>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-brand-deep sm:text-[1.75rem]">{title}</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
              <div className="mt-4">{children}</div>
              <div className="mt-3">{footer}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
