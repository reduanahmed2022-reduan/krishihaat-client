'use client';

import { useEffect, useState } from 'react';

import { LogoMark } from '@/components/layout/brand-logo';
import { cn } from '@/lib/utils';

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

export function UserAvatar({
  src,
  name,
  className,
}: {
  src?: string | null;
  name?: string | null;
  className?: string;
  textClassName?: string;
}) {
  const [broken, setBroken] = useState(false);
  const safeSrc = typeof src === 'string' ? src.trim() : '';

  useEffect(() => {
    setBroken(false);
  }, [safeSrc]);

  const showImage = safeSrc && !broken && !shouldBlockImageUrl(safeSrc);
  const alt = name?.trim() ? `${name.trim()} profile photo` : 'Profile photo';

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={alt}
        onError={() => setBroken(true)}
        className={cn('rounded-full object-cover bg-section-green ring-1 ring-line', className)}
      />
    );
  }

  return (
    <div
      aria-label={name?.trim() ? `${name.trim()} profile` : 'Profile'}
      role="img"
      className={cn(
        'flex items-center justify-center overflow-hidden rounded-full bg-brand-deep text-white ring-1 ring-line/60',
        className,
      )}
    >
      <LogoMark className="h-[72%] w-[72%]" />
    </div>
  );
}
