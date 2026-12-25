'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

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

// Crop-name-specific agricultural photographs.
// Priority order: 1) Backend-provided valid image URL, 2) Crop-specific photograph,
// 3) Neutral fallback for unknown crops or failed loads.
// All image paths are relative to the project's public/ directory.
const CROP_SPECIFIC_IMAGES: Record<string, string> = {
  // Vegetables
  tomato: '/images/crops/tomatoes-fresh.jpg',
  potato: '/images/crops/potatoes-fresh.jpg',
  eggplant: '/images/crops/eggplant-fresh.jpg',
  cauliflower: '/images/crops/cauliflower-fresh.jpg',
  cabbage: '/images/crops/cabbage-fresh.jpg',
  carrot: '/images/crops/carrots-fresh.jpg',
  pumpkin: '/images/crops/pumpkins-fresh.jpg',
  // Fruit
  mango: '/images/crops/mangoes-fresh.jpg',
  // Grain
  rice: '/images/crops/rice-harvested.jpg',
  // Fish
  fish: '/images/crops/rui-fish.jpg',
  // Generic fallback for any unrecognized crop
  fallback: '/images/harvest-fallback.svg',
};

// Neutral fallback image - consistent styling, no specific crop identification
const FALLBACK_IMAGE = '/images/harvest-fallback.svg';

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
  const [failureCount, setFailureCount] = useState(0);

  useEffect(() => {
    setFailureCount(0);
  }, [src]);

  // Determine the crop name from alt text for photo mapping.
  // Expected alt format: "Batch title: CropName harvest from FarmName"
  // Fall back to extracting from category if crop name can't be determined.
  const altLower = alt?.toLowerCase() || '';
  const detectedCropName: string = (
    // Try to extract specific crop name from alt text
    altLower.match(/(tomato|potato|eggplant|cauliflower|cabbage|carrot|pumpkin|mango|rice|fish)/i) ?
      // Return the first matched crop name in lowercase
      (altLower.match(/(tomato|potato|eggplant|cauliflower|cabbage|carrot|pumpkin|mango|rice|fish)/i)![1].toLowerCase()) :
      // Fall back to category-based detection
      detectCropFromCategory(altLower)
  ) || 'fallback';

  // Keep a valid backend URL first, then try the crop photo and neutral fallback.
  const blocked = shouldUseFallback(src);
  const backendSrc = !blocked && (src.trim().startsWith('/') || src.trim().startsWith('http'))
    ? src.trim()
    : null;
  const cropSrc = CROP_SPECIFIC_IMAGES[detectedCropName] || FALLBACK_IMAGE;
  const imageSources = [...new Set([backendSrc, cropSrc, FALLBACK_IMAGE].filter((value): value is string => Boolean(value)))];
  const resolvedSrc = imageSources[Math.min(failureCount, imageSources.length - 1)];

  return (
    <div className={cn('relative overflow-hidden bg-section-green', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Batch image hosts come from the API; a native image with a local fallback avoids hardcoded remote host rules. */}
      <img
        src={resolvedSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        sizes={sizes}
        onError={() => setFailureCount((count) => Math.min(count + 1, imageSources.length - 1))}
        className={cn('h-full w-full object-cover', imageClassName)}
      />
    </div>
  );
}

// Detects the crop name from the category and alt text patterns.
// Used as a fallback when crop name cannot be directly extracted from alt text.
function detectCropFromCategory(altLower: string): string {
  // Map category values to likely crop names
  const categoryMap: Record<string, string> = {
    'tomato': 'tomato',
    'brinjal': 'eggplant',
    'vegetable': 'carrot', // default vegetable
    'fruit': 'mango',
    'fish': 'fish',
    'rice': 'rice',
    'spice': 'carrot', // default fallback
  };

  // Check for explicit crop mentions first
  const cropMatch = altLower.match(/(tomato|potato|eggplant|cauliflower|cabbage|carrot|pumpkin|mango|rice|fish)/i);
  if (cropMatch) {
    return cropMatch[1].toLowerCase();
  }

  // Try category-based detection
  const catMatch = altLower.match(/(fruit|vegetable|rice & grain|fish|honey & dairy|spice)/i);
  if (catMatch) {
    const category = catMatch[1].toLowerCase();
    return categoryMap[category] || 'fallback';
  }

  return 'fallback';
}
