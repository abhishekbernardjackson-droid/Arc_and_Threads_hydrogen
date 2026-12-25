import {Await, Link, useAsyncValue} from 'react-router';
import {Suspense, useCallback, useEffect, useId, useRef, useState} from 'react';
import {useAnalytics, useOptimisticCart} from '@shopify/hydrogen';
import {ShoppingBag} from 'lucide-react';
import {Aside, useAside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header} from '~/components/Header';
import {CartMain} from '~/components/CartMain';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';
import IntroLoader from '~/components/IntroLoader';
import CustomCursor from '~/components/CustomCursor';
import GlobalMotion from '~/components/GlobalMotion';

/**
 * @param {PageLayoutProps}
 */
export function PageLayout({
  cart,
  children = null,
  collections = [],
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
}) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const mainRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);

    if (!mq.matches && !window.sessionStorage.getItem('at_intro_seen')) {
      setShowLoader(true);
    }

    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
    try {
      window.sessionStorage.setItem('at_intro_seen', '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <Aside.Provider>
      <div className="at-couture-root min-h-screen bg-[#14120F] text-[#EFE8DA]">
        {showLoader && (
          <IntroLoader
            reducedMotion={reducedMotion}
            onComplete={handleLoaderComplete}
          />
        )}
        <CustomCursor reducedMotion={reducedMotion} />

        <CartAside cart={cart} isLoggedIn={isLoggedIn} />
        <SearchAside />

        <Header
          header={header}
          cart={cart}
          collections={collections}
          isLoggedIn={isLoggedIn}
        />

        <main ref={mainRef}>{children}</main>
        <GlobalMotion mainRef={mainRef} reducedMotion={reducedMotion} />

        <Footer
          footer={footer}
          header={header}
          publicStoreDomain={publicStoreDomain}
          reducedMotion={reducedMotion}
        />

        {/* Global Floating Cart Button (Bottom Right on Desktop) */}
        <Suspense fallback={<FloatingCartButton count={0} />}>
          <Await resolve={cart}>
            <FloatingCartBanner />
          </Await>
        </Suspense>
      </div>
    </Aside.Provider>
  );
}

function FloatingCartBanner() {
  const originalCart = useAsyncValue();
  const cart = useOptimisticCart(originalCart);
  return <FloatingCartButton count={cart?.totalQuantity ?? 0} />;
}

function FloatingCartButton({count}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <button
      type="button"
      onClick={() => {
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        });
      }}
      aria-label={`Cart with ${count} items`}
      className="fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full border border-[#D4B478]/60 bg-white px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#14120F] shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition duration-300 hover:scale-105 hover:bg-[#D4B478] sm:flex"
    >
      <ShoppingBag className="h-4 w-4" />
      <span>Cart</span>
      <span className="ml-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#14120F] px-1.5 text-[10px] font-semibold text-white">
        {count}
      </span>
    </button>
  );
}

/**
 * @param {{cart: PageLayoutProps['cart']; isLoggedIn: PageLayoutProps['isLoggedIn']}}
 */
function CartAside({cart, isLoggedIn}) {
  return (
    <Aside type="cart" heading="ATELIER BAG">
      <Suspense fallback={<p className="p-4 text-xs text-[#EFE8DA]/60">Loading bag...</p>}>
        <Await resolve={cart}>
          {(resolvedCart) => (
            <Suspense
              fallback={
                <CartMain
                  cart={resolvedCart}
                  layout="aside"
                  isLoggedIn={false}
                />
              }
            >
              <Await
                resolve={isLoggedIn}
                errorElement={
                  <CartMain
                    cart={resolvedCart}
                    layout="aside"
                    isLoggedIn={false}
                  />
                }
              >
                {(loggedIn) => (
                  <CartMain
                    cart={resolvedCart}
                    layout="aside"
                    isLoggedIn={Boolean(loggedIn)}
                  />
                )}
              </Await>
            </Suspense>
          )}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Aside type="search" heading="SEARCH ARCHIVE">
      <div className="predictive-search p-2">
        <SearchFormPredictive>
          {({fetchResults, goToSearch, inputRef}) => (
            <div className="flex gap-2">
              <input
                name="q"
                onChange={fetchResults}
                onFocus={fetchResults}
                placeholder="Search archive..."
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
                className="flex-1 rounded-[14px] border border-[#9C7A3F]/40 bg-[#181511] px-3.5 py-2 text-xs text-[#EFE8DA] placeholder:text-[#EFE8DA]/40 focus:border-[#D4B478] focus:outline-none"
              />
              <button
                type="button"
                onClick={goToSearch}
                className="at-btn-fill rounded-[14px] border border-[#9C7A3F] px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-[#EFE8DA]"
              >
                Go
              </button>
            </div>
          )}
        </SearchFormPredictive>

        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {articles, collections, pages, products, queries} = items;

            if (state === 'loading' && term.current) {
              return (
                <div className="mt-4 text-xs text-[#EFE8DA]/60">
                  Searching...
                </div>
              );
            }

            if (!total) {
              return <SearchResultsPredictive.Empty term={term} />;
            }

            return (
              <div className="mt-4 space-y-4">
                <SearchResultsPredictive.Queries
                  queries={queries}
                  queriesDatalistId={queriesDatalistId}
                />
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Collections
                  collections={collections}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Pages
                  pages={pages}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Articles
                  articles={articles}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current && total ? (
                  <Link
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                    className="inline-block text-xs uppercase tracking-[0.18em] text-[#D4B478] hover:underline"
                  >
                    View all results for &ldquo;{term.current}&rdquo; →
                  </Link>
                ) : null}
              </div>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}

/**
 * @typedef {Object} PageLayoutProps
 * @property {Promise<CartApiQueryFragment|null>} cart
 * @property {Array<{id: string; title: string; handle: string}>} [collections]
 * @property {Promise<FooterQuery|null>} footer
 * @property {HeaderQuery} header
 * @property {Promise<boolean>} isLoggedIn
 * @property {string} publicStoreDomain
 * @property {React.ReactNode} [children]
 */

/** @typedef {import('storefrontapi.generated').CartApiQueryFragment} CartApiQueryFragment */
/** @typedef {import('storefrontapi.generated').FooterQuery} FooterQuery */
/** @typedef {import('storefrontapi.generated').HeaderQuery} HeaderQuery */
