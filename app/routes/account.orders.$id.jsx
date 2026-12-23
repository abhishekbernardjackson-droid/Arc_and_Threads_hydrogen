import {
  isRouteErrorResponse,
  Link,
  redirect,
  useLoaderData,
  useRouteError,
} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Package,
  Truck,
} from 'lucide-react';
import {CUSTOMER_ORDER_QUERY} from '~/graphql/customer-account/CustomerOrderQuery';
import {
  formatAccountDate,
  formatAccountMoney,
  getDeliveryStatusMeta,
  getPaymentStatusMeta,
} from '~/lib/account';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  return [
    {
      title: data?.order?.name
        ? `ARCH & THREAD | Order ${data.order.name}`
        : 'ARCH & THREAD | Order Details',
    },
  ];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({params, context}) {
  const {customerAccount} = context;
  await customerAccount.handleAuthStatus();

  if (!params.id) {
    return redirect('/account/orders');
  }

  let orderId;
  try {
    orderId = atob(params.id);
  } catch {
    throw new Response('Order not found', {status: 404});
  }

  const {data, errors} = await customerAccount.query(CUSTOMER_ORDER_QUERY, {
    variables: {
      orderId,
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.order) {
    throw new Response('Order not found', {status: 404});
  }

  const {order} = data;
  const lineItems = order.lineItems?.nodes ?? [];
  const discountApplications = order.discountApplications?.nodes ?? [];
  const fulfillments = order.fulfillments?.nodes ?? [];

  const firstDiscount = discountApplications[0]?.value;
  const discountValue =
    firstDiscount?.__typename === 'MoneyV2' ? firstDiscount : null;
  const discountPercentage =
    firstDiscount?.__typename === 'PricingPercentageValue'
      ? firstDiscount.percentage
      : null;

  return {
    order,
    lineItems,
    fulfillments,
    discountValue,
    discountPercentage,
  };
}

export default function OrderRoute() {
  /** @type {LoaderReturnData} */
  const {
    order,
    lineItems,
    fulfillments,
    discountValue,
    discountPercentage,
  } = useLoaderData();

  const payment = getPaymentStatusMeta(order.financialStatus);
  const rawDelivery =
    fulfillments[0]?.latestShipmentStatus ||
    fulfillments[0]?.status ||
    order.fulfillmentStatus;
  const delivery = getDeliveryStatusMeta(rawDelivery);

  const trackingEntries = fulfillments.flatMap((fulfillment) =>
    (fulfillment.trackingInformation ?? [])
      .filter((t) => t?.number || t?.url)
      .map((t) => ({
        company: t.company || 'Courier',
        number: t.number || null,
        url: t.url || null,
        status: fulfillment.latestShipmentStatus || fulfillment.status,
      })),
  );

  return (
    <div className="space-y-6">
      {/* Back link */}
      <div>
        <Link
          to="/account/orders"
          prefetch="intent"
          className="inline-flex min-h-[44px] items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#D4B478] transition hover:text-[#EFE8DA]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to orders</span>
        </Link>
      </div>

      {/* Order header */}
      <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="at-serif text-3xl font-light text-[#EFE8DA] sm:text-4xl">
              Order {order.name}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#EFE8DA]/65">
              <span>Placed on {formatAccountDate(order.processedAt)}</span>
              {order.confirmationNumber && (
                <span>· Confirmation #{order.confirmationNumber}</span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${payment.className}`}
              >
                Payment: {payment.label}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${delivery.className}`}
              >
                Delivery: {delivery.label}
              </span>
            </div>
          </div>

          {order.statusPageUrl && (
            <a
              href={order.statusPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[14px] border border-[#9C7A3F]/50 px-4 py-2.5 text-xs uppercase tracking-[0.18em] text-[#D4B478] transition hover:border-[#D4B478] hover:bg-[#D4B478]/10"
            >
              <span>Order status page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Tracking information */}
        {trackingEntries.length > 0 && (
          <div className="mt-6 border-t border-[#9C7A3F]/20 pt-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9C7A3F]">
              <Truck className="h-4 w-4 text-[#D4B478]" />
              <span>Shipment tracking</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {trackingEntries.map((entry, idx) => (
                <div
                  key={`${entry.number || entry.url}-${idx}`}
                  className="flex flex-col gap-3 rounded-[14px] border border-[#9C7A3F]/25 bg-[#14120F] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-[#EFE8DA]">
                      {entry.company}
                    </p>
                    {entry.number && (
                      <p className="mt-0.5 font-mono text-xs text-[#EFE8DA]/75">
                        Tracking #: {entry.number}
                      </p>
                    )}
                  </div>
                  {entry.url && (
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] bg-[#D4B478] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#14120F] transition hover:bg-[#e3c68e]"
                    >
                      <span>Track shipment</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main grid: Items + Summary/Address */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Line items */}
        <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6 lg:col-span-2">
          <div className="flex items-center gap-2.5 border-b border-[#9C7A3F]/20 pb-4">
            <Package className="h-4 w-4 text-[#D4B478]" />
            <h3 className="at-serif text-2xl font-light text-[#EFE8DA]">
              Items ({lineItems.length})
            </h3>
          </div>

          <ul className="divide-y divide-[#9C7A3F]/20">
            {lineItems.map((lineItem) => (
              <OrderLineItem key={lineItem.id} lineItem={lineItem} />
            ))}
          </ul>
        </div>

        {/* Right column: Payment summary + Shipping address */}
        <div className="flex flex-col gap-6">
          {/* Payment summary */}
          <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6">
            <h3 className="at-serif border-b border-[#9C7A3F]/20 pb-4 text-2xl font-light text-[#EFE8DA]">
              Payment summary
            </h3>
            <dl
              className="mt-4 space-y-3 text-sm tabular-nums"
              style={{fontFamily: "'Poppins', sans-serif"}}
            >
              <div className="flex items-center justify-between text-[#EFE8DA]/75">
                <dt>Subtotal</dt>
                <dd>{formatAccountMoney(order.subtotal)}</dd>
              </div>

              {(discountValue?.amount && Number(discountValue.amount) > 0) ||
              discountPercentage ? (
                <div className="flex items-center justify-between text-[#8ED8AE]">
                  <dt>Discounts</dt>
                  <dd>
                    {discountPercentage
                      ? `-${discountPercentage}%`
                      : `-${formatAccountMoney(discountValue)}`}
                  </dd>
                </div>
              ) : null}

              {order.totalShipping && (
                <div className="flex items-center justify-between text-[#EFE8DA]/75">
                  <dt>Shipping</dt>
                  <dd>
                    {Number(order.totalShipping.amount) === 0
                      ? 'Free'
                      : formatAccountMoney(order.totalShipping)}
                  </dd>
                </div>
              )}

              {order.totalTax && (
                <div className="flex items-center justify-between text-[#EFE8DA]/75">
                  <dt>Taxes</dt>
                  <dd>{formatAccountMoney(order.totalTax)}</dd>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[#9C7A3F]/25 pt-3 text-base font-semibold text-[#D4B478]">
                <dt>Total</dt>
                <dd>{formatAccountMoney(order.totalPrice)}</dd>
              </div>
            </dl>
          </div>

          {/* Shipping address */}
          <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6">
            <div className="flex items-center gap-2.5 border-b border-[#9C7A3F]/20 pb-4">
              <MapPin className="h-4 w-4 text-[#D4B478]" />
              <h3 className="at-serif text-2xl font-light text-[#EFE8DA]">
                Shipping address
              </h3>
            </div>

            {order.shippingAddress ? (
              <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-[#EFE8DA]/80">
                {order.shippingAddress.formatted?.length ? (
                  order.shippingAddress.formatted.map((line, i) => (
                    <p key={i} className={i === 0 ? 'font-medium text-[#EFE8DA]' : ''}>
                      {line}
                    </p>
                  ))
                ) : (
                  <>
                    {order.shippingAddress.name && (
                      <p className="font-medium text-[#EFE8DA]">
                        {order.shippingAddress.name}
                      </p>
                    )}
                    {order.shippingAddress.formattedArea && (
                      <p>{order.shippingAddress.formattedArea}</p>
                    )}
                  </>
                )}
                {order.shippingAddress.phoneNumber && (
                  <p className="pt-1 text-xs text-[#EFE8DA]/60">
                    {order.shippingAddress.phoneNumber}
                  </p>
                )}
              </address>
            ) : (
              <p className="mt-4 text-sm text-[#EFE8DA]/60">
                No shipping address recorded for this order.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * @param {{lineItem: OrderLineItemFullFragment}}
 */
function OrderLineItem({lineItem}) {
  const hasDiscount =
    lineItem.totalDiscount?.amount &&
    Number(lineItem.totalDiscount.amount) > 0;

  return (
    <li className="flex gap-4 py-4 first:pt-4 last:pb-0">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border border-[#9C7A3F]/25 bg-[#14120F]">
        {lineItem.image ? (
          <Image
            data={lineItem.image}
            width={80}
            height={80}
            sizes="80px"
            alt={lineItem.image.altText || lineItem.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#9C7A3F]/50">
            <Package className="h-6 w-6" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-start">
        <div>
          <p className="text-sm font-medium text-[#EFE8DA]">
            {lineItem.title}
          </p>
          {lineItem.variantTitle &&
            lineItem.variantTitle !== 'Default Title' && (
              <p className="mt-0.5 text-xs text-[#EFE8DA]/60">
                {lineItem.variantTitle}
              </p>
            )}
          <p className="mt-1.5 text-xs text-[#EFE8DA]/55">
            Qty {lineItem.quantity}
          </p>
        </div>

        <div
          className="text-left sm:text-right tabular-nums"
          style={{fontFamily: "'Poppins', sans-serif"}}
        >
          <p className="text-sm font-medium text-[#EFE8DA]">
            {formatAccountMoney(lineItem.price)}
          </p>
          {hasDiscount && (
            <p className="mt-0.5 text-xs text-[#8ED8AE]">
              Saved {formatAccountMoney(lineItem.totalDiscount)}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="rounded-[20px] border border-[#9C7A3F]/35 bg-[#181511] p-8 text-center">
      <h2 className="at-serif text-3xl font-light text-[#EFE8DA]">
        {is404 ? 'Order not found' : "Couldn't load order details"}
      </h2>
      <p className="mt-2 text-sm text-[#EFE8DA]/65">
        {is404
          ? 'This order could not be found under your account.'
          : error instanceof Error
            ? error.message
            : 'Please try again in a moment.'}
      </p>
      <Link
        to="/account/orders"
        className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e]"
      >
        Back to my orders
      </Link>
    </div>
  );
}

/** @typedef {import('customer-accountapi.generated').OrderLineItemFullFragment} OrderLineItemFullFragment */
/** @typedef {import('./+types/account.orders.$id').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
