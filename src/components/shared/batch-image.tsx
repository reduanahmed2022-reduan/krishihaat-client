'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const FALLBACK_IMAGE = '/images/harvest-fallback.svg';
const BLOCKED_IMAGE_HOSTS = new Set(['example.test', 'example.com', 'example.org', 'example.net']);

function shouldUseFallback(src: string): boolean {
  const value = src.trim();
  if (!value) return true;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return BLOCKED_IMAGE_HOSTS.has(host) || host.endsWith('.example.test') || host.endsWith('.example.com') || host.endsWith('.example.org') || host.endsWith('.example.net');
  } catch {
    // Allow local/relative URLs; invalid absolute URLs will fall back via onError.
    return false;
  }
}

interface BatchImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
}

export function BatchImage({
  src,
  alt,
  className,
  imageClassName,
  priority = false,
  sizes,
}: BatchImageProps) {
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    setHasFailed(false);
  }, [src]);

  const blocked = shouldUseFallback(src);
  const resolvedSrc = blocked || hasFailed || !src.trim() ? FALLBACK_IMAGE : src;

  return (
    <div className={cn('relative overflow-hidden bg-section-green', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Batch image hosts come from the API; a native image with a local fallback avoids hardcoded remote host rules. */}
      <img
        src={resolvedSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        sizes={sizes}
        onError={() => setHasFailed(true)}
        className={cn('h-full w-full object-cover', imageClassName)}
      />
    </div>
  );
}
