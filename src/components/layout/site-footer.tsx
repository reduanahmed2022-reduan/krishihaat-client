import Link from 'next/link';
import { Facebook, Instagram, Linkedin } from 'lucide-react';

import { BrandLogo } from '@/components/layout/brand-logo';
import { BRAND, CROP_CATEGORIES } from '@/lib/constants';

const quickLinks = [
  { href: '/', label: 'Home' },
  { href: '/batches', label: 'Harvest Batches' },
  { href: '/about', label: 'About' },
] as const;

const socialLinks = [
  { href: 'https://www.facebook.com', label: 'Facebook', icon: Facebook },
  { href: 'https://www.instagram.com', label: 'Instagram', icon: Instagram },
  { href: 'https://www.linkedin.com', label: 'LinkedIn', icon: Linkedin },
] as const;

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[#7DD3FC] text-[#073B4C]">
      <div className="public-container py-[14px] sm:py-[22px]">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <BrandLogo />
            <p className="max-w-xs text-sm leading-relaxed text-[#073B4C]">{BRAND.tagline}</p>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#073B4C]">
              Quick Links
            </h2>
            <ul className="space-y-1.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} prefetch={false} className="text-[#073B4C] underline-offset-4 transition-colors hover:text-[#073B4C] hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#073B4C]">
              Crop Categories
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
              {CROP_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(category)}`}
                    prefetch={false}
                    className="text-[#073B4C] underline-offset-4 transition-colors hover:text-[#073B4C] hover:underline"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#073B4C]">
              Contact
            </h2>
            <address className="space-y-1 text-sm not-italic text-[#073B4C]">
              <p>{BRAND.contactEmail}</p>
              <p>{BRAND.contactPhone}</p>
              <p>{BRAND.contactAddress}</p>
            </address>
            <div className="mt-3 flex items-center gap-3">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#073B4C]/25 text-[#073B4C] transition-colors hover:border-[#073B4C]/50 hover:text-[#073B4C]"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#073B4C]/25 text-[#073B4C] transition-colors hover:border-[#073B4C]/50 hover:text-[#073B4C]"
              >
                <XLogo />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-[#BAE6FD] pt-3 text-center text-xs text-[#073B4C]/80 sm:text-left">
          © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
