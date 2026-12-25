import {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {ChevronLeft, ChevronRight, Plus} from 'lucide-react';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {getProductImageObjectClass} from '~/lib/imagePosition';

export default function Carousel3DStage({
  products = [],
  reducedMotion = false,
  activeCategory = 'All',
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const navigate = useNavigate();
  const {open} = useAside();

  useEffect(() => {
    setActiveIdx(0);
  }, [activeCategory]);

  const safeIdx = activeIdx >= products.length ? 0 : activeIdx;

  const prev = () =>
    setActiveIdx((i) => (i - 1 + products.length) % products.length);
  const next = () => setActiveIdx((i) => (i + 1) % products.length);

  if (products.length === 0) {
    return (
      <div className="mx-auto my-12 max-w-2xl rounded-[24px] border border-[#9C7A3F]/25 bg-[#121216] px-8 py-16 text-center">
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
          {activeCategory} · 0 Products
        </p>
        <h3 className="at-serif mt-3 text-4xl font-light text-[#D4B478]">
          Coming Soon
        </h3>
        <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#F2EFE9]/65">
          Our {activeCategory.toLowerCase()} archive is currently in preparation.
          Explore our live collection pieces in the meantime.
        </p>
      </div>
    );
  }

  const activeProduct = products[safeIdx];
  const activeVariant = activeProduct.selectedOrFirstAvailableVariant;
  const price =
    activeVariant?.price ?? activeProduct.priceRange?.minVariantPrice;
  const compareAtPrice =
    activeVariant?.compareAtPrice ??
    activeProduct.compareAtPriceRange?.minVariantPrice;
  const hasDiscount =
    compareAtPrice &&
    price &&
    Number(compareAtPrice.amount) > Number(price.amount);

  return (
    <div className="relative pt-8 pb-0">
      {/* 3D Perspective Stage */}
      <div
        className="relative mx-auto flex h-[410px] max-w-6xl items-center justify-center overflow-hidden sm:h-[470px]"
        style={{perspective: '1400px'}}
      >
        {products.map((product, idx) => {
          let offset = idx - safeIdx;
          if (offset > products.length / 2) offset -= products.length;
          if (offset < -products.length / 2) offset += products.length;

          const abs = Math.abs(offset);
          if (abs > 2) return null;

          const isCenter = offset === 0;
          const tx = offset * 270;
          const tz = -abs * 180;
          const ry = reducedMotion ? 0 : -offset * 26;
          const scale = isCenter ? 1 : 0.84 - abs * 0.06;
          const opacity = isCenter ? 1 : 0.6 - abs * 0.18;

          return (
            <div
              key={product.id}
              role="button"
              tabIndex={0}
              onClick={() =>
                isCenter
                  ? navigate(`/products/${product.handle}`)
                  : setActiveIdx(idx)
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isCenter) {
                    navigate(`/products/${product.handle}`);
                  } else {
                    setActiveIdx(idx);
                  }
                }
              }}
              style={{
                zIndex: 20 - abs,
                opacity,
                transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                transition: reducedMotion
                  ? 'none'
                  : 'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease',
              }}
              className="absolute w-[250px] cursor-pointer select-none sm:w-[310px]"
            >
              <div
                data-stage-reveal="card"
                data-card-offset={offset}
                className="overflow-hidden border border-[#F2EFE9]/15 bg-[#121216]"
              >
                {product.featuredImage ? (
                  <Image
                    data={product.featuredImage}
                    alt={product.featuredImage.altText || product.title}
                    aspectRatio="4/5"
                    sizes="(min-width: 640px) 310px, 250px"
                    className={`aspect-[4/5] w-full object-cover ${getProductImageObjectClass(product)}`}
                  />
                ) : (
                  <div className="flex aspect-[4/5] w-full items-center justify-center bg-[#181511] text-xs uppercase tracking-widest text-[#9C7A3F]">
                    Arch &amp; Thread
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Piece Readout & Controls */}
      <div className="mx-auto mt-1 flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row sm:gap-10 sm:px-10">
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p
            data-stage-reveal="meta"
            className="text-[10px] uppercase tracking-[0.28em] text-[#D4B478]"
          >
            {String(safeIdx + 1).padStart(2, '0')} /{' '}
            {String(products.length).padStart(2, '0')} ·{' '}
            {activeProduct.productType || activeCategory}
          </p>
          <Link
            to={`/products/${activeProduct.handle}`}
            prefetch="intent"
            data-stage-reveal="title"
            className="at-serif mt-1 block truncate whitespace-nowrap text-[16px] text-[#F2EFE9] transition hover:text-[#D4B478] sm:text-[18px]"
          >
            {activeProduct.title}
          </Link>
          <div
            data-stage-reveal="price"
            className="mt-1.5 flex items-baseline justify-center gap-3 sm:justify-start"
          >
            {price && (
              <span className="text-2xl font-semibold tabular-nums text-[#F2EFE9]">
                <Money data={price} />
              </span>
            )}
            {hasDiscount && (
              <s className="text-base font-normal tabular-nums text-[#F2EFE9]/50">
                <Money data={compareAtPrice} />
              </s>
            )}
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-3.5">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous piece"
            data-stage-reveal="control"
            className="border border-[#F2EFE9]/25 p-3 text-[#F2EFE9] transition hover:border-[#D4B478] hover:text-[#D4B478]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div data-stage-reveal="control">
            {activeVariant?.id && activeVariant?.availableForSale ? (
              <AddToCartButton
                lines={[{merchandiseId: activeVariant.id, quantity: 1}]}
                onClick={() => open('cart')}
              >
                <span className="flex items-center gap-2 whitespace-nowrap bg-[#D4B478] px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#070709] transition hover:bg-[#F2EFE9]">
                  <Plus className="h-3.5 w-3.5" /> Add to Bag
                </span>
              </AddToCartButton>
            ) : (
              <Link
                to={`/products/${activeProduct.handle}`}
                className="flex items-center gap-2 whitespace-nowrap border border-[#9C7A3F]/50 px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#EFE8DA]/70 transition hover:border-[#D4B478] hover:text-[#D4B478]"
              >
                View Piece
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next piece"
            data-stage-reveal="control"
            className="border border-[#F2EFE9]/25 p-3 text-[#F2EFE9] transition hover:border-[#D4B478] hover:text-[#D4B478]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
