/**
 * Reviews placeholder section.
 * Intentionally renders no fake reviews, star ratings, or counts.
 * Swap this component body for your reviews app widget (e.g. Judge.me, Loox, Yotpo)
 * using the passed `productId` and `productHandle`.
 */
export default function ProductReviews({productId, productHandle}) {
  return (
    <section
      aria-labelledby="pdp-reviews-heading"
      data-reviews-placeholder="true"
      data-product-id={productId}
      data-product-handle={productHandle}
      className="mt-16 border-t border-[#9C7A3F]/25 pt-12"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D4B478]">
            Client Impressions
          </p>
          <h2
            id="pdp-reviews-heading"
            className="at-serif mt-1.5 text-3xl font-light text-[#EFE8DA] sm:text-4xl"
          >
            Reviews
          </h2>
        </div>
      </div>

      <div className="mt-6 rounded-[22px] border border-[#9C7A3F]/25 bg-[#181511] px-6 py-10 text-center">
        <p className="at-serif text-2xl font-light text-[#EFE8DA]">
          Be the first to review
        </p>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#EFE8DA]/70">
          Verified client reviews will appear here once our reviews integration
          is connected.
        </p>
      </div>
    </section>
  );
}
