import {useEffect, useMemo, useRef, useState} from 'react';
import {Link, useLoaderData} from 'react-router';
import {ArrowRight} from 'lucide-react';
import {
  BESPOKE_EDITORIAL_IMAGE,
  CRAFT_STEPS,
  JOURNAL_ARTICLES,
} from '~/lib/editorial';
import MagneticButton from '~/components/MagneticButton';
import HeroSlides from '~/components/HeroSlides';
import Carousel3DStage from '~/components/Carousel3DStage';
import ProductCard from '~/components/ProductCard';
import {HERO_SLIDES_QUERY, parseHeroSlides} from '~/lib/heroSlides';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'ARCH & THREAD — Couture / Style / Stories'}];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context}) {
  const {storefront} = context;

  const [collectionsRes, newestRes, bestsellersRes, heroSlidesRes] =
    await Promise.all([
      storefront.query(HOME_COLLECTIONS_QUERY, {
        cache: storefront.CacheShort(),
      }),
      storefront.query(HOME_PRODUCTS_QUERY, {
        cache: storefront.CacheShort(),
        variables: {sortKey: 'CREATED_AT', reverse: true, first: 20},
      }),
      storefront.query(HOME_PRODUCTS_QUERY, {
        cache: storefront.CacheShort(),
        variables: {sortKey: 'BEST_SELLING', reverse: false, first: 8},
      }),
      storefront
        .query(HERO_SLIDES_QUERY, {
          cache: storefront.CacheCustom({
            mode: 'public',
            maxAge: 60,
            staleWhileRevalidate: 60,
          }),
        })
        .catch((error) => {
          console.error('HeroSlides metaobject query failed:', error);
          return null;
        }),
    ]);

  const collections = collectionsRes?.collections?.nodes ?? [];
  const allProducts = newestRes?.products?.nodes ?? [];
  const bestsellers = bestsellersRes?.products?.nodes ?? allProducts;
  const heroSlides = parseHeroSlides(heroSlidesRes?.metaobjects?.nodes);

  return {
    collections,
    allProducts,
    bestsellers,
    heroSlides,
  };
}

