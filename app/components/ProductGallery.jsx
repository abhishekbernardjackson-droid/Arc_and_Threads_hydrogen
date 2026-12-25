import {useEffect, useMemo, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, Play} from 'lucide-react';
import {getProductImageObjectClass} from '~/lib/imagePosition';
import {getOptimizedImageUrl} from '~/lib/shopifyImage';

/**
 * Fast, zero-blank product gallery with stacked WebP crossfade, touch swipe,
 * keyboard/arrow navigation, desktop thumbnails, video support, and automatic
 * fallback to raw Shopify URLs on error.
 */
export default function ProductGallery({
  media = [],
  images = [],
  selectedVariantImage = null,
  productTitle = '',
  productType = '',
  productHandle = '',
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedMap, setLoadedMap] = useState({});
  const [fallbackMap, setFallbackMap] = useState({});
  const touchStartX = useRef(null);

  const objectPosClass = getProductImageObjectClass({
    title: productTitle,
    handle: productHandle,
    productType,
  });

  // Build deduplicated media slides with the selected variant's image always first
  const slides = useMemo(() => {
    const rawSlides = [];
    const seenUrls = new Set();

    const pushImage = (img, altOverride) => {
      if (!img?.url || seenUrls.has(img.url)) return;
      seenUrls.add(img.url);
      rawSlides.push({
        kind: 'image',
        id: img.id || img.url,
        image: img,
        alt: altOverride || img.altText || productTitle,
      });
    };

    if (selectedVariantImage?.url) {
      pushImage(
        selectedVariantImage,
        selectedVariantImage.altText || productTitle,
      );
    }

    for (const item of media || []) {
      if (!item) continue;
      if (item.__typename === 'MediaImage' && item.image?.url) {
        pushImage(item.image, item.alt || item.image.altText || productTitle);
      } else if (item.__typename === 'Video' && item.sources?.length) {
        const videoKey = item.id || item.sources[0]?.url;
        if (!seenUrls.has(videoKey)) {
          seenUrls.add(videoKey);
          rawSlides.push({
            kind: 'video',
            id: videoKey,
            sources: item.sources,
            previewImage: item.previewImage,
            alt: item.alt || `${productTitle} video`,
          });
        }
      } else if (item.__typename === 'ExternalVideo' && item.embeddedUrl) {
        const extKey = item.id || item.embeddedUrl;
        if (!seenUrls.has(extKey)) {
          seenUrls.add(extKey);
          rawSlides.push({
            kind: 'external_video',
            id: extKey,
            embeddedUrl: item.embeddedUrl,
            previewImage: item.previewImage,
            alt: item.alt || `${productTitle} video`,
          });
        }
      }
    }

    if (
      rawSlides.length === 0 ||
      (rawSlides.length === 1 && selectedVariantImage)
    ) {
      for (const img of images || []) {
        pushImage(img, img.altText || productTitle);
      }
    }

    return rawSlides;
  }, [media, images, selectedVariantImage, productTitle]);

  // Reset to slide 0 when switching product or variant image
  useEffect(() => {
    setActiveIndex(0);
  }, [productHandle, selectedVariantImage?.id, selectedVariantImage?.url]);

  const safeIndex = activeIndex >= slides.length ? 0 : activeIndex;

  const goToSlide = (idx) => {
    if (!slides.length) return;
    const wrapped = ((idx % slides.length) + slides.length) % slides.length;
    setActiveIndex(wrapped);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current == null || slides.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      goToSlide(delta < 0 ? safeIndex + 1 : safeIndex - 1);
    }
  };

  if (slides.length === 0) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-[24px] border border-[#9C7A3F]/30 bg-[#181511] text-sm uppercase tracking-widest text-[#D4B478]">
        Arch &amp; Thread
      </div>
    );
  }

  const activeSlide = slides[safeIndex];
  const isActiveImageLoaded =
    activeSlide?.kind !== 'image' || Boolean(loadedMap[activeSlide.id]);

  return (
    <div data-motion-skip="true" className="lg:sticky lg:top-20">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${productTitle} gallery`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative mx-auto aspect-[4/5] w-full overflow-hidden rounded-[22px] border border-[#9C7A3F]/30 bg-[#14120F] sm:rounded-[24px] lg:h-[calc(100vh-205px)] lg:max-h-[600px] lg:w-auto"
      >
        {/* Subtle shimmer behind active image while decoding */}
        {!isActiveImageLoaded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 animate-pulse bg-[#1B1B21]"
          />
        )}

        {/* Stacked crossfade slides — all decoded eagerly in DOM */}
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;

          if (slide.kind === 'image') {
            const src = fallbackMap[slide.id]
              ? slide.image.url
              : getOptimizedImageUrl(slide.image.url, 900);

            return (
              <img
                key={slide.id}
                src={src}
                alt={slide.alt || `${productTitle} view ${idx + 1}`}
                width={900}
                height={1125}
                loading="eager"
                fetchPriority={idx === 0 ? 'high' : 'low'}
                decoding="async"
                onLoad={() =>
                  setLoadedMap((prev) =>
                    prev[slide.id] ? prev : {...prev, [slide.id]: true},
                  )
                }
                onError={() => {
                  if (!fallbackMap[slide.id] && slide.image?.url) {
                    setFallbackMap((prev) => ({...prev, [slide.id]: true}));
                  } else {
                    setLoadedMap((prev) => ({...prev, [slide.id]: true}));
                  }
                }}
                aria-hidden={!isActive}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-out ${objectPosClass} ${
                  isActive
                    ? 'z-[2] opacity-100'
                    : 'pointer-events-none z-[1] opacity-0'
                }`}
              />
            );
          }

          if (slide.kind === 'video') {
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
                  isActive
                    ? 'z-[2] opacity-100'
                    : 'pointer-events-none z-[1] opacity-0'
                }`}
              >
                <video
                  controls
                  playsInline
                  muted
                  loop
                  preload={idx === 0 ? 'metadata' : 'none'}
                  poster={slide.previewImage?.url}
                  aria-label={slide.alt}
                  className="h-full w-full bg-[#0E0D0B] object-cover"
                >
                  {slide.sources.map((src) => (
                    <source
                      key={src.url}
                      src={src.url}
                      type={src.mimeType || 'video/mp4'}
                    />
                  ))}
                </video>
              </div>
            );
          }

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
                isActive
                  ? 'z-[2] opacity-100'
                  : 'pointer-events-none z-[1] opacity-0'
              }`}
            >
              <iframe
                src={slide.embeddedUrl}
                title={slide.alt}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                className="h-full w-full border-0 bg-[#0E0D0B]"
              />
            </div>
          );
        })}

        {/* Prev / Next arrow buttons */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToSlide(safeIndex - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#9C7A3F]/45 bg-[#14120F]/80 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:text-[#D4B478] lg:left-4 lg:h-11 lg:w-11"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goToSlide(safeIndex + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#9C7A3F]/45 bg-[#14120F]/80 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:text-[#D4B478] lg:right-4 lg:h-11 lg:w-11"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Slide counter pill on mobile */}
        {slides.length > 1 && (
          <div className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full border border-[#9C7A3F]/35 bg-[#14120F]/85 px-3 py-1 text-xs font-medium text-[#EFE8DA] backdrop-blur-sm lg:hidden">
            {safeIndex + 1} / {slides.length}
          </div>
        )}
      </div>

      {/* Mobile pagination dots */}
      {slides.length > 1 && (
        <div
          className="mt-2 flex items-center justify-center gap-0.5 lg:hidden"
          role="group"
          aria-label="Gallery slides"
        >
          {slides.map((slide, idx) => {
            const isActive = safeIndex === idx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`View slide ${idx + 1} of ${slides.length}`}
                aria-pressed={isActive}
                className="flex h-11 w-11 items-center justify-center"
              >
                <span
                  className={`block rounded-full transition-all ${
                    isActive
                      ? 'h-2 w-6 bg-[#D4B478]'
                      : 'h-2 w-2 bg-[#EFE8DA]/35'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Desktop thumbnails (fast 160px WebP) */}
      {slides.length > 1 && (
        <div
          className="mt-3 hidden flex-wrap justify-center gap-2.5 lg:flex"
          role="group"
          aria-label="Gallery thumbnails"
        >
          {slides.map((slide, idx) => {
            const isActive = safeIndex === idx;
            const thumbImg =
              slide.kind === 'image' ? slide.image : slide.previewImage;
            const thumbSrc = thumbImg?.url
              ? getOptimizedImageUrl(thumbImg.url, 160)
              : '';

            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`View ${slide.kind === 'image' ? 'image' : 'video'} ${idx + 1}`}
                aria-pressed={isActive}
                className={`relative h-[72px] w-[58px] overflow-hidden rounded-[12px] border bg-[#14120F] transition ${
                  isActive
                    ? 'border-[#D4B478] ring-1 ring-[#D4B478]'
                    : 'border-[#9C7A3F]/30 opacity-65 hover:opacity-100'
                }`}
              >
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={slide.alt || `${productTitle} thumbnail ${idx + 1}`}
                    width={160}
                    height={200}
                    loading="eager"
                    decoding="async"
                    className={`h-full w-full object-cover ${objectPosClass}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#181511] text-[10px] text-[#D4B478]">
                    Video
                  </div>
                )}
                {slide.kind !== 'image' && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-black/40"
                  >
                    <Play className="h-4 w-4 fill-[#D4B478] text-[#D4B478]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
