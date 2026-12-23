import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
  Link,
} from 'react-router';
import favicon from '~/assets/favicon.svg';
import {
  FOOTER_QUERY,
  HEADER_QUERY,
  NAV_COLLECTIONS_QUERY,
} from '~/lib/fragments';
import tailwindStyles from '~/styles/tailwind.css?url';
import appStyles from '~/styles/app.css?url';
import coutureStyles from '~/styles/couture.css?url';
import {PageLayout} from './components/PageLayout';
import {stripCheckoutUrlIfLoggedOut} from '~/lib/redirectSafety';

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 * @type {ShouldRevalidateFunction}
 */
export const shouldRevalidate = ({formMethod, currentUrl, nextUrl}) => {
  if (formMethod && formMethod !== 'GET') return true;
  if (currentUrl.toString() === nextUrl.toString()) return true;
  return false;
};

export function links() {
  return [
    {rel: 'preconnect', href: 'https://cdn.shopify.com'},
    {rel: 'preconnect', href: 'https://shop.app'},
    {rel: 'preconnect', href: 'https://fonts.googleapis.com'},
    {
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
      crossOrigin: 'anonymous',
    },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Poppins:wght@300;400;500;600&display=swap',
    },
    {rel: 'icon', type: 'image/svg+xml', href: favicon},
  ];
}

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  const {storefront, env} = args.context;

  return {
    ...deferredData,
    ...criticalData,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

/**
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context}) {
  const {storefront} = context;

  const [header, collectionsData] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'main-menu',
      },
    }),
    storefront
      .query(NAV_COLLECTIONS_QUERY, {
        cache: storefront.CacheLong(),
      })
      .catch((error) => {
        console.error(error);
        return {collections: {nodes: []}};
      }),
  ]);

  return {
    header,
    collections: collectionsData?.collections?.nodes ?? [],
  };
}

/**
 * @param {Route.LoaderArgs}
 */
function loadDeferredData({context}) {
  const {storefront, customerAccount, cart} = context;

  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        footerMenuHandle: 'footer',
      },
    })
    .catch((error) => {
      console.error(error);
      return null;
    });

  const isLoggedIn = customerAccount.isLoggedIn();
  const cartPromise = Promise.all([cart.get(), isLoggedIn]).then(
    ([resolvedCart, loggedIn]) =>
      stripCheckoutUrlIfLoggedOut(resolvedCart, Boolean(loggedIn)),
  );

  return {
    cart: cartPromise,
    isLoggedIn,
    footer,
  };
}

/**
 * @param {{children?: React.ReactNode}}
 */
export function Layout({children}) {
  const nonce = useNonce();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta
          name="description"
          content="Arch & Thread — Couture, Style, Stories."
        />
        <link rel="stylesheet" href={tailwindStyles} />
        <link rel="stylesheet" href={appStyles} />
        <link rel="stylesheet" href={coutureStyles} />
        <Meta />
        <Links />
      </head>
      <body className="bg-[#14120F] text-[#EFE8DA] antialiased">
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  /** @type {RootLoader} */
  const data = useRouteLoaderData('root');

  if (!data) {
    return <Outlet />;
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#14120F] px-6 text-center text-[#EFE8DA]">
      <p className="text-[11px] uppercase tracking-[0.32em] text-[#9C7A3F]">
        Error {errorStatus}
      </p>
      <h1 className="at-serif mt-3 text-5xl font-light text-[#D4B478]">
        Something went awry
      </h1>
      {errorMessage && (
        <p className="mt-4 max-w-md text-xs text-[#EFE8DA]/70">
          {String(errorMessage)}
        </p>
      )}
      <Link
        to="/"
        className="at-btn-fill mt-8 rounded-[18px] border border-[#9C7A3F] px-7 py-3 text-xs uppercase tracking-[0.22em] text-[#EFE8DA]"
      >
        Return Home
      </Link>
    </div>
  );
}

/** @typedef {LoaderReturnData} RootLoader */
/** @typedef {import('react-router').ShouldRevalidateFunction} ShouldRevalidateFunction */
/** @typedef {import('./+types/root').Route} Route */
/** @typedef {ReturnType<typeof useRouteLoaderData<typeof loader>>} LoaderReturnData */
