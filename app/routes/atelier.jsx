import {ATELIER_HERO_IMAGE, CRAFT_STEPS} from '~/lib/editorial';
import MagneticButton from '~/components/MagneticButton';

export const meta = () => {
  return [{title: 'ARCH & THREAD | Atelier Story'}];
};

export default function AtelierPage() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
        The House Story
      </p>
      <h1 className="at-serif mt-3 text-5xl font-light text-[#D4B478] sm:text-7xl">
        Atelier Arch &amp; Thread
      </h1>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#EFE8DA]/80">
        Founded on the dialogue between architectural geometry and hand-guided
        tailoring, Arch &amp; Thread creates enduring wardrobe anchors—footwear,
        heavyweight fleece, and precision timepieces—defined by restraint.
      </p>

      <div className="my-14 overflow-hidden rounded-[28px] border border-[#9C7A3F]/30">
        <img
          src={ATELIER_HERO_IMAGE}
          alt="Arch & Thread Atelier Craft"
          className="at-img-luxury max-h-[500px] w-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {CRAFT_STEPS.map((s) => (
          <div
            key={s.step}
            className="rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] p-8"
          >
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#9C7A3F]">
              {s.step} · {s.subtitle}
            </span>
            <h2 className="at-serif mt-2 text-3xl text-[#D4B478]">{s.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#EFE8DA]/75">
              {s.copy}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-14 text-center">
        <MagneticButton to="/collections/all">
          Explore the Archive
        </MagneticButton>
      </div>
    </section>
  );
}
