// src/utils/mealImageCache.js
// Persistent in-memory + CacheStorage image loader so Hugging Face dish images
// load ONCE and never re-fetch or flicker when scrolling up/down or switching days.

export const HF_MEAL_IMAGE_BASE =
  'https://huggingface.co/datasets/pavankumarpalla/FoodCraft-Meal-Planner/resolve/main/images';

const CACHE_NAME = 'foodcraft-hf-meal-images-v2';

// Synchronous in-memory cache: sourceUrl -> decoded local blob: URL (survives scroll & route switches)
const memoryBlobCache = new Map();
const inflightFetches = new Map();

export function toLocalFallbackUrl(src) {
  if (!src) return '/images/meal_planner_images/dosa.jpg';
  if (src.startsWith(HF_MEAL_IMAGE_BASE)) {
    const filename = src.slice(HF_MEAL_IMAGE_BASE.length + 1);
    return `/images/meal_planner_images/${filename}`;
  }
  return src;
}

export function getCachedMealImageSync(src) {
  if (!src) return toLocalFallbackUrl(src);
  return memoryBlobCache.get(src) || null;
}

async function fetchAndCacheImage(src) {
  if (!src) return toLocalFallbackUrl(src);
  if (memoryBlobCache.has(src)) return memoryBlobCache.get(src);
  if (inflightFetches.has(src)) return inflightFetches.get(src);

  const task = (async () => {
    try {
      let response = null;

      if (typeof caches !== 'undefined') {
        try {
          const cache = await caches.open(CACHE_NAME);
          response = await cache.match(src);
          if (!response) {
            const netRes = await fetch(src, { mode: 'cors', credentials: 'omit' });
            if (netRes.ok) {
              await cache.put(src, netRes.clone());
              response = netRes;
            }
          }
        } catch {
          response = null;
        }
      }

      if (!response) {
        const netRes = await fetch(src, { mode: 'cors', credentials: 'omit' });
        if (netRes.ok) response = netRes;
      }

      if (response) {
        const blob = await response.blob();
        if (blob && blob.size > 0) {
          const blobUrl = URL.createObjectURL(blob);
          memoryBlobCache.set(src, blobUrl);
          return blobUrl;
        }
      }
    } catch {
      // Fall back to local static asset below
    }

    const fallback = toLocalFallbackUrl(src);
    memoryBlobCache.set(src, fallback);
    return fallback;
  })();

  inflightFetches.set(src, task);
  try {
    return await task;
  } finally {
    inflightFetches.delete(src);
  }
}

export function preloadMealImages(urls = []) {
  for (const url of urls) {
    if (url && !memoryBlobCache.has(url)) {
      fetchAndCacheImage(url);
    }
  }
}

export { fetchAndCacheImage };
