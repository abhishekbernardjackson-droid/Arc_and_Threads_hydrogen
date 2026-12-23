import {
  data as remixData,
  Form,
  isRouteErrorResponse,
  Link,
  NavLink,
  Outlet,
  useLoaderData,
  useNavigation,
  useRouteError,
} from 'react-router';
import {
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  User,
} from 'lucide-react';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';

export function shouldRevalidate() {
  return true;
}

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'ARCH & THREAD | Account'}];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  const {customerAccount} = context;
  await customerAccount.handleAuthStatus();

  const {data, errors} = await customerAccount.query(CUSTOMER_DETAILS_QUERY, {
    variables: {
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw new Error('Unable to load your account details. Please try again.');
  }

  return remixData(
    {customer: data.customer},
    {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    },
  );
}

const ACCOUNT_TABS = [
  {to: '/account', label: 'Overview', icon: LayoutDashboard, end: true},
  {to: '/account/orders', label: 'My orders', icon: Package, end: false},
  {to: '/account/profile', label: 'Profile', icon: User, end: false},
  {to: '/account/addresses', label: 'Addresses', icon: MapPin, end: false},
];

export default function AccountLayout() {
  /** @type {LoaderReturnData} */
  const {customer} = useLoaderData();
  const navigation = useNavigation();
  const isNavigating = navigation.state === 'loading';

  const firstName = customer?.firstName?.trim();
  const email = customer?.emailAddress?.emailAddress;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
      {/* Top greeting + Sign out */}
      <div className="flex flex-col gap-5 border-b border-[#9C7A3F]/25 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9C7A3F]">
            Atelier Account
          </p>
          <h1 className="at-serif mt-2 text-3xl font-light text-[#EFE8DA] sm:text-5xl">
            {firstName ? `Hello, ${firstName}` : 'Hello'}
          </h1>
          {email && (
            <p className="mt-1.5 text-sm text-[#EFE8DA]/65">{email}</p>
          )}
        </div>

        <Form method="POST" action="/account/logout">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[14px] border border-[#9C7A3F]/50 bg-[#181511] px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]/85 transition hover:border-[#D4B478] hover:text-[#D4B478] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </Form>
      </div>

      {/* Account navigation tabs */}
      <nav
        aria-label="Account sections"
        className="mt-6 flex gap-2 overflow-x-auto pb-2"
      >
        {ACCOUNT_TABS.map(({to, label, icon: Icon, end}) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            prefetch="intent"
            className={({isActive}) =>
              `inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[14px] border px-4 py-2.5 text-xs uppercase tracking-[0.18em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] ${
                isActive
                  ? 'border-[#D4B478] bg-[#D4B478]/15 text-[#D4B478]'
                  : 'border-[#9C7A3F]/30 bg-[#181511] text-[#EFE8DA]/75 hover:border-[#9C7A3F]/70 hover:text-[#EFE8DA]'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Route transition feedback */}
      <div
        aria-busy={isNavigating}
        className={`mt-8 transition-opacity duration-200 ${
          isNavigating ? 'opacity-60' : 'opacity-100'
        }`}
      >
        <Outlet context={{customer}} />
      </div>
    </section>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.data?.message || error.statusText || 'Unable to load account.'
    : error instanceof Error
      ? error.message
      : 'Something went wrong while loading your account.';

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-[20px] border border-[#9C7A3F]/35 bg-[#181511] p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#9C7A3F]">
          Atelier Account
        </p>
        <h1 className="at-serif mt-3 text-3xl font-light text-[#EFE8DA]">
          We couldn&apos;t load your account
        </h1>
        <p className="mt-3 text-sm text-[#EFE8DA]/70">{message}</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/account"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e]"
          >
            Try again
          </a>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] border border-[#9C7A3F]/50 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]/85 transition hover:border-[#D4B478] hover:text-[#D4B478]"
          >
            Return to store
          </Link>
        </div>
      </div>
    </section>
  );
}

/** @typedef {import('./+types/account').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
