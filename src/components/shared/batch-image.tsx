'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const FALLBACK_IMAGE = '/images/harvest-fallback.svg';

interface BatchImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}

export function BatchImage({
  src,
  alt,
  className,
  imageClassName,
  priority = false,
}: BatchImageProps) {
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    setHasFailed(false);
  }, [src]);

  const resolvedSrc = !src || hasFailed ? FALLBACK_IMAGE : src;

  return (
    <div className={cn('relative overflow-hidden bg-section-green', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Batch image hosts come from the API; a native image with a local fallback avoids hardcoded remote host rules. */}
      <img
        src={resolvedSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setHasFailed(true)}
        className={cn('h-full w-full object-cover', imageClassName)}
      />
    </div>
  );
}
