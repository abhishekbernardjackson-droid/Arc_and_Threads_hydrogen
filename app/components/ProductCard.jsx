import {Link} from 'react-router';
import {Money} from '@shopify/hydrogen';
import {Plus} from 'lucide-react';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import CardImageSlider from '~/components/CardImageSlider';

/**
 * Reusable Arch & Thread product card backed by Shopify Storefront API data.
 */
export default function ProductCard({
  product,
  loading,
  variant = 'grid',
}) {
  const {open} = useAside();
  const activeVariant = product.selectedOrFirstAvailableVariant;
  const price = activeVariant?.price ?? product.priceRange?.minVariantPrice;
  const compareAtPrice =
    activeVariant?.compareAtPrice ??
    product.compareAtPriceRange?.minVariantPrice;
  const hasDiscount = Boolean(
    compareAtPrice &&
      price &&
      Number(compareAtPrice.amount) > Number(price.amount),
  );
  const canAddToCart = Boolean(
    activeVariant?.id &&
      activeVariant?.availableForSale &&
      product.availableForSale !== false,
  );

  const priceHoverBlock = (
    <div className="relative mt-2.5 flex min-h-[38px] items-center">
      <div className="flex items-baseline gap-2.5 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:opacity-0 group-focus-within:-translate-y-1 group-focus-within:opacity-0">
        {price && (
          <span className="text-xl font-semibold tabular-nums text-[#D4B478]">
            <Money data={price} />
          </span>
        )}
        {hasDiscount && (
          <s className="text-sm font-normal tabular-nums text-[#EFE8DA]/50">
            <Money data={compareAtPrice} />
          </s>
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center opacity-0 translate-y-1 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
        {canAddToCart ? (
          <div className="w-full">
            <AddToCartButton
              lines={[{merchandiseId: activeVariant.id, quantity: 1}]}
              onClick={() => open('cart')}
              className="w-full"
            >
              <span className="flex w-full items-center justify-center gap-1.5 rounded-[12px] bg-[#D4B478] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#070709] transition hover:bg-[#F2EFE9]">
                <Plus className="h-3.5 w-3.5" /> Add to Cart
              </span>
            </AddToCartButton>
          </div>
        ) : (
          <Link
            to={`/products/${product.handle}`}
            prefetch="intent"
            className="flex w-full items-center justify-center rounded-[12px] border border-[#9C7A3F]/60 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
          >
            View Piece
          </Link>
        )}
      </div>
    </div>
  );

  if (variant === 'strip') {
    return (
      <div
        data-cursor="grow"
        data-gsap-card="true"
        className="group relative flex w-[290px] flex-shrink-0 flex-col overflow-hidden rounded-[24px] border border-[#9C7A3F]/25 bg-[#14120F] text-left transition-colors duration-300 hover:border-[#D4B478]/60 sm:w-[330px]"
      >
        <CardImageSlider
          product={product}
          sizes="(min-width: 640px) 330px, 290px"
          loading={loading}
          className="aspect-[4/5] w-full bg-[#181511]"
        />

        <div className="p-5">
          {product.productType && (
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#9C7A3F]">
              {product.productType}
            </p>
          )}
          <Link to={`/products/${product.handle}`} prefetch="intent" className="block">
            <h3 className="at-serif mt-1 text-2xl font-light text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
              {product.title}
            </h3>
          </Link>
          {priceHoverBlock}
        </div>
      </div>
    );
  }

  return (
    <div
      data-cursor="grow"
      data-gsap-card="true"
      className="group relative flex flex-col overflow-hidden rounded-[20px] border border-[#9C7A3F]/20 bg-[#181511] text-left transition-colors duration-300 hover:border-[#D4B478]/60"
    >
      <CardImageSlider
        product={product}
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        loading={loading}
        className="aspect-[4/5] w-full bg-[#14120F]"
      />
      <div className="p-4">
        {product.productType && (
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]">
            {product.productType}
          </p>
        )}
        <Link to={`/products/${product.handle}`} prefetch="intent" className="block">
          <h3 className="at-serif mt-0.5 text-xl text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
            {product.title}
          </h3>
        </Link>
        {priceHoverBlock}
      </div>
    </div>
  );
}
