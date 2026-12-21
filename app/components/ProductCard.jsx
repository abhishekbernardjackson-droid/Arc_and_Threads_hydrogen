import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';

/**
 * Reusable Arch & Thread product card backed by Shopify Storefront API data.
 */
export default function ProductCard({
  product,
  loading,
  variant = 'grid',
}) {
  const price = product.priceRange?.minVariantPrice;
  const compareAt = product.compareAtPriceRange?.minVariantPrice;
  const hasDiscount =
    compareAt && price && Number(compareAt.amount) > Number(price.amount);

  if (variant === 'strip') {
    return (
      <Link
        to={`/products/${product.handle}`}
        prefetch="intent"
        data-cursor="grow"
        className="group flex w-[290px] flex-shrink-0 flex-col overflow-hidden rounded-[24px] border border-[#9C7A3F]/25 bg-[#14120F] text-left sm:w-[330px]"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#181511]">
          {product.featuredImage ? (
            <Image
              data={product.featuredImage}
              alt={product.featuredImage.altText || product.title}
              aspectRatio="4/5"
              sizes="(min-width: 640px) 330px, 290px"
              loading={loading}
              className="at-img-luxury h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#9C7A3F]">
              Arch &amp; Thread
            </div>
          )}
          {product.availableForSale === false && (
            <span className="absolute left-3 top-3 rounded-[10px] border border-[#EFE8DA]/25 bg-[#14120F]/85 px-2.5 py-1 text-[10px] uppercase tracking-widest text-[#EFE8DA]/80">
              Sold Out
            </span>
          )}
        </div>

        <div className="p-5">
          {product.productType && (
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#9C7A3F]">
              {product.productType}
            </p>
          )}
          <h3 className="at-serif mt-1 text-2xl font-light text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
            {product.title}
          </h3>
          <div className="mt-2 flex items-baseline gap-2.5">
            {price && (
              <span className="text-xl font-semibold text-[#D4B478]">
                <Money data={price} />
              </span>
            )}
            {hasDiscount && (
              <span className="text-xs text-[#EFE8DA]/45 line-through">
                <Money data={compareAt} />
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/products/${product.handle}`}
      prefetch="intent"
      data-cursor="grow"
      className="group overflow-hidden rounded-[20px] border border-[#9C7A3F]/20 bg-[#181511] text-left transition hover:border-[#D4B478]/60"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#14120F]">
        {product.featuredImage ? (
          <Image
            data={product.featuredImage}
            alt={product.featuredImage.altText || product.title}
            aspectRatio="4/5"
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            loading={loading}
            className="at-img-luxury h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#9C7A3F]">
            Arch &amp; Thread
          </div>
        )}
        {product.availableForSale === false && (
          <span className="absolute left-3 top-3 rounded-[10px] border border-[#EFE8DA]/25 bg-[#14120F]/85 px-2.5 py-1 text-[10px] uppercase tracking-widest text-[#EFE8DA]/80">
            Sold Out
          </span>
        )}
      </div>
      <div className="p-4">
        {product.productType && (
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]">
            {product.productType}
          </p>
        )}
        <h3 className="at-serif mt-0.5 text-xl text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
          {product.title}
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2.5">
          {price && (
            <span className="text-xl font-semibold text-[#D4B478]">
              <Money data={price} />
            </span>
          )}
          {hasDiscount && (
            <span className="text-xs text-[#EFE8DA]/45 line-through">
              <Money data={compareAt} />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
