import {useRef} from 'react';
import {
  isRouteErrorResponse,
  Link,
  useLoaderData,
  useNavigation,
  useRouteError,
  useSearchParams,
} from 'react-router';
import {getPaginationVariables, Pagination} from '@shopify/hydrogen';
import {ArrowRight, Package, Search, X} from 'lucide-react';
import {
  buildOrderSearchQuery,
  ORDER_FILTER_FIELDS,
  parseOrderFilters,
} from '~/lib/orderFilters';
import {CUSTOMER_ORDERS_QUERY} from '~/graphql/customer-account/CustomerOrdersQuery';
import {
  formatAccountDate,
  formatAccountMoney,
  getDeliveryStatusMeta,
  getPaymentStatusMeta,
} from '~/lib/account';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'ARCH & THREAD | My Orders'}];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({request, context}) {
  const {customerAccount} = context;
  await customerAccount.handleAuthStatus();

  const paginationVariables = getPaginationVariables(request, {
    pageBy: 20,
  });

  const url = new URL(request.url);
  const filters = parseOrderFilters(url.searchParams);
  const query = buildOrderSearchQuery(filters);

  const {data, errors} = await customerAccount.query(CUSTOMER_ORDERS_QUERY, {
    variables: {
      ...paginationVariables,
      query,
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw new Error('Unable to load your orders right now. Please try again.');
  }

  return {
    customer: data.customer,
    filters,
  };
}

export default function Orders() {
  /** @type {LoaderReturnData} */
  const {customer, filters} = useLoaderData();
  const {orders} = customer;
  const hasFilters = Boolean(filters.name || filters.confirmationNumber);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="at-serif text-3xl font-light text-[#EFE8DA]">
            My orders
          </h2>
          <p className="mt-1 text-sm text-[#EFE8DA]/60">
            Track shipments, view receipts, and review your order history.
          </p>
        </div>
      </div>

      <OrderSearchForm currentFilters={filters} />

      <div aria-live="polite">
        {orders?.nodes?.length ? (
          <Pagination connection={orders}>
            {({nodes, isLoading, PreviousLink, NextLink}) => (
              <div className="space-y-4">
                <PreviousLink className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] border border-[#9C7A3F]/45 bg-[#181511] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:border-[#D4B478]">
                  {isLoading ? 'Loading previous...' : '↑ Load previous orders'}
                </PreviousLink>

                <div className="space-y-3">
                  {nodes.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </div>

                <NextLink className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] border border-[#9C7A3F]/45 bg-[#181511] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:border-[#D4B478]">
                  {isLoading ? 'Loading more...' : 'Load more orders ↓'}
                </NextLink>
              </div>
            )}
          </Pagination>
        ) : (
          <EmptyOrders hasFilters={hasFilters} />
        )}
      </div>
    </div>
  );
}

/**
 * @param {{currentFilters: {name?: string; confirmationNumber?: string}}}
 */
function OrderSearchForm({currentFilters}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const isSearching =
    navigation.state !== 'idle' &&
    navigation.location?.pathname?.includes('/account/orders');
  const formRef = useRef(null);

  const hasFilters = Boolean(
    currentFilters.name || currentFilters.confirmationNumber,
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    const name = formData.get(ORDER_FILTER_FIELDS.NAME)?.toString().trim();
    const confirmationNumber = formData
      .get(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER)
      ?.toString()
      .trim();

    if (name) params.set(ORDER_FILTER_FIELDS.NAME, name);
    if (confirmationNumber) {
      params.set(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER, confirmationNumber);
    }

    setSearchParams(params);
  };

  const handleReset = () => {
    formRef.current?.reset();
    setSearchParams(new URLSearchParams());
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="rounded-[18px] border border-[#9C7A3F]/25 bg-[#181511] p-4"
      aria-label="Filter orders"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9C7A3F]" />
          <input
            type="search"
            name={ORDER_FILTER_FIELDS.NAME}
            placeholder="Order number (e.g. 1001)"
            aria-label="Order number"
            defaultValue={currentFilters.name || ''}
            className="min-h-[44px] w-full rounded-[12px] border border-[#9C7A3F]/35 bg-[#14120F] pl-10 pr-3.5 text-sm text-[#EFE8DA] placeholder:text-[#EFE8DA]/40 focus:border-[#D4B478] focus:outline-none"
          />
        </div>
        <div className="flex-1">
          <input
            type="search"
            name={ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER}
            placeholder="Confirmation number"
            aria-label="Confirmation number"
            defaultValue={currentFilters.confirmationNumber || ''}
            className="min-h-[44px] w-full rounded-[12px] border border-[#9C7A3F]/35 bg-[#14120F] px-3.5 text-sm text-[#EFE8DA] placeholder:text-[#EFE8DA]/40 focus:border-[#D4B478] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] bg-[#D4B478] px-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#14120F] transition hover:bg-[#e3c68e] disabled:opacity-60"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              disabled={isSearching}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-[12px] border border-[#9C7A3F]/45 px-3.5 text-xs uppercase tracking-[0.16em] text-[#EFE8DA]/80 transition hover:border-[#D4B478] hover:text-[#D4B478]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

/**
 * @param {{order: OrderItemFragment}}
 */
function OrderRow({order}) {
  const payment = getPaymentStatusMeta(order.financialStatus);
  const rawDelivery =
    order.fulfillments?.nodes?.[0]?.status || order.fulfillmentStatus;
  const delivery = getDeliveryStatusMeta(rawDelivery);
  const detailPath = `/account/orders/${btoa(order.id)}`;

  return (
    <article className="rounded-[18px] border border-[#9C7A3F]/30 bg-[#181511] p-5 transition hover:border-[#D4B478]/60">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <Link
              to={detailPath}
              prefetch="intent"
              className="text-base font-medium text-[#EFE8DA] transition hover:text-[#D4B478] focus:outline-none focus-visible:underline"
            >
              Order #{order.number}
            </Link>
            <span className="text-xs text-[#EFE8DA]/55">
              {formatAccountDate(order.processedAt)}
            </span>
            {order.confirmationNumber && (
              <span className="text-xs text-[#EFE8DA]/45">
                Ref: {order.confirmationNumber}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${payment.className}`}
            >
              Payment: {payment.label}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${delivery.className}`}
            >
              Delivery: {delivery.label}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#9C7A3F]/20 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
          <div className="sm:text-right">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#9C7A3F]">
              Total
            </p>
            <p
              className="text-lg font-medium tabular-nums text-[#EFE8DA]"
              style={{fontFamily: "'Poppins', sans-serif"}}
            >
              {formatAccountMoney(order.totalPrice)}
            </p>
          </div>

          <Link
            to={detailPath}
            prefetch="intent"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[#9C7A3F]/50 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:border-[#D4B478] hover:bg-[#D4B478]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]"
          >
            <span>Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * @param {{hasFilters: boolean}}
 */
function EmptyOrders({hasFilters}) {
  return (
    <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#9C7A3F]/40 bg-[#14120F] text-[#D4B478]">
        <Package className="h-5 w-5" />
      </div>
      {hasFilters ? (
        <>
          <h3 className="at-serif mt-4 text-2xl font-light text-[#EFE8DA]">
            No matching orders found
          </h3>
          <p className="mt-2 text-sm text-[#EFE8DA]/60">
            Check the order or confirmation number and try again.
          </p>
          <Link
            to="/account/orders"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[14px] border border-[#9C7A3F]/50 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-[#D4B478] transition hover:border-[#D4B478]"
          >
            Clear search
          </Link>
        </>
      ) : (
        <>
          <h3 className="at-serif mt-4 text-2xl font-light text-[#EFE8DA]">
            No orders yet
          </h3>
          <p className="mt-2 text-sm text-[#EFE8DA]/60">
            You haven&apos;t placed an order with Arch &amp; Thread yet.
          </p>
          <Link
            to="/collections/all"
            prefetch="intent"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e]"
          >
            Explore collection
          </Link>
        </>
      )}
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.data?.message || error.statusText
    : error instanceof Error
      ? error.message
      : 'Something went wrong while loading your orders.';

  return (
    <div className="rounded-[20px] border border-[#E5675D]/35 bg-[#181511] p-8 text-center">
      <h2 className="at-serif text-2xl font-light text-[#EFE8DA]">
        Couldn&apos;t load orders
      </h2>
      <p className="mt-2 text-sm text-[#EFE8DA]/70">{message}</p>
      <a
        href="/account/orders"
        className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e]"
      >
        Try again
      </a>
    </div>
  );
}

/** @typedef {import('customer-accountapi.generated').OrderItemFragment} OrderItemFragment */
/** @typedef {import('./+types/account.orders._index').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
