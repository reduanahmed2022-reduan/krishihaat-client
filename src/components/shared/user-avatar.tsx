'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const BLOCKED_IMAGE_HOSTS = new Set(['example.test', 'example.com', 'example.org', 'example.net']);

function shouldBlockImageUrl(src: string): boolean {
  const value = src.trim();
  if (!value) return true;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return BLOCKED_IMAGE_HOSTS.has(host) || host.endsWith('.example.test') || host.endsWith('.example.com') || host.endsWith('.example.org') || host.endsWith('.example.net');
  } catch {
    return false;
  }
}

export function UserAvatar({
  src,
  name,
  className,
  textClassName,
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
  const initial = (name?.trim() || 'U').charAt(0).toUpperCase();

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt=""
        onError={() => setBroken(true)}
        className={cn('rounded-full object-cover bg-section-green', className)}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn('flex items-center justify-center rounded-full bg-section-green font-semibold text-brand-deep', className, textClassName)}
    >
      {initial}
    </div>
  );
}
