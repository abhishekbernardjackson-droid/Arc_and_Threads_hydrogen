import {useRef, useState} from 'react';
import {Link} from 'react-router';
import {Money} from '@shopify/hydrogen';
import {ArrowUpRight, Plus} from 'lucide-react';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {getProductImageObjectClass} from '~/lib/imagePosition';
import {getOptimizedImageUrl} from '~/lib/shopifyImage';

/**
 * Editorial list view for New Arrivals.
 * Hovering a row scales the item + thumbnail, reveals the gold Add to Cart
 * button over the price, and glides a large cursor-following preview image
 * clamped cleanly inside the list bounds.
 */
export default function NewArrivalsList({products = []}) {
  const {open} = useAside();
  const listRef = useRef(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [cursorPos, setCursorPos] = useState({x: 0, y: 0});

  if (!products.length) return null;

  const PREVIEW_W = 240;
  const PREVIEW_H = 300;

  const handleMouseMove = (e) => {
    const container = listRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const rawX = e.clientX - rect.left - PREVIEW_W / 2;
    const rawY = e.clientY - rect.top - PREVIEW_H / 2;

    // Clamp cleanly inside the list container so it never overflows outside
    const maxX = Math.max(0, rect.width - PREVIEW_W - 12);
    const maxY = Math.max(0, rect.height - PREVIEW_H - 12);
    const x = Math.min(maxX, Math.max(12, rawX));
    const y = Math.min(maxY, Math.max(12, rawY));
    setCursorPos({x, y});
  };

  return (
    <div
      ref={listRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredIdx(null)}
      className="relative mt-8 divide-y divide-[#9C7A3F]/20 border-y border-[#9C7A3F]/20"
    >
      {/* Cursor-following floating preview clamped inside the New Arrivals list */}
      <div
        aria-hidden="true"
        data-motion-skip="true"
        style={{
          width: `${PREVIEW_W}px`,
          height: `${PREVIEW_H}px`,
          transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) scale(${
            hoveredIdx !== null ? 1 : 0.92
          })`,
        }}
        className={`pointer-events-none absolute left-0 top-0 z-40 hidden overflow-hidden rounded-[18px] border border-[#D4B478]/65 bg-[#121216] shadow-[0_24px_60px_rgba(0,0,0,0.8)] transition-[transform,opacity] duration-200 ease-out md:block ${
          hoveredIdx !== null ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {products.map((product, i) => {
          if (!product.featuredImage?.url) return null;
          const isActive = hoveredIdx === i;
          return (
            <img
              key={`preview-${product.id}`}
              src={getOptimizedImageUrl(product.featuredImage.url, 520)}
              alt=""
              width={520}
              height={650}
              loading="eager"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ease-out ${getProductImageObjectClass(product)} ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
      </div>

      {products.map((product, idx) => {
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
        const objectPosClass = getProductImageObjectClass(product);

        return (
          <div
            key={product.id}
            data-gsap-card="true"
            data-cursor="grow"
            onMouseEnter={(e) => {
              setHoveredIdx(idx);
              handleMouseMove(e);
            }}
            className="group relative flex flex-col gap-4 rounded-[16px] py-5 transition-all duration-500 ease-out hover:z-20 hover:scale-[1.03] hover:bg-[#14120F]/85 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          >
            {/* Left: Index + Thumbnail + Title */}
            <div className="flex items-center gap-4 sm:gap-6">
              <span className="w-7 text-[11px] font-medium tabular-nums tracking-[0.22em] text-[#9C7A3F]">
                {String(idx + 1).padStart(2, '0')}
              </span>

              <Link
                to={`/products/${product.handle}`}
                prefetch="intent"
                className="relative h-24 w-20 flex-shrink-0 overflow-hidden rounded-[12px] border border-[#9C7A3F]/25 bg-[#14120F]"
              >
                {product.featuredImage?.url ? (
                  <img
                    src={getOptimizedImageUrl(product.featuredImage.url, 220)}
                    alt={product.featuredImage.altText || product.title}
                    width={220}
                    height={275}
                    loading="eager"
                    decoding="async"
                    className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.18] ${objectPosClass}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[9px] uppercase tracking-widest text-[#9C7A3F]">
                    A&amp;T
                  </div>
                )}
              </Link>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  {product.productType && (
                    <span className="text-[10px] uppercase tracking-[0.26em] text-[#9C7A3F]">
                      {product.productType}
                    </span>
                  )}
                  {product.availableForSale === false && (
                    <span className="rounded-full border border-[#EFE8DA]/25 px-2 py-0.5 text-[9px] uppercase tracking-widest text-[#EFE8DA]/60">
                      Sold Out
                    </span>
                  )}
                </div>
                <Link
                  to={`/products/${product.handle}`}
                  prefetch="intent"
                  className="block"
                >
                  <h3 className="at-serif mt-0.5 truncate text-2xl font-light text-[#EFE8DA] transition-colors duration-300 group-hover:text-[#D4B478] sm:text-3xl">
                    {product.title}
                  </h3>
                </Link>
              </div>
            </div>

            {/* Right: Price (fades to Add to Cart on hover) + Arrow */}
            <div className="flex items-center justify-between gap-4 pl-11 sm:justify-end sm:pl-0">
              <div className="relative flex min-h-[38px] min-w-[155px] items-center sm:justify-end">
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

                <div className="pointer-events-none absolute inset-0 flex items-center sm:justify-end opacity-0 translate-y-1 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  {canAddToCart ? (
                    <AddToCartButton
                      lines={[{merchandiseId: activeVariant.id, quantity: 1}]}
                      onClick={() => open('cart')}
                      className="w-full sm:w-auto"
                    >
                      <span className="flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#D4B478] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#070709] transition hover:bg-[#F2EFE9]">
                        <Plus className="h-3.5 w-3.5" /> Add to Cart
                      </span>
                    </AddToCartButton>
                  ) : (
                    <Link
                      to={`/products/${product.handle}`}
                      prefetch="intent"
                      className="flex items-center justify-center whitespace-nowrap rounded-[12px] border border-[#9C7A3F]/60 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
                    >
                      View Piece
                    </Link>
                  )}
                </div>
              </div>

              <Link
                to={`/products/${product.handle}`}
                prefetch="intent"
                aria-label={`View ${product.title}`}
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-[#9C7A3F]/30 text-[#EFE8DA]/70 transition-colors duration-300 group-hover:border-[#D4B478] group-hover:text-[#D4B478]"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
