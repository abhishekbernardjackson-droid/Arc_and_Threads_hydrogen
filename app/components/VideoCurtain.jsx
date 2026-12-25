import {useEffect, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {
  MOBILE_HERO_VIDEO_URL,
  SHOE_HERO_DESKTOP_URL,
  SWEATSHIRT_HERO_DESKTOP_URL,
  WATCH_HERO_DESKTOP_URL,
  WATCH_HERO_MOBILE_URL,
} from '~/lib/editorial';

const HERO_SLIDE_INTERVAL_MS = 10000;
const TRANSITION_MS = 900;
const SLIDE_COUNT = 3;

export default function VideoCurtain({
  reducedMotion = false,
  noTopPadding = false,
}) {
  // 0 = Sweatshirts (main), 1 = Watches, 2 = Shoes, 3 = seamless right-to-left loop clone of 0
  const [trackIndex, setTrackIndex] = useState(0);
  const [animateTransition, setAnimateTransition] = useState(true);
  const [timerEpoch, setTimerEpoch] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setAnimateTransition(true);
      setTrackIndex((prev) => (prev >= SLIDE_COUNT ? SLIDE_COUNT : prev + 1));
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, timerEpoch]);

  // After sliding into the cloned slide 0 (index SLIDE_COUNT), snap invisibly back to index 0
  useEffect(() => {
    if (trackIndex !== SLIDE_COUNT) return;
    const resetTimer = window.setTimeout(() => {
      setAnimateTransition(false);
      setTrackIndex(0);
    }, TRANSITION_MS + 40);
    return () => window.clearTimeout(resetTimer);
  }, [trackIndex]);

  const activeDot = trackIndex % SLIDE_COUNT;

  const jumpToSlide = (targetIdx) => {
    setAnimateTransition(true);
    setTrackIndex(((targetIdx % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT);
    setTimerEpoch((n) => n + 1);
  };

  const goPrev = () => {
    jumpToSlide(activeDot - 1);
  };

  const goNext = () => {
    setAnimateTransition(true);
    setTrackIndex((prev) => (prev >= SLIDE_COUNT ? 1 : prev + 1));
    setTimerEpoch((n) => n + 1);
  };

  const renderSweatshirtSlide = (keyPrefix) => (
    <div key={keyPrefix} className="w-full flex-shrink-0 bg-[#070709]">
      {/* Mobile & Tablet (< lg): single portrait sweatshirt video */}
      <div className="h-[82vh] w-full overflow-hidden bg-[#070709] lg:hidden">
        <video
          src={MOBILE_HERO_VIDEO_URL}
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Desktop (lg+): full-width landscape sweatshirt commercial */}
      <div className="hidden h-[90vh] w-full overflow-hidden bg-[#070709] lg:block">
        <video
          src={SWEATSHIRT_HERO_DESKTOP_URL}
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover object-center"
        />
      </div>
    </div>
  );

  const renderWatchSlide = () => (
    <div key="watch-slide" className="w-full flex-shrink-0 bg-[#070709]">
      {/* Mobile & Tablet (< lg): portrait watch video */}
      <div className="h-[82vh] w-full overflow-hidden bg-[#070709] lg:hidden">
        <video
          src={WATCH_HERO_MOBILE_URL}
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Desktop (lg+): landscape watch commercial */}
      <div className="hidden h-[90vh] w-full overflow-hidden bg-[#070709] lg:block">
        <video
          src={WATCH_HERO_DESKTOP_URL}
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover object-center"
        />
      </div>
    </div>
  );

  const renderShoeSlide = () => (
    <div key="shoe-slide" className="w-full flex-shrink-0 bg-[#070709]">
      {/* Mobile & Tablet (< lg) */}
      <div className="h-[82vh] w-full overflow-hidden bg-[#070709] lg:hidden">
        <video
          src={SHOE_HERO_DESKTOP_URL}
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Desktop (lg+): landscape shoe commercial */}
      <div className="hidden h-[90vh] w-full overflow-hidden bg-[#070709] lg:block">
        <video
          src={SHOE_HERO_DESKTOP_URL}
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover object-center"
        />
      </div>
    </div>
  );

  return (
    <section
      aria-label="Hero showcase"
      className={`relative bg-[#070709] ${noTopPadding ? '' : 'pt-[50px] sm:pt-[54px]'}`}
    >
      {/* Seamless Right-to-Left Auto-Scrolling Track (every 5s) */}
      <div className="relative w-full overflow-hidden bg-[#070709]">
        <div
          style={{
            transform: `translate3d(-${trackIndex * 100}%, 0, 0)`,
            transition:
              animateTransition && !reducedMotion
                ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                : 'none',
          }}
          className="flex w-full will-change-transform"
        >
          {renderSweatshirtSlide('sweatshirt-main')}
          {renderWatchSlide()}
          {renderShoeSlide()}
          {renderSweatshirtSlide('sweatshirt-loop')}
        </div>

        {/* Left & Right navigation arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous hero video"
          className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4B478]/45 bg-[#070709]/65 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:bg-[#D4B478] hover:text-[#070709] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] sm:left-5 sm:h-11 sm:w-11"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next hero video"
          className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4B478]/45 bg-[#070709]/65 text-[#EFE8DA] backdrop-blur-sm transition hover:border-[#D4B478] hover:bg-[#D4B478] hover:text-[#070709] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] sm:right-5 sm:h-11 sm:w-11"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Minimal gold slide indicators */}
        <div
          role="group"
          aria-label="Hero slides"
          className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#070709]/55 px-3 py-1.5 backdrop-blur-sm"
        >
          {[
            {idx: 0, label: 'Sweatshirts hero video'},
            {idx: 1, label: 'Watches hero video'},
            {idx: 2, label: 'Shoes hero video'},
          ].map((dot) => (
            <button
              key={dot.idx}
              type="button"
              onClick={() => jumpToSlide(dot.idx)}
              aria-label={dot.label}
              aria-current={activeDot === dot.idx ? 'true' : undefined}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeDot === dot.idx
                  ? 'w-7 bg-[#D4B478]'
                  : 'w-2 bg-[#EFE8DA]/45 hover:bg-[#EFE8DA]/80'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Logo-colored gold divider line */}
      <div aria-hidden="true" className="h-[1.5px] w-full bg-[#D4B478]" />
    </section>
  );
}
