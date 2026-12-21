import {useMemo, useState} from 'react';
import {Link, useRouteLoaderData, useSearchParams} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';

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

/**
 * Shared Arch & Thread catalog view used by /collections/:handle and /collections/all.
 */
export default function CollectionCatalog({
  title,
  description,
  activeHandle = 'all',
  products = [],
  pageInfo,
}) {
  const rootData = useRouteLoaderData('root');
  const navCollections = rootData?.collections ?? [];

  const [searchParams, setSearchParams] = useSearchParams();
  const currentSort = searchParams.get('sort') || 'featured';

  const [size, setSize] = useState('All');
  const [priceRange, setPriceRange] = useState('all');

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

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#9C7A3F]/25 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
            Archive Catalog
          </p>
          <h1 className="at-serif mt-2 text-5xl font-light text-[#D4B478] sm:text-6xl">
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#EFE8DA]/70">
              {description}
            </p>
          )}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-3">
          <label
            htmlFor="collection-sort"
            className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A3F]"
          >
            Sort
          </label>
          <select
            id="collection-sort"
            value={currentSort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="rounded-[14px] border border-[#9C7A3F]/40 bg-[#181511] px-3.5 py-2 text-xs text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filters: Collection, Size, Price */}
      <div className="mt-8 grid grid-cols-1 gap-6 rounded-[24px] border border-[#9C7A3F]/20 bg-[#181511] p-6 lg:grid-cols-3">
        {/* Collection Switcher (live Shopify collections) */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A3F]">
            Collection
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/collections/all"
              prefetch="intent"
              onClick={() => setSize('All')}
              className={`rounded-[14px] border px-3.5 py-1.5 text-[11px] uppercase tracking-wider transition ${
                activeHandle === 'all'
                  ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#14120F]'
                  : 'border-[#9C7A3F]/30 text-[#EFE8DA]/75 hover:border-[#D4B478]'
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
                className={`rounded-[14px] border px-3.5 py-1.5 text-[11px] uppercase tracking-wider transition ${
                  activeHandle === col.handle
                    ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#14120F]'
                    : 'border-[#9C7A3F]/30 text-[#EFE8DA]/75 hover:border-[#D4B478]'
                }`}
              >
                {col.title}
              </Link>
            ))}
          </div>
        </div>

        {/* Size Filter */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A3F]">
            Size
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {availableSizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`rounded-[14px] border px-3 py-1.5 text-[11px] uppercase transition ${
                  size === s
                    ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#14120F]'
                    : 'border-[#9C7A3F]/30 text-[#EFE8DA]/75 hover:border-[#D4B478]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Price Filter */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A3F]">
            Price
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRICE_RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setPriceRange(r.key)}
                className={`rounded-[14px] border px-3 py-1.5 text-[11px] uppercase transition ${
                  priceRange === r.key
                    ? 'border-[#D4B478] bg-[#D4B478] font-medium text-[#14120F]'
                    : 'border-[#9C7A3F]/30 text-[#EFE8DA]/75 hover:border-[#D4B478]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="my-12 rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] px-8 py-20 text-center">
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
            className="mt-7 inline-block rounded-[14px] border border-[#D4B478] px-6 py-2.5 text-xs uppercase tracking-[0.22em] text-[#D4B478] transition hover:bg-[#D4B478] hover:text-[#14120F]"
          >
            View All Pieces
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm text-[#EFE8DA]/60">
            No pieces match the selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSize('All');
              setPriceRange('all');
            }}
            className="mt-5 rounded-[14px] border border-[#D4B478] px-5 py-2 text-xs uppercase tracking-[0.2em] text-[#D4B478] transition hover:bg-[#D4B478] hover:text-[#14120F]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, idx) => {
            const price = product.priceRange?.minVariantPrice;
            const compareAt = product.compareAtPriceRange?.minVariantPrice;
            const priceNum = Number(price?.amount ?? 0);
            const compareNum = Number(compareAt?.amount ?? 0);
            const hasDiscount = compareNum > priceNum;
            const discountPct = hasDiscount
              ? Math.round(((compareNum - priceNum) / compareNum) * 100)
              : 0;

            return (
              <Link
                key={product.id}
                to={`/products/${product.handle}`}
                prefetch="intent"
                data-cursor="grow"
                className="group flex flex-col overflow-hidden rounded-[24px] border border-[#9C7A3F]/20 bg-[#181511] text-left transition duration-700 hover:border-[#D4B478]/60"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#1D1914]">
                  {product.featuredImage ? (
                    <Image
                      data={product.featuredImage}
                      alt={product.featuredImage.altText || product.title}
                      aspectRatio="4/5"
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      loading={idx < 6 ? 'eager' : 'lazy'}
                      className="at-img-luxury h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#9C7A3F]">
                      Arch &amp; Thread
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A3F]">
                        {product.productType || title}
                      </p>
                      {hasDiscount && (
                        <span className="text-[10px] uppercase tracking-[0.18em] text-[#D4B478]">
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                    <h2 className="at-serif mt-1.5 text-2xl font-light text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
                      {product.title}
                    </h2>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-[#9C7A3F]/15 pt-4">
                    <div className="flex items-baseline gap-3">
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
                    {product.availableForSale === false && (
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#EFE8DA]/60">
                        Sold out
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Cursor Pagination */}
      {(pageInfo?.hasPreviousPage || pageInfo?.hasNextPage) && (
        <div className="mt-14 flex items-center justify-center gap-4">
          {pageInfo.hasPreviousPage && (
            <Link
              to={`?direction=previous&cursor=${encodeURIComponent(pageInfo.startCursor)}${currentSort !== 'featured' ? `&sort=${currentSort}` : ''}`}
              className="at-btn-fill rounded-[16px] border border-[#9C7A3F] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]"
            >
              ← Previous
            </Link>
          )}
          {pageInfo.hasNextPage && (
            <Link
              to={`?direction=next&cursor=${encodeURIComponent(pageInfo.endCursor)}${currentSort !== 'featured' ? `&sort=${currentSort}` : ''}`}
              className="at-btn-fill rounded-[16px] border border-[#9C7A3F] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]"
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
