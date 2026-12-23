import {useCallback, useEffect, useRef, useState} from 'react';
import {Image} from '@shopify/hydrogen';
import {Link} from 'react-router';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import VideoCurtain from '~/components/VideoCurtain';

const AUTO_ADVANCE_MS = 6500;
const SWIPE_THRESHOLD_PX = 45;

/**
 * Renders Shopify Admin `hero_slide` metaobjects in Arch & Thread's dark-and-gold hero style.
 * - 0 active slides -> automatic fallback to the hardcoded VideoCurtain.
 * - 1 active slide  -> static hero (no carousel chrome).
 * - 2+ active slides -> accessible carousel (swipe on mobile, dots, pause on hover/focus, keyboard arrows).
 *
 * @param {{
 *   slides?: Array<any>;
 *   reducedMotion?: boolean;
 *   noTopPadding?: boolean;
 *   collectionLabels?: string[];
 * }}
 */
export default function HeroSlides({
  slides = [],
  reducedMotion = false,
  noTopPadding = false,
  collectionLabels = ['Shoes', 'Sweatshirts', 'Watches'],
}) {
  if (!slides || slides.length === 0) {
    return (
      <VideoCurtain
        reducedMotion={reducedMotion}
        noTopPadding={noTopPadding}
        collectionLabels={collectionLabels}
      />
    );
  }

  const isCarousel = slides.length > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [announcedManually, setAnnouncedManually] = useState(false);
  const touchStartRef = useRef({x: 0, y: 0, active: false});
  const containerRef = useRef(null);

  const slideCount = slides.length;
  const safeIndex = activeIndex < slideCount ? activeIndex : 0;

  const goTo = useCallback(
    (nextIndex, manual = true) => {
      const wrapped = ((nextIndex % slideCount) + slideCount) % slideCount;
      setActiveIndex(wrapped);
      if (manual) setAnnouncedManually(true);
    },
    [slideCount],
  );

  const goNext = useCallback(
    (manual = true) => goTo(safeIndex + 1, manual),
    [goTo, safeIndex],
  );

  const goPrev = useCallback(
    (manual = true) => goTo(safeIndex - 1, manual),
    [goTo, safeIndex],
  );

  // Auto-advance when multiple slides, not paused, and motion is allowed
  useEffect(() => {
    if (!isCarousel || reducedMotion || isPaused) return;
    const timer = window.setInterval(() => {
      setAnnouncedManually(false);
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isCarousel, reducedMotion, isPaused, slideCount]);

  const handleKeyDown = (event) => {
    if (!isCarousel) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev(true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext(true);
    }
  };

  const handleTouchStart = (event) => {
    if (!isCarousel || event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = {x: touch.clientX, y: touch.clientY, active: true};
    setIsPaused(true);
  };

  const handleTouchEnd = (event) => {
    if (!isCarousel || !touchStartRef.current.active) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current.active = false;
    setIsPaused(false);

    // Only trigger slide change on clearly horizontal swipes
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext(true);
      else goPrev(true);
    }
  };

  const handleBlurCapture = (event) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(event.relatedTarget)
    ) {
      setIsPaused(false);
    }
  };

  return (
    <section
      ref={containerRef}
      role={isCarousel ? 'region' : undefined}
      aria-roledescription={isCarousel ? 'carousel' : undefined}
      aria-label="Featured hero"
      onKeyDown={handleKeyDown}
      onMouseEnter={isCarousel ? () => setIsPaused(true) : undefined}
      onMouseLeave={isCarousel ? () => setIsPaused(false) : undefined}
      onFocusCapture={isCarousel ? () => setIsPaused(true) : undefined}
      onBlurCapture={isCarousel ? handleBlurCapture : undefined}
      className={`bg-[#070709] ${noTopPadding ? '' : 'pt-[50px] sm:pt-[54px]'}`}
    >
      <div
        className="relative h-[70vh] w-full overflow-hidden bg-[#0E0E12] md:h-[82vh]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Screen-reader live region for manual slide changes */}
        {isCarousel && (
          <p className="sr-only" aria-live={announcedManually ? 'polite' : 'off'}>
            Slide {safeIndex + 1} of {slideCount}
            {slides[safeIndex]?.heading ? `: ${slides[safeIndex].heading}` : ''}
          </p>
        )}

        {/* Slides */}
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          return (
            <div
              key={slide.id}
              role={isCarousel ? 'group' : undefined}
              aria-roledescription={isCarousel ? 'slide' : undefined}
              aria-label={
                isCarousel ? `${idx + 1} of ${slideCount}` : undefined
              }
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full ${
                reducedMotion
                  ? ''
                  : 'transition-opacity duration-700 ease-out'
              } ${
                isActive
                  ? 'z-10 opacity-100'
                  : 'pointer-events-none z-0 opacity-0'
              }`}
            >
              <HeroSlideItem
                slide={slide}
                isFirst={idx === 0}
                isActive={isActive}
                reducedMotion={reducedMotion}
              />
            </div>
          );
        })}

        {/* Carousel controls (shown only when 2+ slides) */}
        {isCarousel && (
          <>
            <button
              type="button"
              onClick={() => goPrev(true)}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#9C7A3F]/50 bg-[#14120F]/70 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:text-[#D4B478] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => goNext(true)}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#9C7A3F]/50 bg-[#14120F]/70 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:text-[#D4B478] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Dot indicators (44px touch targets) */}
            <div
              role="group"
              aria-label="Slide controls"
              className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 sm:bottom-5"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(idx, true)}
                    aria-label={`Go to slide ${idx + 1} of ${slideCount}`}
                    aria-current={isActive ? 'true' : undefined}
                    className="flex h-11 w-11 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-7 bg-[#D4B478]'
                          : 'w-2 bg-[#EFE8DA]/45 hover:bg-[#EFE8DA]/80'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Minimalist Quiet Anchor Bar (matches existing VideoCurtain) */}
      <div className="mx-auto flex max-w-7xl items-center justify-between border-b border-[#F2EFE9]/10 px-4 py-4 text-[10px] uppercase tracking-[0.2em] text-[#F2EFE9]/60 sm:px-6 sm:py-5 sm:text-[11px] sm:tracking-[0.26em]">
        <span>{collectionLabels.join(' · ')}</span>
        <Link
          to="/collections/all"
          prefetch="intent"
          className="text-[#F2EFE9] underline underline-offset-8 transition hover:text-[#D4B478]"
        >
          Shop Collection
        </Link>
      </div>
    </section>
  );
}

/**
 * Renders a single image or video hero slide with responsive mobile_image support,
 * prefers-reduced-motion video poster fallback, and dark-and-gold typography overlay.
 */
export function HeroSlideItem({
  slide,
  isFirst = false,
  isActive = true,
  reducedMotion = false,
}) {
  const videoRef = useRef(null);
  const altText = slide.heading || slide.media?.alt || 'Arch & Thread';
  const hasMobileImage = Boolean(slide.mobileImage?.url);
  const loadingMode = isFirst ? 'eager' : 'lazy';
  const fetchPriority = isFirst ? 'high' : undefined;

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || reducedMotion) return;
    if (isActive) {
      videoEl.play?.().catch(() => {});
    } else {
      videoEl.pause?.();
    }
  }, [isActive, reducedMotion]);

  const isExternalLink =
    typeof slide.buttonLink === 'string' &&
    slide.buttonLink.startsWith('https://');

  const hasTextOverlay = Boolean(
    slide.heading ||
      slide.subheading ||
      (slide.buttonLabel && slide.buttonLink),
  );

  const HeadingTag = isActive ? 'h1' : 'h2';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0E0E12]">
      {/* Optional dedicated mobile image (< md) */}
      {hasMobileImage && (
        <Image
          data={slide.mobileImage}
          alt={altText}
          sizes="100vw"
          loading={loadingMode}
          fetchPriority={fetchPriority}
          className="h-full w-full object-cover md:hidden"
        />
      )}

      {/* Primary desktop (or all-screen when no mobile_image) media */}
      {slide.media.type === 'image' ? (
        <Image
          data={slide.media.image}
          alt={altText}
          sizes="100vw"
          loading={loadingMode}
          fetchPriority={fetchPriority}
          className={`h-full w-full object-cover ${
            hasMobileImage ? 'hidden md:block' : 'block'
          }`}
        />
      ) : reducedMotion &&
        (slide.media.previewImage?.url || slide.mobileImage?.url) ? (
        /* Respect prefers-reduced-motion: render static poster instead of autoplaying video */
        <img
          src={slide.media.previewImage?.url || slide.mobileImage?.url}
          alt={altText}
          loading={loadingMode}
          className={`h-full w-full object-cover ${
            hasMobileImage ? 'hidden md:block' : 'block'
          }`}
        />
      ) : (
        <video
          ref={videoRef}
          src={slide.media.url}
          poster={slide.media.posterUrl || undefined}
          autoPlay={!reducedMotion && isActive}
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          aria-label={altText}
          className={`h-full w-full object-cover ${
            hasMobileImage ? 'hidden md:block' : 'block'
          }`}
        >
          <source src={slide.media.url} type={slide.media.mimeType} />
        </video>
      )}

      {/* Subtle dark gradient + luxury editorial overlay */}
      {hasTextOverlay && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14120F]/90 via-[#14120F]/35 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-20">
            <div className="max-w-2xl">
              {slide.heading && (
                <HeadingTag className="at-serif text-4xl font-light leading-[1.08] tracking-wide text-[#EFE8DA] sm:text-6xl">
                  {slide.heading}
                </HeadingTag>
              )}
              {slide.subheading && (
                <p className="at-sans mt-3 max-w-xl text-sm leading-relaxed text-[#EFE8DA]/85 sm:text-base">
                  {slide.subheading}
                </p>
              )}
              {slide.buttonLabel && slide.buttonLink && (
                <div className="mt-6">
                  {isExternalLink ? (
                    <a
                      href={slide.buttonLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-[16px] bg-[#D4B478] px-7 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#14120F] transition hover:bg-[#e3c68e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14120F]"
                    >
                      {slide.buttonLabel}
                    </a>
                  ) : (
                    <Link
                      to={slide.buttonLink}
                      prefetch="intent"
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-[16px] bg-[#D4B478] px-7 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#14120F] transition hover:bg-[#e3c68e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14120F]"
                    >
                      {slide.buttonLabel}
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
