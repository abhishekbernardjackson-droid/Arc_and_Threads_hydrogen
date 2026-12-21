import {useEffect, useMemo, useRef, useState} from 'react';
import {Image} from '@shopify/hydrogen';
import {ChevronLeft, ChevronRight, Play} from 'lucide-react';

/**
 * Mobile-first swipeable product media gallery with pagination dots on mobile,
 * thumbnails on desktop, video slide support, and variant-image prioritization.
 */
export default function ProductGallery({
  media = [],
  images = [],
  selectedVariantImage = null,
  productTitle = '',
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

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
      pushImage(selectedVariantImage, selectedVariantImage.altText || productTitle);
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

    // Fallback to product.images if media was empty
    if (rawSlides.length === 0 || (rawSlides.length === 1 && selectedVariantImage)) {
      for (const img of images || []) {
        pushImage(img, img.altText || productTitle);
      }
    }

    return rawSlides;
  }, [media, images, selectedVariantImage, productTitle]);

  // Jump back to slide 0 whenever the selected variant image changes
  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      trackRef.current.scrollTo({
        left: 0,
        behavior: reduced ? 'auto' : 'smooth',
      });
    }
  }, [selectedVariantImage?.id, selectedVariantImage?.url]);

  const scrollToSlide = (idx) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    setActiveIndex(clamped);
    if (!trackRef.current) return;
    const width = trackRef.current.clientWidth;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    trackRef.current.scrollTo({
      left: clamped * width,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const handleScroll = () => {
    if (!trackRef.current) return;
    const width = trackRef.current.clientWidth;
    if (!width) return;
    const nextIdx = Math.round(trackRef.current.scrollLeft / width);
    if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < slides.length) {
      setActiveIndex(nextIdx);
    }
  };

  if (slides.length === 0) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-[24px] border border-[#9C7A3F]/30 bg-[#181511] text-sm uppercase tracking-widest text-[#D4B478]">
        Arch &amp; Thread
      </div>
    );
  }

  return (
    <div className="lg:sticky lg:top-24">
      <div className="relative overflow-hidden rounded-[24px] border border-[#9C7A3F]/30 bg-[#181511] sm:rounded-[28px]">
        {/* Swipeable Scroll-Snap Track */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${productTitle} gallery`}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="w-full flex-shrink-0 snap-center"
              aria-hidden={activeIndex !== idx}
            >
              {slide.kind === 'image' ? (
                <Image
                  data={slide.image}
                  alt={slide.alt || `${productTitle} view ${idx + 1}`}
                  aspectRatio="4/5"
                  sizes="(min-width: 1024px) 52vw, 100vw"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : slide.kind === 'video' ? (
                <video
                  controls
                  playsInline
                  muted
                  loop
                  preload={idx === 0 ? 'metadata' : 'none'}
                  poster={slide.previewImage?.url}
                  aria-label={slide.alt}
                  className="aspect-[4/5] w-full bg-[#0E0D0B] object-cover"
                >
                  {slide.sources.map((src) => (
                    <source
                      key={src.url}
                      src={src.url}
                      type={src.mimeType || 'video/mp4'}
                    />
                  ))}
                </video>
              ) : (
                <iframe
                  src={slide.embeddedUrl}
                  title={slide.alt}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="aspect-[4/5] w-full border-0 bg-[#0E0D0B]"
                />
              )}
            </div>
          ))}
        </div>

        {/* Desktop prev/next arrow buttons when multiple slides exist */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                scrollToSlide(
                  activeIndex === 0 ? slides.length - 1 : activeIndex - 1,
                )
              }
              aria-label="Previous image"
              className="hidden h-11 w-11 items-center justify-center rounded-full border border-[#9C7A3F]/45 bg-[#14120F]/80 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:text-[#D4B478] lg:absolute lg:left-4 lg:top-1/2 lg:flex lg:-translate-y-1/2"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                scrollToSlide(
                  activeIndex === slides.length - 1 ? 0 : activeIndex + 1,
                )
              }
              aria-label="Next image"
              className="hidden h-11 w-11 items-center justify-center rounded-full border border-[#9C7A3F]/45 bg-[#14120F]/80 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:text-[#D4B478] lg:absolute lg:right-4 lg:top-1/2 lg:flex lg:-translate-y-1/2"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Slide counter pill on mobile */}
        {slides.length > 1 && (
          <div className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-[#9C7A3F]/35 bg-[#14120F]/85 px-3 py-1 text-xs font-medium text-[#EFE8DA] backdrop-blur-sm lg:hidden">
            {activeIndex + 1} / {slides.length}
          </div>
        )}
      </div>

      {/* Mobile pagination dots (>= 44px touch targets) */}
      {slides.length > 1 && (
        <div
          className="mt-2 flex items-center justify-center gap-0.5 lg:hidden"
          role="group"
          aria-label="Gallery slides"
        >
          {slides.map((slide, idx) => {
            const isActive = activeIndex === idx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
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

      {/* Desktop thumbnails */}
      {slides.length > 1 && (
        <div
          className="mt-4 hidden flex-wrap gap-3 lg:flex"
          role="group"
          aria-label="Gallery thumbnails"
        >
          {slides.map((slide, idx) => {
            const isActive = activeIndex === idx;
            const thumbImg =
              slide.kind === 'image' ? slide.image : slide.previewImage;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`View ${slide.kind === 'image' ? 'image' : 'video'} ${idx + 1}`}
                aria-pressed={isActive}
                className={`relative h-20 w-16 overflow-hidden rounded-[14px] border transition ${
                  isActive
                    ? 'border-[#D4B478] ring-1 ring-[#D4B478]'
                    : 'border-[#9C7A3F]/30 opacity-65 hover:opacity-100'
                }`}
              >
                {thumbImg ? (
                  <Image
                    data={thumbImg}
                    alt={slide.alt || `${productTitle} thumbnail ${idx + 1}`}
                    width={80}
                    height={100}
                    sizes="64px"
                    loading="lazy"
                    className="h-full w-full object-cover"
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
