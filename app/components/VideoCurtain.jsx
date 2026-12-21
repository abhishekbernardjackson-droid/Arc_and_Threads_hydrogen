import {useState} from 'react';
import {Link} from 'react-router';
import {HERO_VIDEOS, MOBILE_HERO_VIDEO_URL} from '~/lib/editorial';

export default function VideoCurtain({
  reducedMotion = false,
  noTopPadding = false,
  collectionLabels = ['Shoes', 'Sweatshirts', 'Watches'],
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <section
      className={`bg-[#070709] ${noTopPadding ? '' : 'pt-[50px] sm:pt-[54px]'}`}
    >
      {/* Mobile (< md): 70vh single portrait video */}
      <div className="h-[70vh] w-full overflow-hidden bg-[#0E0E12] md:hidden">
        <video
          src={MOBILE_HERO_VIDEO_URL}
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          preload="auto"
          disablePictureInPicture
          className="h-full w-full object-cover"
        />
      </div>

      {/* Desktop (md+): Split Full-Height Runway Panels */}
      <div className="hidden h-[82vh] w-full gap-px bg-[#070709] md:flex">
        {HERO_VIDEOS.map((vid, idx) => {
          const isHovered = hoveredIdx === idx;
          const anyHovered = hoveredIdx !== null;
          const flexGrow = reducedMotion
            ? 1
            : isHovered
              ? 1.6
              : anyHovered
                ? 0.8
                : 1;

          return (
            <div
              key={vid.id}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                flexGrow,
                transition: reducedMotion
                  ? 'none'
                  : 'flex-grow 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative h-full w-0 flex-1 overflow-hidden bg-[#0E0E12]"
            >
              <video
                src={vid.video_url}
                autoPlay={!reducedMotion}
                muted
                loop={!reducedMotion}
                playsInline
                preload="auto"
                disablePictureInPicture
                className="h-full w-full object-cover"
              />
            </div>
          );
        })}
      </div>

      {/* Minimalist Quiet Anchor Bar */}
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
