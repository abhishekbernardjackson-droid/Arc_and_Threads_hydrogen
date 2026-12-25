import {useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {ArrowRight, ChevronLeft, ChevronRight, Plus} from 'lucide-react';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {gsapScaleSwitch} from '~/lib/gsapSwitch';
import {getProductImageObjectClass} from '~/lib/imagePosition';

/**
 * Creative Couture Deck view for Bestsellers:
 * Left: interactive fanned lookbook card stack (click any peeking card or use controls to deal).
 * Right: live spotlight details with GSAP scale-out/in switching + quick-pick thumbnail rail.
 */
export default function BestsellersDeck({
  products = [],
  label = 'Bestseller',
  reducedMotion = false,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const spotlightRef = useRef(null);
  const navigate = useNavigate();
  const {open} = useAside();

  if (!products.length) return null;

  const safeIdx = activeIdx >= products.length ? 0 : activeIdx;
  const activeProduct = products[safeIdx];
  const activeVariant = activeProduct.selectedOrFirstAvailableVariant;
  const price =
    activeVariant?.price ?? activeProduct.priceRange?.minVariantPrice;
  const compareAtPrice =
    activeVariant?.compareAtPrice ??
    activeProduct.compareAtPriceRange?.minVariantPrice;
  const hasDiscount = Boolean(
    compareAtPrice &&
      price &&
      Number(compareAtPrice.amount) > Number(price.amount),
  );
  const canAddToCart = Boolean(
    activeVariant?.id &&
      activeVariant?.availableForSale &&
      activeProduct.availableForSale !== false,
  );

  const selectIndex = (nextIdx) => {
    const wrapped = (nextIdx + products.length) % products.length;
    if (wrapped === safeIdx) return;
    gsapScaleSwitch(
      spotlightRef.current,
      () => setActiveIdx(wrapped),
      reducedMotion,
    );
  };

  // Up to 4 visible cards in the fanned deck (active + next 3)
  const deckOffsets = [0, 1, 2, 3].filter((o) => o < products.length);

  return (
    <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
      {/* Left: Interactive Fanned Card Stack */}
      <div className="relative mx-auto flex h-[430px] w-full max-w-[380px] items-center justify-center sm:h-[490px] lg:col-span-6">
        {deckOffsets.map((step) => {
          const itemIdx = (safeIdx + step) % products.length;
          const item = products[itemIdx];
          const isFront = step === 0;

          // Creative organic fan angles & layered offsets
          const rotateDeg = reducedMotion
            ? 0
            : step === 0
              ? 0
              : step === 1
                ? 6
                : step === 2
                  ? -5.5
                  : 11;
          const translateX = step === 0 ? 0 : step === 1 ? 26 : step === 2 ? -22 : 44;
          const translateY = step * 10;
          const scale = 1 - step * 0.055;
          const opacity = isFront ? 1 : Math.max(0.35, 0.86 - step * 0.18);

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              aria-label={
                isFront
                  ? `Open ${item.title}`
                  : `Bring ${item.title} to front`
              }
              onClick={() =>
                isFront
                  ? navigate(`/products/${item.handle}`)
                  : selectIndex(itemIdx)
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isFront) {
                    navigate(`/products/${item.handle}`);
                  } else {
                    selectIndex(itemIdx);
                  }
                }
              }}
              style={{
                zIndex: 30 - step,
                opacity,
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                transition: reducedMotion
                  ? 'none'
                  : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease',
              }}
              className={`absolute w-[265px] cursor-pointer select-none overflow-hidden rounded-[24px] border bg-[#14120F] shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:w-[310px] ${
                isFront
                  ? 'border-[#D4B478]/70'
                  : 'border-[#9C7A3F]/25 hover:border-[#D4B478]/50'
              }`}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#181511]">
                {item.featuredImage ? (
                  <Image
                    data={item.featuredImage}
                    alt={item.featuredImage.altText || item.title}
                    aspectRatio="4/5"
                    sizes="(min-width: 640px) 310px, 265px"
                    className={`h-full w-full object-cover ${getProductImageObjectClass(item)}`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#9C7A3F]">
                    Arch &amp; Thread
                  </div>
                )}

                <span className="absolute left-3.5 top-3.5 rounded-full border border-[#D4B478]/50 bg-[#070709]/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#D4B478] backdrop-blur-sm">
                  No. {String(itemIdx + 1).padStart(2, '0')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right: Spotlight Details + Controls + Quick-Pick Rail */}
      <div className="flex flex-col justify-between lg:col-span-6">
        <div ref={spotlightRef} className="will-change-transform">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A3F]">
            {label} #{String(safeIdx + 1).padStart(2, '0')} of{' '}
            {String(products.length).padStart(2, '0')}
            {activeProduct.productType ? ` · ${activeProduct.productType}` : ''}
          </p>

          <Link
            to={`/products/${activeProduct.handle}`}
            prefetch="intent"
            className="block"
          >
            <h3 className="at-serif mt-2 text-4xl font-light text-[#EFE8DA] transition-colors hover:text-[#D4B478] sm:text-5xl">
              {activeProduct.title}
            </h3>
          </Link>

          <div className="mt-4 flex items-baseline gap-3">
            {price && (
              <span className="text-2xl font-semibold tabular-nums text-[#D4B478]">
                <Money data={price} />
              </span>
            )}
            {hasDiscount && (
              <s className="text-base font-normal tabular-nums text-[#EFE8DA]/50">
                <Money data={compareAtPrice} />
              </s>
            )}
            {activeProduct.availableForSale === false && (
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#EFE8DA]/55">
                Sold Out
              </span>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {canAddToCart ? (
              <AddToCartButton
                lines={[{merchandiseId: activeVariant.id, quantity: 1}]}
                onClick={() => open('cart')}
              >
                <span className="flex items-center gap-2 rounded-[14px] bg-[#D4B478] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#070709] transition hover:bg-[#F2EFE9]">
                  <Plus className="h-3.5 w-3.5" /> Add to Cart
                </span>
              </AddToCartButton>
            ) : null}

            <Link
              to={`/products/${activeProduct.handle}`}
              prefetch="intent"
              className="inline-flex items-center gap-2 rounded-[14px] border border-[#9C7A3F]/50 px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
            >
              View Piece <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Deck Controls & Thumbnail Selector Rail */}
        <div className="mt-10 border-t border-[#9C7A3F]/20 pt-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#9C7A3F]">
              Tap card or pick below
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectIndex(safeIdx - 1)}
                aria-label="Previous bestseller"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#9C7A3F]/40 text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => selectIndex(safeIdx + 1)}
                aria-label="Next bestseller"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#9C7A3F]/40 text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {products.map((item, idx) => {
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectIndex(idx)}
                  aria-label={`Select bestseller ${item.title}`}
                  className={`relative h-16 w-14 flex-shrink-0 overflow-hidden rounded-[10px] border transition-all duration-300 ${
                    isSelected
                      ? 'border-[#D4B478] opacity-100 ring-1 ring-[#D4B478]'
                      : 'border-[#9C7A3F]/25 opacity-55 hover:opacity-90'
                  }`}
                >
                  {item.featuredImage ? (
                    <Image
                      data={item.featuredImage}
                      alt={item.featuredImage.altText || item.title}
                      aspectRatio="4/5"
                      sizes="56px"
                      className={`h-full w-full object-cover ${getProductImageObjectClass(item)}`}
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[#14120F] text-[9px] text-[#9C7A3F]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
