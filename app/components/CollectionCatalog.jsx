import {useMemo, useRef, useState} from 'react';
import {Link, useRouteLoaderData, useSearchParams} from 'react-router';
import {Money} from '@shopify/hydrogen';
import {Plus} from 'lucide-react';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import CardImageSlider from '~/components/CardImageSlider';
import {gsapScaleSwitch} from '~/lib/gsapSwitch';

const PRICE_RANGES = [
  {key: 'all', label: 'All Prices'},
  {key: 'under1500', label: 'Under 1,500'},
  {key: '1500to3000', label: '1,500 – 3,000'},
  {key: 'above3000', label: 'Above 3,000'},
];

const SORT_OPTIONS = [
  {key: 'featured', label: 'Featured'},
  {key: 'newest', label: 'Newest'},
  {key: 'best-selling', label: 'Bestsellers'},
  {key: 'price-asc', label: 'Price: Low to High'},
  {key: 'price-desc', label: 'Price: High to Low'},
];

const GENDER_OPTIONS = [
  {key: 'all', label: 'All'},
  {key: 'men', label: 'Men'},
  {key: 'women', label: 'Women'},
];

/**
 * Shared Arch & Thread catalog view used by /collections/:handle and /collections/all.
 */
export default function CollectionCatalog({
  title,
  description,
  activeHandle = 'all',
  products = [],
  pageInfo,
  genderFilter = null,
}) {
  const rootData = useRouteLoaderData('root');
  const navCollections = rootData?.collections ?? [];
  const {open} = useAside();

  const [searchParams, setSearchParams] = useSearchParams();
  const currentSort = searchParams.get('sort') || 'featured';

  const [size, setSize] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const gridRef = useRef(null);

  const handleSizeSwitch = (nextSize) => {
    if (nextSize === size) return;
    gsapScaleSwitch(gridRef.current, () => setSize(nextSize));
  };

  const handlePriceSwitch = (nextRange) => {
    if (nextRange === priceRange) return;
    gsapScaleSwitch(gridRef.current, () => setPriceRange(nextRange));
  };

  const availableSizes = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      const sizeOpt = p.options?.find(
        (opt) => opt.name.toLowerCase() === 'size',
      );
      sizeOpt?.optionValues?.forEach((v) => set.add(v.name));
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (size !== 'All') {
        const sizeOpt = p.options?.find(
          (opt) => opt.name.toLowerCase() === 'size',
        );
        const hasSize = sizeOpt?.optionValues?.some((v) => v.name === size);
        if (!hasSize) return false;
      }
      const price = Number(p.priceRange?.minVariantPrice?.amount ?? 0);
      if (priceRange === 'under1500' && price >= 1500) return false;
      if (priceRange === '1500to3000' && (price < 1500 || price > 3000))
        return false;
      if (priceRange === 'above3000' && price <= 3000) return false;
      return true;
    });
  }, [products, size, priceRange]);

  const handleSortChange = (nextSort) => {
    const next = new URLSearchParams(searchParams);
    if (nextSort === 'featured') {
      next.delete('sort');
    } else {
      next.set('sort', nextSort);
    }
    next.delete('cursor');
    next.delete('direction');
    setSearchParams(next, {preventScrollReset: true});
  };

  const handleGenderChange = (nextGender) => {
    const next = new URLSearchParams(searchParams);
    if (nextGender === 'all') {
      next.delete('gender');
    } else {
      next.set('gender', nextGender);
    }
    next.delete('cursor');
    next.delete('direction');
    setSearchParams(next, {preventScrollReset: true});
  };

  const buildPageLink = (direction, cursor) => {
    const next = new URLSearchParams();
    next.set('direction', direction);
    next.set('cursor', cursor);
    if (currentSort !== 'featured') next.set('sort', currentSort);
    if (genderFilter && genderFilter.active !== 'all') {
      next.set('gender', genderFilter.active);
    }
    return `?${next.toString()}`;
  };

  return (
    <div className="min-h-screen bg-[#070709]">
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-5 sm:px-8">
        {/* Top Unified Collection Bar: Title + Categories + Size/Gender + Sorting */}
        <div className="rounded-[18px] border border-[#9C7A3F]/20 bg-[#111114] p-4 sm:p-5">
          {/* Row 1: Compact Title */}
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#9C7A3F]/15 pb-3.5">
            <div className="flex items-baseline gap-3">
              <h1 className="at-serif text-2xl font-light text-[#D4B478] sm:text-3xl">
                {title}
              </h1>
              <span className="text-[11px] uppercase tracking-[0.24em] text-[#9C7A3F]">
                {filtered.length} {filtered.length === 1 ? 'Piece' : 'Pieces'}
              </span>
            </div>
          </div>

          {/* Row 2: Product Categories (no label), Size / Gender, Sorting */}
          <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Collection Switcher (larger pills, no "Collection" label) */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/collections/all"
                  prefetch="intent"
                  onClick={() => setSize('All')}
                  className={`rounded-[11px] border px-4 py-2 text-xs uppercase tracking-wider transition ${
                    activeHandle === 'all'
                      ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#070709]'
                      : 'border-[#9C7A3F]/30 text-[#EFE8DA]/80 hover:border-[#D4B478]'
                  }`}
                >
                  All
                </Link>
                {navCollections.map((col) => (
                  <Link
                    key={col.id}
                    to={`/collections/${col.handle}`}
                    prefetch="intent"
                    onClick={() => setSize('All')}
                    className={`rounded-[11px] border px-4 py-2 text-xs uppercase tracking-wider transition ${
                      activeHandle === col.handle
                        ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#070709]'
                        : 'border-[#9C7A3F]/30 text-[#EFE8DA]/80 hover:border-[#D4B478]'
                    }`}
                  >
                    {col.title}
                  </Link>
                ))}
              </div>
            </div>

            {/* Gender Filter (Watches) OR Size Filter (larger text) */}
            <div className="lg:col-span-3">
              {genderFilter ? (
                <div role="group" aria-label="Filter watches by gender">
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9C7A3F]">
                    Gender
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {GENDER_OPTIONS.map((opt) => {
                      const isSelected = genderFilter.active === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleGenderChange(opt.key)}
                          className={`rounded-[11px] border px-4 py-1.5 text-xs uppercase tracking-wider transition ${
                            isSelected
                              ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#070709]'
                              : 'border-[#9C7A3F]/30 text-[#EFE8DA]/80 hover:border-[#D4B478]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#9C7A3F]">
                    Size
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {availableSizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleSizeSwitch(s)}
                        className={`rounded-[11px] border px-3.5 py-1.5 text-xs uppercase transition ${
                          size === s
                            ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#070709]'
                            : 'border-[#9C7A3F]/30 text-[#EFE8DA]/80 hover:border-[#D4B478]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sorting (replaced Price) */}
            <div className="lg:col-span-3">
              <label
                htmlFor="collection-sort"
                className="block text-xs font-medium uppercase tracking-[0.22em] text-[#9C7A3F]"
              >
                Sort
              </label>
              <select
                id="collection-sort"
                value={currentSort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="mt-2.5 w-full rounded-[11px] border border-[#9C7A3F]/35 bg-[#070709] px-3.5 py-2 text-xs text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid (4 cards per row on desktop, compact corners & spacing) */}
        <div ref={gridRef} className="will-change-transform">
        {products.length === 0 ? (
          genderFilter ? (
            <div className="my-10 rounded-[18px] border border-[#9C7A3F]/25 bg-[#111114] px-8 py-16 text-center">
              <p className="text-base text-[#EFE8DA]">No watches in this view</p>
              {genderFilter.active !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleGenderChange('all')}
                  className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-[12px] border border-[#D4B478] px-5 py-2 text-xs uppercase tracking-[0.22em] text-[#D4B478] transition hover:bg-[#D4B478] hover:text-[#070709]"
                >
                  View All Watches
                </button>
              )}
            </div>
          ) : (
            <div className="my-10 rounded-[18px] border border-[#9C7A3F]/25 bg-[#111114] px-8 py-16 text-center">
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
                {title} · 0 Products
              </p>
              <h2 className="at-serif mt-3 text-4xl font-light text-[#D4B478] sm:text-5xl">
                Coming Soon
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#EFE8DA]/65">
                Our {title.toLowerCase()} collection is arriving soon. Browse our
                available pieces while we finalize the drop.
              </p>
              <Link
                to="/collections/all"
                prefetch="intent"
                className="mt-7 inline-block rounded-[12px] border border-[#D4B478] px-6 py-2.5 text-xs uppercase tracking-[0.22em] text-[#D4B478] transition hover:bg-[#D4B478] hover:text-[#070709]"
              >
                View All Pieces
              </Link>
            </div>
          )
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#EFE8DA]/60">
              {genderFilter
                ? 'No watches in this view'
                : 'No pieces match the selected filters.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSize('All');
                setPriceRange('all');
              }}
              className="mt-5 rounded-[12px] border border-[#D4B478] px-5 py-2 text-xs uppercase tracking-[0.2em] text-[#D4B478] transition hover:bg-[#D4B478] hover:text-[#070709]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((product, idx) => {
              const activeVariant = product.selectedOrFirstAvailableVariant;
              const price = product.priceRange?.minVariantPrice;
              const compareAtPrice =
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

              return (
                <div
                  key={product.id}
                  data-cursor="grow"
                  data-gsap-card="true"
                  className="group flex flex-col overflow-hidden rounded-[18px] border border-[#9C7A3F]/20 bg-[#121216] text-left transition-colors duration-300 hover:border-[#D4B478]/60"
                >
                  <CardImageSlider
                    product={product}
                    sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 95vw"
                    loading={idx < 8 ? 'eager' : 'lazy'}
                    className="aspect-[4/5] w-full bg-[#18181D]"
                  />

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#9C7A3F]">
                        {product.productType || title}
                      </p>
                      <Link
                        to={`/products/${product.handle}`}
                        prefetch="intent"
                        className="block"
                      >
                        <h2 className="at-serif mt-1 truncate text-xl font-light text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
                          {product.title}
                        </h2>
                      </Link>
                    </div>

                    <div className="relative mt-3 min-h-[36px] border-t border-[#9C7A3F]/15 pt-3">
                      <div className="flex items-baseline justify-between gap-2 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:opacity-0 group-focus-within:-translate-y-1 group-focus-within:opacity-0">
                        <div className="flex items-baseline gap-2">
                          {price && (
                            <span className="text-lg font-semibold tabular-nums text-[#D4B478]">
                              <Money data={price} />
                            </span>
                          )}
                          {hasDiscount && (
                            <s className="text-xs font-normal tabular-nums text-[#EFE8DA]/50">
                              <Money data={compareAtPrice} />
                            </s>
                          )}
                        </div>
                        {product.availableForSale === false && (
                          <span className="text-[10px] uppercase tracking-[0.14em] text-[#EFE8DA]/60">
                            Sold out
                          </span>
                        )}
                      </div>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-3 flex items-center opacity-0 translate-y-1 transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
                        {canAddToCart ? (
                          <div className="w-full">
                            <AddToCartButton
                              lines={[{merchandiseId: activeVariant.id, quantity: 1}]}
                              onClick={() => open('cart')}
                              className="w-full"
                            >
                              <span className="flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#D4B478] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#070709] transition hover:bg-[#F2EFE9]">
                                <Plus className="h-3 w-3" /> Add to Cart
                              </span>
                            </AddToCartButton>
                          </div>
                        ) : (
                          <Link
                            to={`/products/${product.handle}`}
                            prefetch="intent"
                            className="flex w-full items-center justify-center rounded-[10px] border border-[#9C7A3F]/60 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
                          >
                            View Piece
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </div>

        {/* Cursor Pagination */}
        {(pageInfo?.hasPreviousPage || pageInfo?.hasNextPage) && (
          <div className="mt-12 flex items-center justify-center gap-4">
            {pageInfo.hasPreviousPage && (
              <Link
                to={buildPageLink('previous', pageInfo.startCursor)}
                className="at-btn-fill rounded-[14px] border border-[#9C7A3F] px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]"
              >
                ← Previous
              </Link>
            )}
            {pageInfo.hasNextPage && (
              <Link
                to={buildPageLink('next', pageInfo.endCursor)}
                className="at-btn-fill rounded-[14px] border border-[#9C7A3F] px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]"
              >
                Next →
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
