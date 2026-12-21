import {Suspense, useState} from 'react';
import {Await, Link, NavLink, useAsyncValue} from 'react-router';
import {useAnalytics, useOptimisticCart} from '@shopify/hydrogen';
import {LayoutGrid, Search, ShoppingBag, X} from 'lucide-react';
import {useAside} from '~/components/Aside';
import BrandLogo from '~/components/BrandLogo';

const PRIMARY_NAV = [
  {to: '/', label: 'Home', end: true},
  {to: '/collections/all', label: 'Shop All'},
  {to: '/journal', label: 'Journal'},
  {to: '/bespoke', label: 'Bespoke'},
];

/**
 * @param {{
 *   header?: any;
 *   cart: Promise<any>;
 *   collections?: Array<{id: string; title: string; handle: string}>;
 * }}
 */
export function Header({cart, collections = []}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {open} = useAside();

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#9C7A3F]/25 bg-[#14120F]/90 backdrop-blur-md">
        <div className="flex w-full items-center justify-between px-3 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center">
            <Link
              to="/"
              prefetch="intent"
              onClick={closeDrawer}
              className="text-left focus:outline-none"
              aria-label="Arch & Thread Home"
            >
              <BrandLogo
                iconColor="#D4B478"
                textColor="#D4B478"
                taglineColor="#9C7A3F"
                fontFamily="'Cormorant Garamond', Georgia, serif"
              />
            </Link>
          </div>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                prefetch="intent"
                className={({isActive}) =>
                  `text-[11px] uppercase tracking-[0.22em] transition-colors duration-500 ${
                    isActive
                      ? 'text-[#D4B478]'
                      : 'text-[#EFE8DA]/75 hover:text-[#D4B478]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Search button */}
            <button
              type="button"
              onClick={() => open('search')}
              className="flex h-9 w-9 items-center justify-center rounded-[12px] border border-[#9C7A3F]/40 text-[#EFE8DA]/80 transition hover:border-[#D4B478] hover:text-[#D4B478]"
              aria-label="Search store"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Mobile-only Cart icon button */}
            <Suspense fallback={<MobileCartBadge count={null} />}>
              <Await resolve={cart}>
                <MobileCartBanner />
              </Await>
            </Suspense>

            {/* Categories drawer button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="at-btn-fill flex h-9 w-9 items-center justify-center rounded-[12px] border border-[#9C7A3F]/60 text-[#EFE8DA] sm:h-auto sm:w-auto sm:gap-2 sm:rounded-[16px] sm:px-4 sm:py-2 sm:text-[11px] sm:uppercase sm:tracking-[0.2em]"
              aria-label="Open Categories Drawer"
            >
              <LayoutGrid className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Categories</span>
            </button>
          </div>
        </div>
      </header>

      {/* Category Drawer — populated from live Shopify collections */}
      <div
        className={`fixed inset-0 z-[9999] flex justify-end transition-opacity duration-500 ${
          drawerOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={closeDrawer}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        />
        <div
          className={`relative z-10 flex h-full w-80 flex-col border-l border-[#9C7A3F]/30 bg-[#14120F] p-7 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            drawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#9C7A3F]/20 pb-4">
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#D4B478]">
              Collections
            </span>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close drawer"
              className="p-1 text-[#EFE8DA]/70 hover:text-[#D4B478]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-4 overflow-y-auto">
            {collections.map((col) => (
              <Link
                key={col.id}
                to={`/collections/${col.handle}`}
                prefetch="intent"
                onClick={closeDrawer}
                className="at-serif text-left text-2xl font-light text-[#EFE8DA] transition hover:text-[#D4B478]"
              >
                {col.title}
              </Link>
            ))}
            <Link
              to="/collections/all"
              prefetch="intent"
              onClick={closeDrawer}
              className="at-serif text-left text-2xl font-light text-[#D4B478] transition hover:text-[#EFE8DA]"
            >
              Shop All
            </Link>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-[#9C7A3F]/20 pt-6">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                prefetch="intent"
                onClick={closeDrawer}
                className="text-left text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/70 hover:text-[#D4B478]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/atelier"
              prefetch="intent"
              onClick={closeDrawer}
              className="text-left text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/70 hover:text-[#D4B478]"
            >
              Atelier Story
            </Link>
            <Link
              to="/contact"
              prefetch="intent"
              onClick={closeDrawer}
              className="text-left text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/70 hover:text-[#D4B478]"
            >
              Contact &amp; Stores
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

function MobileCartBanner() {
  const originalCart = useAsyncValue();
  const cart = useOptimisticCart(originalCart);
  return <MobileCartBadge count={cart?.totalQuantity ?? 0} />;
}

function MobileCartBadge({count}) {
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
      className="relative flex h-9 w-9 items-center justify-center rounded-[12px] border border-[#D4B478]/60 bg-white text-[#14120F] transition hover:bg-[#D4B478] sm:hidden"
      aria-label={`Cart with ${count ?? 0} items`}
    >
      <ShoppingBag className="h-4 w-4" />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4B478] px-1 text-[9px] font-semibold text-[#14120F] ring-2 ring-[#14120F]">
          {count}
        </span>
      )}
    </button>
  );
}
