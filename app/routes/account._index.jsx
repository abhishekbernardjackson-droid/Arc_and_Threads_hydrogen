import {
  Form,
  Link,
  useLoaderData,
  useOutletContext,
} from 'react-router';
import {
  ArrowRight,
  LogOut,
  MapPin,
  Package,
  User,
} from 'lucide-react';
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
  return [{title: 'ARCH & THREAD | Account Overview'}];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  const {customerAccount} = context;
  await customerAccount.handleAuthStatus();

  try {
    const {data, errors} = await customerAccount.query(CUSTOMER_ORDERS_QUERY, {
      variables: {
        first: 3,
        language: customerAccount.i18n.language,
      },
    });

    if (errors?.length) {
      return {
        recentOrders: [],
        ordersError: 'Could not load recent orders right now.',
      };
    }

    return {
      recentOrders: data?.customer?.orders?.nodes ?? [],
      ordersError: null,
    };
  } catch {
    return {
      recentOrders: [],
      ordersError: 'Could not load recent orders right now.',
    };
  }
}

export default function AccountOverview() {
  /** @type {LoaderReturnData} */
  const {recentOrders, ordersError} = useLoaderData();
  const {customer} = useOutletContext();

  const defaultAddress = customer?.defaultAddress;
  const fullName = [customer?.firstName, customer?.lastName]
    .filter(Boolean)
    .join(' ');
  const email = customer?.emailAddress?.emailAddress;
  const phone = customer?.phoneNumber?.phoneNumber;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Recent orders — spans 2 cols on desktop */}
      <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6 lg:col-span-2">
        <div className="flex items-center justify-between gap-4 border-b border-[#9C7A3F]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <Package className="h-4 w-4 text-[#D4B478]" />
            <h2 className="at-serif text-2xl font-light text-[#EFE8DA]">
              Recent orders
            </h2>
          </div>
          <Link
            to="/account/orders"
            prefetch="intent"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:text-[#EFE8DA]"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {ordersError ? (
          <div className="mt-5 rounded-[14px] border border-[#E5675D]/35 bg-[#E5675D]/10 p-4 text-sm text-[#F39A93]">
            {ordersError}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-base text-[#EFE8DA]">No orders yet</p>
            <p className="mt-1.5 text-sm text-[#EFE8DA]/60">
              When you place an order, it will appear here with live status and
              tracking.
            </p>
            <Link
              to="/collections/all"
              prefetch="intent"
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e]"
            >
              Explore collection
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[#9C7A3F]/20">
            {recentOrders.map((order) => {
              const payment = getPaymentStatusMeta(order.financialStatus);
              const rawDelivery =
                order.fulfillments?.nodes?.[0]?.status ||
                order.fulfillmentStatus;
              const delivery = getDeliveryStatusMeta(rawDelivery);
              const orderPath = `/account/orders/${btoa(order.id)}`;

              return (
                <li key={order.id} className="py-4 first:pt-2 last:pb-0">
                  <Link
                    to={orderPath}
                    prefetch="intent"
                    className="group flex flex-col gap-3 rounded-[14px] p-2 -mx-2 transition hover:bg-[#1E1A15] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-sm font-medium text-[#EFE8DA] group-hover:text-[#D4B478]">
                          Order #{order.number}
                        </span>
                        <span className="text-xs text-[#EFE8DA]/55">
                          {formatAccountDate(order.processedAt)}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${payment.className}`}
                        >
                          {payment.label}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${delivery.className}`}
                        >
                          {delivery.label}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span
                        className="text-base font-medium tabular-nums text-[#EFE8DA]"
                        style={{fontFamily: "'Poppins', sans-serif"}}
                      >
                        {formatAccountMoney(order.totalPrice)}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#9C7A3F] transition group-hover:translate-x-0.5 group-hover:text-[#D4B478]" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Right column: Default address + Profile quick card */}
      <div className="flex flex-col gap-6">
        {/* Default address */}
        <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6">
          <div className="flex items-center justify-between gap-3 border-b border-[#9C7A3F]/20 pb-4">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#D4B478]" />
              <h2 className="at-serif text-2xl font-light text-[#EFE8DA]">
                Default address
              </h2>
            </div>
            <Link
              to="/account/addresses"
              prefetch="intent"
              className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:text-[#EFE8DA]"
            >
              Manage
            </Link>
          </div>

          {defaultAddress ? (
            <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-[#EFE8DA]/80">
              {defaultAddress.formatted?.length ? (
                defaultAddress.formatted.map((line, index) => (
                  <p key={index}>{line}</p>
                ))
              ) : (
                <>
                  <p className="font-medium text-[#EFE8DA]">
                    {[defaultAddress.firstName, defaultAddress.lastName]
                      .filter(Boolean)
                      .join(' ')}
                  </p>
                  {defaultAddress.address1 && <p>{defaultAddress.address1}</p>}
                  {defaultAddress.address2 && <p>{defaultAddress.address2}</p>}
                  <p>
                    {[
                      defaultAddress.city,
                      defaultAddress.zoneCode,
                      defaultAddress.zip,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </>
              )}
              {defaultAddress.phoneNumber && (
                <p className="pt-1 text-xs text-[#EFE8DA]/60">
                  {defaultAddress.phoneNumber}
                </p>
              )}
            </address>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-[#EFE8DA]/65">
                No default shipping address saved yet.
              </p>
              <Link
                to="/account/addresses"
                prefetch="intent"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[14px] border border-[#9C7A3F]/50 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:border-[#D4B478] hover:bg-[#D4B478]/10"
              >
                Add an address
              </Link>
            </div>
          )}
        </div>

        {/* Profile & Sign out */}
        <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6">
          <div className="flex items-center justify-between gap-3 border-b border-[#9C7A3F]/20 pb-4">
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 text-[#D4B478]" />
              <h2 className="at-serif text-2xl font-light text-[#EFE8DA]">
                Profile
              </h2>
            </div>
            <Link
              to="/account/profile"
              prefetch="intent"
              className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:text-[#EFE8DA]"
            >
              Edit
            </Link>
          </div>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.2em] text-[#9C7A3F]">
                Name
              </dt>
              <dd className="mt-0.5 text-[#EFE8DA]">
                {fullName || 'Not set'}
              </dd>
            </div>
            {email && (
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-[#9C7A3F]">
                  Email
                </dt>
                <dd className="mt-0.5 break-all text-[#EFE8DA]/85">{email}</dd>
              </div>
            )}
            {phone && (
              <div>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-[#9C7A3F]">
                  Phone
                </dt>
                <dd className="mt-0.5 text-[#EFE8DA]/85">{phone}</dd>
              </div>
            )}
          </dl>

          <Form method="POST" action="/account/logout" className="mt-5 pt-4 border-t border-[#9C7A3F]/20">
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[14px] border border-[#9C7A3F]/45 px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]/85 transition hover:border-[#D4B478] hover:text-[#D4B478] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
}

/** @typedef {import('./+types/account._index').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
