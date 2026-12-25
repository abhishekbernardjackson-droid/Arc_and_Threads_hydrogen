import {Suspense} from 'react';
import {Await, Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {getProductImageObjectClass} from '~/lib/imagePosition';

/**
 * Horizontal scroll row of related products from Shopify Storefront API
 * productRecommendations query.
 */
export default function RelatedProducts({recommendations}) {
  return (
    <Suspense fallback={<RelatedSkeleton />}>
      <Await resolve={recommendations}>
        {(products) => {
          if (!Array.isArray(products) || products.length === 0) return null;

          return (
            <section
              aria-labelledby="pdp-related-heading"
              className="mt-16 border-t border-[#9C7A3F]/25 pt-12"
            >
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#D4B478]">
                    Curated Pairings
                  </p>
                  <h2
                    id="pdp-related-heading"
                    className="at-serif mt-1.5 text-3xl font-light text-[#EFE8DA] sm:text-4xl"
                  >
                    You may also like
                  </h2>
                </div>
                <Link
                  to="/collections/all"
                  prefetch="intent"
                  className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.2em] text-[#D4B478] transition hover:text-[#EFE8DA]"
                >
                  Shop all →
                </Link>
              </div>

              <div className="mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:thin]">
                {products.map((item) => {
                  const price = item.priceRange?.minVariantPrice;
                  const compareAt = item.compareAtPriceRange?.minVariantPrice;
                  const hasDiscount =
                    compareAt &&
                    price &&
                    Number(compareAt.amount) > Number(price.amount);

                  return (
                    <Link
                      key={item.id}
                      to={`/products/${item.handle}`}
                      prefetch="intent"
                      className="group flex w-[230px] flex-shrink-0 snap-start flex-col overflow-hidden rounded-[20px] border border-[#9C7A3F]/25 bg-[#181511] transition hover:border-[#D4B478]/70 sm:w-[270px]"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#14120F]">
                        {item.featuredImage ? (
                          <Image
                            data={item.featuredImage}
                            alt={item.featuredImage.altText || item.title}
                            aspectRatio="4/5"
                            sizes="(min-width: 640px) 270px, 230px"
                            loading="lazy"
                            className={`h-full w-full object-cover ${getProductImageObjectClass(item)}`}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#C9B796]">
                            Arch &amp; Thread
                          </div>
                        )}
                        {item.availableForSale === false && (
                          <span className="absolute left-3 top-3 rounded-full border border-[#EFE8DA]/25 bg-[#14120F]/85 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-[#EFE8DA]">
                            Sold out
                          </span>
                        )}
                      </div>

                      <div className="p-4">
                        {item.productType && (
                          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9B796]">
                            {item.productType}
                          </p>
                        )}
                        <h3 className="at-serif mt-1 truncate text-xl font-light text-[#EFE8DA] transition group-hover:text-[#D4B478]">
                          {item.title}
                        </h3>
                        <div className="at-sans mt-1.5 flex items-baseline gap-2">
                          {price && (
                            <span className="text-lg font-semibold text-[#D4B478]">
                              <Money withoutTrailingZeros data={price} />
                            </span>
                          )}
                          {hasDiscount && (
                            <s className="text-xs text-[#EFE8DA]/55">
                              <Money withoutTrailingZeros data={compareAt} />
                            </s>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        }}
      </Await>
    </Suspense>
  );
}

function RelatedSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mt-16 border-t border-[#9C7A3F]/25 pt-12"
    >
      <div className="h-8 w-52 animate-pulse rounded bg-[#181511]" />
      <div className="mt-7 flex gap-5 overflow-hidden">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[340px] w-[230px] flex-shrink-0 animate-pulse rounded-[20px] bg-[#181511] sm:w-[270px]"
          />
        ))}
      </div>
    </div>
  );
}