export default function Homepage() {
  /** @type {LoaderReturnData} */
  const {collections, allProducts, bestsellers, heroSlides} = useLoaderData();

  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeCraftIdx, setActiveCraftIdx] = useState(0);
  const [journalVisible, setJournalVisible] = useState(false);

  const craftRef = useRef(null);
  const journalRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setScrollProgress(1);
      setJournalVisible(true);
      return;
    }

    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const overall =
        docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(overall);

      if (craftRef.current) {
        const rect = craftRef.current.getBoundingClientRect();
        const totalScrollable = rect.height - window.innerHeight;
        if (totalScrollable > 0) {
          const passed = Math.min(
            1,
            Math.max(0, -rect.top / totalScrollable),
          );
          const idx = Math.min(
            CRAFT_STEPS.length - 1,
            Math.floor(passed * CRAFT_STEPS.length),
          );
          setActiveCraftIdx(idx);
        }
      }

      if (journalRef.current) {
        const rect = journalRef.current.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85) {
          setJournalVisible(true);
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  const stageTabs = useMemo(
    () => ['All', ...collections.map((c) => c.title)],
    [collections],
  );

  const stageProducts = useMemo(() => {
    if (activeCategory === 'All') return allProducts;
    const match = collections.find((c) => c.title === activeCategory);
    return match?.products?.nodes ?? [];
  }, [activeCategory, allProducts, collections]);

  const saleProducts = useMemo(() => {
    const discounted = allProducts.filter((p) => {
      const price = Number(p.priceRange?.minVariantPrice?.amount ?? 0);
      const compare = Number(
        p.compareAtPriceRange?.minVariantPrice?.amount ?? 0,
      );
      return compare > price;
    });
    return discounted.length > 0 ? discounted.slice(0, 8) : allProducts.slice(0, 8);
  }, [allProducts]);

  const activeCraft = CRAFT_STEPS[activeCraftIdx];
  const collectionLabels =
    collections.length > 0
      ? collections.map((c) => c.title)
      : ['Shoes', 'Sweatshirts', 'Watches'];

  return (
    <div>
      {/* Right-side gold thread growing on scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-5 top-24 z-30 hidden h-[65vh] w-px bg-[#9C7A3F]/20 lg:block"
      >
        <div
          className="w-full bg-[#D4B478] transition-[height] duration-300 ease-out"
          style={{height: `${Math.round(scrollProgress * 100)}%`}}
        />
        <div
          className="absolute -left-[3px] h-2 w-2 rotate-45 bg-[#D4B478] transition-[top] duration-300 ease-out"
          style={{top: `${Math.round(scrollProgress * 100)}%`}}
        />
      </div>

      {/* 1. Dynamic Shopify Admin Hero Slides (falls back to VideoCurtain) */}
      <HeroSlides
        slides={heroSlides}
        reducedMotion={reducedMotion}
        noTopPadding
        collectionLabels={collectionLabels}
      />

      {/* 2. Interactive 3D Revolving Carousel Stage */}
      <section
        id="stage-3d"
        className="border-b border-[#9C7A3F]/25 bg-[#070709] py-20"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#D4B478]">
              01 / 3D Spatial Stage
            </p>
            <h2 className="at-serif mt-2 text-4xl font-normal text-[#F2EFE9] sm:text-5xl">
              Rotate the Archive
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {stageTabs.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition ${
                  activeCategory === cat
                    ? 'bg-[#D4B478] font-medium text-[#070709]'
                    : 'border border-[#F2EFE9]/20 text-[#F2EFE9]/70 hover:border-[#F2EFE9]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <Carousel3DStage
          products={stageProducts}
          activeCategory={activeCategory}
          reducedMotion={reducedMotion}
        />
      </section>

      {/* 3. FEATURED COLLECTION (Horizontal Scrolling Strip) */}
      <section className="border-y border-[#9C7A3F]/20 bg-[#181511] py-20">
        <div className="mx-auto flex max-w-7xl items-end justify-between px-6 pb-10">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A3F]">
              02 / Featured Collection
            </p>
            <h2 className="at-serif mt-2 text-4xl font-light text-[#D4B478] sm:text-5xl">
              The Curated Strip
            </h2>
          </div>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="hidden items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/80 transition hover:text-[#D4B478] sm:inline-flex"
          >
            View All ({allProducts.length}) <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex gap-6 overflow-x-auto px-6 pb-6">
          {allProducts.slice(0, 7).map((item, idx) => (
            <ProductCard
              key={item.id}
              product={item}
              variant="strip"
              loading={idx < 4 ? 'eager' : 'lazy'}
            />
          ))}
        </div>
      </section>

      {/* 3B. NEW ARRIVALS, BESTSELLERS, SALE & SHOP ALL */}
      <section
        id="new-arrivals"
        className="mx-auto max-w-7xl space-y-16 px-6 py-20"
      >
        {[
          {
            title: 'New Arrivals',
            tag: 'Fresh Drops',
            items: allProducts.slice(0, 8),
          },
          {
            title: 'Bestsellers',
            tag: 'Most Requested',
            items: bestsellers.slice(0, 8),
          },
          {
            title: 'Sale',
            tag: 'Archive Editions',
            items: saleProducts,
          },
        ].map((group) => (
          <div key={group.title}>
            <div className="flex items-end justify-between border-b border-[#9C7A3F]/20 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A3F]">
                  {group.tag}
                </p>
                <h2 className="at-serif mt-1 text-3xl font-light text-[#D4B478] sm:text-4xl">
                  {group.title}
                </h2>
              </div>
              <Link
                to="/collections/all"
                prefetch="intent"
                className="text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/75 hover:text-[#D4B478]"
              >
                Shop All →
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {group.items.map((item) => (
                <ProductCard
                  key={`${group.title}-${item.id}`}
                  product={item}
                  variant="grid"
                />
              ))}
            </div>
          </div>
        ))}

        <div className="text-center">
          <MagneticButton reducedMotion={reducedMotion} to="/collections/all">
            Shop All Pieces
          </MagneticButton>
        </div>
      </section>

      {/* 4. CRAFT PROCESS (Pinned 4 steps: Sketch, Cut, Stitch, Finish) */}
      <section
        ref={craftRef}
        className={
          reducedMotion
            ? 'mx-auto max-w-7xl px-6 py-24'
            : 'relative lg:h-[260vh]'
        }
      >
        <div
          className={
            reducedMotion
              ? 'space-y-12'
              : 'mx-auto flex max-w-7xl flex-col justify-center px-6 py-20 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]'
          }
        >
          <div className="mb-10 flex items-center justify-between border-b border-[#9C7A3F]/25 pb-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A3F]">
                03 / Craft Process
              </p>
              <h2 className="at-serif mt-1 text-4xl font-light text-[#D4B478]">
                Four Quiet Stages
              </h2>
            </div>

            <div className="hidden items-center gap-6 sm:flex">
              {CRAFT_STEPS.map((s, idx) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveCraftIdx(idx)}
                  className={`relative pb-2 text-xs uppercase tracking-[0.22em] transition-colors duration-700 ${
                    activeCraftIdx === idx
                      ? 'text-[#D4B478]'
                      : 'text-[#EFE8DA]/40 hover:text-[#EFE8DA]/70'
                  }`}
                >
                  {s.step} · {s.title}
                  {activeCraftIdx === idx && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#D4B478]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {reducedMotion ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {CRAFT_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="flex flex-col gap-4 rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] p-6"
                >
                  <img
                    src={s.image}
                    alt={s.title}
                    loading="lazy"
                    decoding="async"
                    className="h-56 w-full rounded-[18px] object-cover"
                  />
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#9C7A3F]">
                    {s.step} — {s.subtitle}
                  </span>
                  <h3 className="at-serif text-3xl text-[#D4B478]">
                    {s.title}
                  </h3>
                  <p className="text-sm text-[#EFE8DA]/75">{s.copy}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="text-xs uppercase tracking-[0.3em] text-[#9C7A3F]">
                  Step {activeCraft.step} — {activeCraft.subtitle}
                </span>
                <h3 className="at-serif mt-3 text-5xl font-light text-[#D4B478] transition-all duration-700 sm:text-6xl">
                  {activeCraft.title}
                </h3>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-[#EFE8DA]/80">
                  {activeCraft.copy}
                </p>

                <div className="mt-8 flex flex-wrap gap-2 sm:hidden">
                  {CRAFT_STEPS.map((s, idx) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setActiveCraftIdx(idx)}
                      className={`rounded-full border px-3 py-1 text-[11px] uppercase ${
                        activeCraftIdx === idx
                          ? 'border-[#D4B478] text-[#D4B478]'
                          : 'border-[#9C7A3F]/30 text-[#EFE8DA]/50'
                      }`}
                    >
                      {s.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-[28px] border border-[#9C7A3F]/30 bg-[#181511]">
                  <img
                    key={activeCraft.image}
                    src={activeCraft.image}
                    alt={activeCraft.title}
                    loading="lazy"
                    decoding="async"
                    className="at-img-luxury aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. BESPOKE INVITATION */}
      <section className="border-y border-[#9C7A3F]/20 bg-[#181511] py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[28px] border border-[#9C7A3F]/30">
              <img
                src={BESPOKE_EDITORIAL_IMAGE}
                alt="Arch & Thread Bespoke Atelier Fitting"
                loading="lazy"
                decoding="async"
                className="at-img-luxury aspect-[4/5] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
              04 / Private Commission
            </p>
            <h2 className="at-serif mt-4 text-4xl font-light leading-tight text-[#D4B478] sm:text-6xl">
              Tailored to your exact measure.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#EFE8DA]/75">
              Custom fits. Hand-finished details. Made to order.
            </p>
            <div className="mt-9">
              <MagneticButton reducedMotion={reducedMotion} to="/bespoke">
                Request Bespoke Fitting
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>

      {/* 6. JOURNAL TEASERS */}
      <section ref={journalRef} className="mx-auto max-w-7xl px-6 py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-[#9C7A3F]/25 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
              05 / Stories
            </p>
            <h2 className="at-serif mt-2 text-4xl font-light text-[#D4B478] sm:text-5xl">
              From the Journal
            </h2>
          </div>
          <Link
            to="/journal"
            prefetch="intent"
            className="text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/75 transition hover:text-[#D4B478]"
          >
            Read All Stories →
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {JOURNAL_ARTICLES.map((article, idx) => (
            <Link
              key={article.id}
              to="/journal"
              prefetch="intent"
              style={{
                transitionDelay: reducedMotion ? '0ms' : `${idx * 160}ms`,
              }}
              className={`group flex flex-col overflow-hidden rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] text-left transition-all duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                journalVisible
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-8 opacity-0'
              }`}
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={article.image}
                  alt={article.title}
                  loading="lazy"
                  decoding="async"
                  className="at-img-luxury h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A3F]">
                    {article.category} · {article.date}
                  </p>
                  <h3 className="at-serif mt-2 text-2xl font-light text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#EFE8DA]/70">
                    {article.excerpt}
                  </p>
                </div>
                <span className="mt-5 text-[10px] uppercase tracking-[0.22em] text-[#D4B478]">
                  {article.readTime} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

const HOME_PRODUCT_FRAGMENT = `#graphql
  fragment HomeProduct on Product {
    id
    title
    handle
    productType
    availableForSale
    featuredImage {
      id
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    selectedOrFirstAvailableVariant(
      selectedOptions: []
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      id
      availableForSale
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
    }
  }
`;

const HOME_COLLECTIONS_QUERY = `#graphql
  query HomeCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 10, sortKey: TITLE) {
      nodes {
        id
        title
        handle
        products(first: 12) {
          nodes {
            ...HomeProduct
          }
        }
      }
    }
  }
  ${HOME_PRODUCT_FRAGMENT}
`;

const HOME_PRODUCTS_QUERY = `#graphql
  query HomeProducts(
    $country: CountryCode
    $language: LanguageCode
    $sortKey: ProductSortKeys
    $reverse: Boolean
    $first: Int!
  ) @inContext(country: $country, language: $language) {
    products(first: $first, sortKey: $sortKey, reverse: $reverse) {
      nodes {
        ...HomeProduct
      }
    }
  }
  ${HOME_PRODUCT_FRAGMENT}
`;

/** @typedef {import('./+types/_index').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
