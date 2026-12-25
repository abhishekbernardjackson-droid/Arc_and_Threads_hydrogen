import {useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {getProductImageObjectClass} from '~/lib/imagePosition';
import {getOptimizedImageUrl} from '~/lib/shopifyImage';

/**
 * Fast, zero-blank product card image slider:
 * - Loads ONLY the primary 520px WebP photo immediately (high priority) so all
 *   cards on the page paint fast without saturating bandwidth.
 * - Preloads sibling photos on card hover (or after idle) using the exact same
 *   optimized URL so clicking < / > switches instantaneously.
 * - Automatic error fallback to raw Shopify URL + subtle shimmer while loading.
 */
export default function CardImageSlider({
  product,
  loading = 'eager',
  className = 'aspect-[4/5] w-full bg-[#181511]',
}) {
  const images = useMemo(() => {
    const nodes = product?.images?.nodes ?? [];
    if (nodes.length > 0) return nodes;
    return product?.featuredImage ? [product.featuredImage] : [];
  }, [product?.images?.nodes, product?.featuredImage]);

  const [idx, setIdx] = useState(0);
  const [warmed, setWarmed] = useState(false);
  const [loadedMap, setLoadedMap] = useState({});
  const [fallbackMap, setFallbackMap] = useState({});

  const safeIdx = idx >= images.length ? 0 : idx;
  const hasMultiple = images.length > 1;
  const objectPosClass = getProductImageObjectClass(product);

  // Warm sibling photos gently after initial paint so they don't compete with primary card images
  useEffect(() => {
    if (!hasMultiple || warmed) return;
    const timer = setTimeout(() => setWarmed(true), 600);
    return () => clearTimeout(timer);
  }, [hasMultiple, warmed]);

  const prevImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWarmed(true);
    setIdx((i) => (i - 1 + images.length) % images.length);
  };

  const nextImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWarmed(true);
    setIdx((i) => (i + 1) % images.length);
  };

  const activeLoaded = Boolean(loadedMap[safeIdx]);

  return (
    <div
      data-motion-skip="true"
      onMouseEnter={() => {
        if (hasMultiple && !warmed) setWarmed(true);
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Subtle shimmer underneath while active image paints */}
      {images.length > 0 && !activeLoaded && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 animate-pulse bg-[#1B1B21]"
        />
      )}

      <Link
        to={`/products/${product.handle}`}
        prefetch="intent"
        className="relative block h-full w-full"
      >
        {images.length > 0 ? (
          images.map((img, i) => {
            const isActive = i === safeIdx;
            // Only mount non-active images once warmed or hovered
            if (!isActive && !warmed) return null;

            const src = fallbackMap[i]
              ? img.url
              : getOptimizedImageUrl(img.url, 520);

            return (
              <img
                key={img.id || img.url || i}
                src={src}
                alt={img.altText || product.title}
                width={520}
                height={650}
                loading={i === 0 ? loading : 'eager'}
                fetchPriority={i === 0 ? 'high' : 'low'}
                decoding="async"
                onLoad={() =>
                  setLoadedMap((prev) =>
                    prev[i] ? prev : {...prev, [i]: true},
                  )
                }
                onError={() => {
                  if (!fallbackMap[i] && img.url) {
                    setFallbackMap((prev) => ({...prev, [i]: true}));
                  } else {
                    setLoadedMap((prev) => ({...prev, [i]: true}));
                  }
                }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${objectPosClass} ${
                  isActive
                    ? 'z-[2] opacity-100'
                    : 'pointer-events-none z-[1] opacity-0'
                }`}
              />
            );
          })
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#9C7A3F]">
            Arch &amp; Thread
          </div>
        )}
      </Link>

      {product.availableForSale === false && (
        <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-[10px] border border-[#EFE8DA]/25 bg-[#14120F]/85 px-2.5 py-1 text-[10px] uppercase tracking-widest text-[#EFE8DA]/80">
          Sold Out
        </span>
      )}

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={prevImage}
            aria-label={`Previous photo of ${product.title}`}
            className="absolute left-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4B478]/40 bg-[#070709]/75 text-[#EFE8DA] opacity-0 backdrop-blur-sm transition-all duration-200 hover:border-[#D4B478] hover:bg-[#D4B478] hover:text-[#070709] focus:opacity-100 group-hover:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={nextImage}
            aria-label={`Next photo of ${product.title}`}
            className="absolute right-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4B478]/40 bg-[#070709]/75 text-[#EFE8DA] opacity-0 backdrop-blur-sm transition-all duration-200 hover:border-[#D4B478] hover:bg-[#D4B478] hover:text-[#070709] focus:opacity-100 group-hover:opacity-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#070709]/65 px-2 py-1 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
          >
            {images.map((img, i) => (
              <span
                key={img.id || img.url || i}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  i === safeIdx ? 'w-3.5 bg-[#D4B478]' : 'w-1.5 bg-[#EFE8DA]/45'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
