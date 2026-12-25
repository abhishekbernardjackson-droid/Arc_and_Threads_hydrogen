import {useEffect, useMemo, useRef, useState} from 'react';
import {Link, useLoaderData} from 'react-router';
import {ArrowRight} from 'lucide-react';
import {CRAFT_STEPS} from '~/lib/editorial';
import MagneticButton from '~/components/MagneticButton';
import HeroSlides from '~/components/HeroSlides';
import Carousel3DStage from '~/components/Carousel3DStage';
import ProductCard from '~/components/ProductCard';
import NewArrivalsList from '~/components/NewArrivalsList';
import BestsellersDeck from '~/components/BestsellersDeck';
import CustomerTestimonials from '~/components/CustomerTestimonials';
import {HERO_SLIDES_QUERY, parseHeroSlides} from '~/lib/heroSlides';
import {gsapScaleSwitch} from '~/lib/gsapSwitch';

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

  const [collectionsRes, curatedRes, newestRes, bestsellersRes, heroSlidesRes] =
    await Promise.all([
      storefront.query(HOME_COLLECTIONS_QUERY, {
        cache: storefront.CacheShort(),
      }),
      storefront
        .query(HOME_CURATED_COLLECTIONS_QUERY, {
          cache: storefront.CacheShort(),
        })
        .catch((error) => {
          console.error('Curated collections query failed:', error);
          return null;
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
  const bestsellersFallback = bestsellersRes?.products?.nodes ?? allProducts;

  const featuredCollection = curatedRes?.featured;
  const newArrivalsCollection = curatedRes?.newArrivals;
  const bestsellersCollection =
    curatedRes?.bestsellers?.products?.nodes?.length > 0
      ? curatedRes.bestsellers
      : curatedRes?.bestSellersAlt;

  const featuredProducts =
    featuredCollection?.products?.nodes?.length > 0
      ? featuredCollection.products.nodes
      : allProducts.slice(0, 7);

  const newArrivalsProducts =
    newArrivalsCollection?.products?.nodes?.length > 0
      ? newArrivalsCollection.products.nodes
      : allProducts.slice(0, 8);

  const bestsellersProducts =
    bestsellersCollection?.products?.nodes?.length > 0
      ? bestsellersCollection.products.nodes
      : bestsellersFallback.slice(0, 8);

  const heroSlides = parseHeroSlides(heroSlidesRes?.metaobjects?.nodes);

  return {
    collections,
    allProducts,
    featuredProducts,
    featuredHandle:
      featuredCollection?.products?.nodes?.length > 0
        ? featuredCollection.handle
        : 'all',
    newArrivalsProducts,
    newArrivalsHandle:
      newArrivalsCollection?.products?.nodes?.length > 0
        ? newArrivalsCollection.handle
        : 'all',
    bestsellersProducts,
    bestsellersHandle:
      bestsellersCollection?.products?.nodes?.length > 0
        ? bestsellersCollection.handle
        : 'all',
    heroSlides,
  };
}

export default function Homepage() {
  /** @type {LoaderReturnData} */
  const {
    collections,
    allProducts,
    featuredProducts,
    featuredHandle,
    newArrivalsProducts,
    newArrivalsHandle,
    bestsellersProducts,
    bestsellersHandle,
    heroSlides,
  } = useLoaderData();

  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All');
  const [displayedCategory, setDisplayedCategory] = useState('All');
  const [activeCraftIdx, setActiveCraftIdx] = useState(0);

  const stageRef = useRef(null);
  const stageHeadingRef = useRef(null);
  const stageCarouselRef = useRef(null);
  const craftRef = useRef(null);
  const craftContentRef = useRef(null);

  const handleCategorySwitch = (cat) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);
    gsapScaleSwitch(
      [stageHeadingRef.current, stageCarouselRef.current],
      () => setDisplayedCategory(cat),
      reducedMotion,
    );
  };

  const handleCraftSwitch = (idx) => {
    if (idx === activeCraftIdx) return;
    gsapScaleSwitch(
      craftContentRef.current,
      () => setActiveCraftIdx(idx),
      reducedMotion,
    );
  };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // GSAP ScrollTrigger scrubbed sequential animation for every element in #stage-3d
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const section = stageRef.current;
    if (!section) return;

    let ctx;
    let cancelled = false;

    (async () => {
      const [{default: gsap}, {ScrollTrigger}] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled || !stageRef.current) return;

      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const heading = section.querySelector('[data-stage-reveal="heading"]');
        const tabs = section.querySelectorAll('[data-stage-reveal="tab"]');
        const cards = section.querySelectorAll('[data-stage-reveal="card"]');
        const meta = section.querySelector('[data-stage-reveal="meta"]');
        const title = section.querySelector('[data-stage-reveal="title"]');
        const price = section.querySelector('[data-stage-reveal="price"]');
        const controls = section.querySelectorAll('[data-stage-reveal="control"]');

        gsap.set([heading, ...tabs, meta, title, price, ...controls].filter(Boolean), {
          y: 38,
          opacity: 0,
        });
        gsap.set(cards, {opacity: 0});

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 40%',
            end: 'bottom 10%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });

        // Asynchronous overlapping motion: text/controls glide upwards, images fade in
        if (heading) {
          tl.to(heading, {y: 0, opacity: 1, duration: 0.85, ease: 'power3.out'}, 0);
        }
        if (cards.length) {
          tl.to(
            cards,
            {
              opacity: 1,
              duration: 1.0,
              ease: 'power2.out',
              stagger: {each: 0.14, from: 'center'},
            },
            0.05,
          );
        }
        if (tabs.length) {
          tl.to(
            tabs,
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power3.out',
              stagger: {each: 0.09, from: 'random'},
            },
            0.1,
          );
        }
        if (meta) {
          tl.to(meta, {y: 0, opacity: 1, duration: 0.7, ease: 'power3.out'}, 0.16);
        }
        if (title) {
          tl.to(title, {y: 0, opacity: 1, duration: 0.8, ease: 'power3.out'}, 0.25);
        }
        if (price) {
          tl.to(price, {y: 0, opacity: 1, duration: 0.7, ease: 'power3.out'}, 0.34);
        }
        if (controls.length) {
          tl.to(
            controls,
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power3.out',
              stagger: {each: 0.11, from: 'edges'},
            },
            0.22,
          );
        }
      }, stageRef);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setScrollProgress(1);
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
    };

    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  const stageTabs = useMemo(
    () => [
      'All',
      ...collections
        .filter((c) => {
          const text = `${c.title || ''} ${c.handle || ''}`.toLowerCase();
          return (
            !text.includes('bestseller') &&
            !text.includes('best-seller') &&
            !text.includes('featured') &&
            !text.includes('new arrival') &&
            !text.includes('new-arrival')
          );
        })
        .map((c) => c.title),
    ],
    [collections],
  );

  const stagePunchline = useMemo(() => {
    const cat = String(displayedCategory || '').toLowerCase();
    if (cat.includes('sweatshirt')) {
      return 'Unisex zipper sweatshirts for him/her';
    }
    if (cat.includes('watch')) {
      return 'Classic watches for him/her';
    }
    if (cat.includes('shoe')) {
      return 'Where classic meets comfort';
    }
    return 'Couture · Style · Stories';
  }, [displayedCategory]);

  const stageProducts = useMemo(() => {
    if (displayedCategory === 'All') return allProducts;
    const match = collections.find((c) => c.title === displayedCategory);
    return match?.products?.nodes ?? [];
  }, [displayedCategory, allProducts, collections]);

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

      {/* 2. Interactive 3D Revolving Carousel Stage (GSAP ScrollTrigger scrubbed sequence) */}
      <section
        id="stage-3d"
        ref={stageRef}
        className="border-b border-[#9C7A3F]/25 bg-[#070709] pt-28 pb-[15px] sm:pt-36"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row">
          <div data-stage-reveal="heading">
            <h2
              ref={stageHeadingRef}
              className="at-serif text-3xl font-normal text-[#D4B478] will-change-transform sm:text-5xl"
            >
              {stagePunchline}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {stageTabs.map((cat) => (
              <button
                key={cat}
                type="button"
                data-stage-reveal="tab"
                onClick={() => handleCategorySwitch(cat)}
                className={`px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 ${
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

        <div ref={stageCarouselRef} className="will-change-transform">
          <Carousel3DStage
            products={stageProducts}
            activeCategory={displayedCategory}
            reducedMotion={reducedMotion}
          />
        </div>
      </section>

      {/* 3. FEATURED COLLECTION (Couture Fanned Deck) */}
      <section className="border-y border-[#9C7A3F]/20 bg-[#070709] py-28 sm:py-36">
        <div className="mx-auto max-w-7xl px-6 sm:px-20">
          <div className="flex items-end justify-between border-b border-[#9C7A3F]/20 pb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A3F]">
                02 / Curated Selection
              </p>
              <h2 className="at-serif mt-2 text-4xl font-light text-[#D4B478] sm:text-5xl">
                Featured Collection
              </h2>
            </div>
            <Link
              to={`/collections/${featuredHandle}`}
              prefetch="intent"
              className="hidden items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/80 transition hover:text-[#D4B478] sm:inline-flex"
            >
              View All ({featuredProducts.length}) <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <BestsellersDeck
            products={featuredProducts}
            label="Featured"
            reducedMotion={reducedMotion}
          />
        </div>
      </section>

      {/* 3B. NEW ARRIVALS (Editorial List View) & BESTSELLERS (Horizontal Card Strip) */}
      <section
        id="new-arrivals"
        className="border-b border-[#9C7A3F]/20 bg-[#070709] py-28 sm:py-36"
      >
        <div className="mx-auto max-w-7xl space-y-32 px-6 sm:space-y-40 sm:px-20">
          {/* New Arrivals — Editorial List View */}
          <div>
            <div className="flex items-end justify-between border-b border-[#9C7A3F]/20 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A3F]">
                  Fresh Drops
                </p>
                <h2 className="at-serif mt-1 text-3xl font-light text-[#D4B478] sm:text-4xl">
                  New Arrivals
                </h2>
              </div>
              <Link
                to={`/collections/${newArrivalsHandle}`}
                prefetch="intent"
                className="text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/75 hover:text-[#D4B478]"
              >
                Shop All →
              </Link>
            </div>
            <NewArrivalsList products={newArrivalsProducts} />
          </div>

          {/* Bestsellers — Horizontal Card List */}
          <div>
            <div className="flex items-end justify-between border-b border-[#9C7A3F]/20 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A3F]">
                  Most Requested
                </p>
                <h2 className="at-serif mt-1 text-3xl font-light text-[#D4B478] sm:text-4xl">
                  Bestsellers
                </h2>
              </div>
              <Link
                to={`/collections/${bestsellersHandle}`}
                prefetch="intent"
                className="text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/75 hover:text-[#D4B478]"
              >
                Shop All →
              </Link>
            </div>
            <div className="mt-8 flex gap-6 overflow-x-auto pb-4 pt-2">
              {bestsellersProducts.map((item, idx) => (
                <ProductCard
                  key={`bestseller-${item.id}`}
                  product={item}
                  variant="strip"
                  loading={idx < 4 ? 'eager' : 'lazy'}
                />
              ))}
            </div>
          </div>

          <div className="text-center">
            <MagneticButton reducedMotion={reducedMotion} to="/collections/all">
              Shop All Pieces
            </MagneticButton>
          </div>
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
                  onClick={() => handleCraftSwitch(idx)}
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
            <div
              ref={craftContentRef}
              className="grid grid-cols-1 items-center gap-12 will-change-transform lg:grid-cols-12"
            >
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
                      onClick={() => handleCraftSwitch(idx)}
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
                <div className="mx-auto max-w-[440px] overflow-hidden rounded-[28px] border border-[#9C7A3F]/30 bg-[#181511]">
                  <img
                    key={activeCraft.image}
                    src={activeCraft.image}
                    alt={activeCraft.title}
                    loading="eager"
                    decoding="async"
                    className="aspect-[4/5] w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Customer Testimonials */}
      <CustomerTestimonials />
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
    images(first: 10) {
      nodes {
        id
        url
        altText
        width
        height
      }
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

const HOME_CURATED_COLLECTIONS_QUERY = `#graphql
  query HomeCuratedCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    featured: collection(handle: "featured") {
      id
      handle
      title
      products(first: 12, sortKey: COLLECTION_DEFAULT) {
        nodes {
          ...HomeProduct
        }
      }
    }
    newArrivals: collection(handle: "new-arrivals") {
      id
      handle
      title
      products(first: 12, sortKey: COLLECTION_DEFAULT) {
        nodes {
          ...HomeProduct
        }
      }
    }
    bestsellers: collection(handle: "bestsellers") {
      id
      handle
      title
      products(first: 12, sortKey: COLLECTION_DEFAULT) {
        nodes {
          ...HomeProduct
        }
      }
    }
    bestSellersAlt: collection(handle: "best-sellers") {
      id
      handle
      title
      products(first: 12, sortKey: COLLECTION_DEFAULT) {
        nodes {
          ...HomeProduct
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
