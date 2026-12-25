import {Star} from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 'rev-1',
    name: 'Rohan Deshmukh',
    city: 'Pune',
    product: 'Beige Sweatshirt',
    rating: 4.5,
    quote:
      'Honestly surprised by the fabric weight. Proper thick fleece, not the thin stuff you usually get online. Wore it through two Pune winter evenings and it holds its shape nicely.',
  },
  {
    id: 'rev-2',
    name: 'Ananya Nair',
    city: 'Bengaluru',
    product: 'Rose Orbit Watch',
    rating: 4.5,
    quote:
      'The rose gold tone is subtle, not flashy at all. Goes with both kurtis and office formals. Had to get one link adjusted at a local shop, after that the fit is spot on.',
  },
  {
    id: 'rev-3',
    name: 'Kabir Malhotra',
    city: 'Delhi NCR',
    product: 'Leather Derby Shoes, Dark Brown',
    rating: 4.0,
    quote:
      'Wore these for a full 10-hour wedding reception straight out of the box. Leather feels sturdy and the dark brown shade looks rich in person. Took a day to break in around the heel.',
  },
  {
    id: 'rev-4',
    name: 'Sneha Iyer',
    city: 'Chennai',
    product: 'Midnight Blush Watch',
    rating: 4.5,
    quote:
      'Black dial with rose gold chain is such a clean combo. Packaging was neat and delivery came in 3 days. Friends at work actually asked which brand it is.',
  },
  {
    id: 'rev-5',
    name: 'Vikramjit Gill',
    city: 'Chandigarh',
    product: 'Emerald Dial Watch',
    rating: 4.0,
    quote:
      'The green dial catches light really well outdoors. Silver strap has decent weight to it. Box could be a little more compact, otherwise totally worth the price.',
  },
  {
    id: 'rev-6',
    name: 'Meenakshi Rao',
    city: 'Hyderabad',
    product: 'Burgundy Sweatshirt',
    rating: 3.5,
    quote:
      'Colour is deep and classy, exact same as the photos. Slightly on the heavier side for Hyderabad afternoons, so I mostly wear it for late drives and travel. Stitching is clean.',
  },
  {
    id: 'rev-7',
    name: 'Aditya Kulkarni',
    city: 'Mumbai',
    product: 'Stealth Octa Watch',
    rating: 4.5,
    quote:
      'Octagon dial stands out without looking loud. Pairs really well with a black shirt for dinners. Clasp locks properly and keeps accurate time so far.',
  },
  {
    id: 'rev-8',
    name: 'Pooja Banerjee',
    city: 'Kolkata',
    product: 'Purple Sweatshirt',
    rating: 3.5,
    quote:
      'Loved the relaxed silhouette and soft inner lining. Delivery took one extra day than expected, but once it arrived the quality made up for it. True to size for a slightly roomy fit.',
  },
];

function RatingStars({rating}) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Rated ${rating} out of 5`}
    >
      {[0, 1, 2, 3, 4].map((idx) => {
        if (idx < fullStars) {
          return (
            <Star
              key={idx}
              className="h-3.5 w-3.5 fill-[#D4B478] text-[#D4B478]"
              aria-hidden="true"
            />
          );
        }
        if (idx === fullStars && hasHalf) {
          return (
            <span key={idx} className="relative inline-block h-3.5 w-3.5" aria-hidden="true">
              <Star className="h-3.5 w-3.5 text-[#9C7A3F]/45" />
              <span className="absolute inset-0 w-1/2 overflow-hidden">
                <Star className="h-3.5 w-3.5 fill-[#D4B478] text-[#D4B478]" />
              </span>
            </span>
          );
        }
        return (
          <Star
            key={idx}
            className="h-3.5 w-3.5 text-[#9C7A3F]/35"
            aria-hidden="true"
          />
        );
      })}
      <span
        className="ml-1.5 text-xs font-medium tabular-nums text-[#D4B478]"
        style={{fontFamily: "'Poppins', sans-serif"}}
      >
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

export default function CustomerTestimonials() {
  const marqueeItems = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section
      aria-label="Customer feedback"
      className="overflow-hidden border-t border-[#9C7A3F]/20 bg-[#181511] py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#9C7A3F]/25 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
              04 / Customer Notes
            </p>
            <h2 className="at-serif mt-2 text-4xl font-light text-[#D4B478] sm:text-5xl">
              Worn Across India
            </h2>
          </div>
          <p className="text-xs text-[#EFE8DA]/60">
            Real feedback on fit, weight, and finish
          </p>
        </div>
      </div>

      {/* Tall infinite right-to-left auto-scrolling marquee */}
      <div
        data-motion-skip="true"
        className="relative mt-12 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#181511] to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#181511] to-transparent sm:w-24"
        />

        <div className="at-marquee-track gap-6 px-3">
          {marqueeItems.map((item, idx) => (
            <article
              key={`${item.id}-${idx}`}
              aria-hidden={idx >= TESTIMONIALS.length}
              className="flex min-h-[360px] w-[280px] flex-shrink-0 flex-col justify-between rounded-[24px] border border-[#9C7A3F]/25 bg-[#14120F] p-7 transition-colors duration-300 hover:border-[#D4B478]/60 sm:min-h-[390px] sm:w-[320px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <RatingStars rating={item.rating} />
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#9C7A3F]/80">
                    Verified
                  </span>
                </div>

                <p className="at-serif mt-7 text-xl font-light leading-relaxed text-[#EFE8DA]/90 sm:text-2xl">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-8 border-t border-[#9C7A3F]/20 pt-5">
                <p className="text-sm font-medium text-[#EFE8DA]">
                  {item.name}
                  <span className="font-normal text-[#EFE8DA]/50">
                    {' '}
                    · {item.city}
                  </span>
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#9C7A3F]">
                  {item.product}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
