/**
 * Shared formatting and status helpers for Arch & Thread Customer Account pages.
 */

/**
 * Formats a Shopify MoneyV2 object using Indian grouping for INR
 * and drops trailing .00 on whole numbers.
 * @param {{amount?: string | number; currencyCode?: string} | null | undefined} money
 */
export function formatAccountMoney(money) {
  if (!money || money.amount == null) return '—';
  const numeric = Number(money.amount);
  if (!Number.isFinite(numeric)) return '—';
  const currency = money.currencyCode || 'INR';
  const isWhole = Math.abs(numeric - Math.round(numeric)) < 0.005;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: isWhole ? 0 : 2,
    }).format(numeric);
  } catch {
    return `${currency} ${numeric.toFixed(isWhole ? 0 : 2)}`;
  }
}

/**
 * Formats an ISO date string into a readable date (e.g. "22 Dec 2026").
 * @param {string | null | undefined} isoDate
 */
export function formatAccountDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Maps Shopify financialStatus values to readable label + badge classes.
 * @param {string | null | undefined} status
 */
export function getPaymentStatusMeta(status) {
  const normalized = String(status || '').toUpperCase();
  switch (normalized) {
    case 'PAID':
      return {
        label: 'Paid',
        className:
          'border-[#4CAF7A]/40 bg-[#4CAF7A]/12 text-[#8ED8AE]',
      };
    case 'PARTIALLY_PAID':
      return {
        label: 'Partially paid',
        className:
          'border-[#D4B478]/45 bg-[#D4B478]/12 text-[#D4B478]',
      };
    case 'PENDING':
    case 'AUTHORIZED':
      return {
        label: normalized === 'AUTHORIZED' ? 'Authorized' : 'Pending',
        className:
          'border-[#E0A93B]/45 bg-[#E0A93B]/12 text-[#F0C86E]',
      };
    case 'REFUNDED':
    case 'PARTIALLY_REFUNDED':
      return {
        label:
          normalized === 'PARTIALLY_REFUNDED'
            ? 'Partially refunded'
            : 'Refunded',
        className:
          'border-[#9C7A3F]/45 bg-[#9C7A3F]/15 text-[#EFE8DA]/85',
      };
    case 'VOIDED':
    case 'EXPIRED':
      return {
        label: normalized === 'VOIDED' ? 'Voided' : 'Expired',
        className:
          'border-[#E5675D]/45 bg-[#E5675D]/12 text-[#F39A93]',
      };
    default:
      return {
        label: normalized ? humanizeEnum(normalized) : 'Processing',
        className:
          'border-[#9C7A3F]/35 bg-[#1E1A15] text-[#EFE8DA]/80',
      };
  }
}

/**
 * Maps Shopify fulfillmentStatus / fulfillment.status values to readable label + badge classes.
 * @param {string | null | undefined} status
 */
export function getDeliveryStatusMeta(status) {
  const normalized = String(status || '').toUpperCase();
  switch (normalized) {
    case 'SUCCESS':
    case 'FULFILLED':
    case 'DELIVERED':
      return {
        label: normalized === 'DELIVERED' ? 'Delivered' : 'Fulfilled',
        className:
          'border-[#4CAF7A]/40 bg-[#4CAF7A]/12 text-[#8ED8AE]',
      };
    case 'IN_TRANSIT':
    case 'OUT_FOR_DELIVERY':
      return {
        label:
          normalized === 'OUT_FOR_DELIVERY'
            ? 'Out for delivery'
            : 'In transit',
        className:
          'border-[#D4B478]/45 bg-[#D4B478]/12 text-[#D4B478]',
      };
    case 'PARTIALLY_FULFILLED':
    case 'IN_PROGRESS':
    case 'PENDING':
    case 'OPEN':
      return {
        label:
          normalized === 'PARTIALLY_FULFILLED'
            ? 'Partially shipped'
            : 'Preparing',
        className:
          'border-[#E0A93B]/45 bg-[#E0A93B]/12 text-[#F0C86E]',
      };
    case 'UNFULFILLED':
      return {
        label: 'Unfulfilled',
        className:
          'border-[#9C7A3F]/40 bg-[#1E1A15] text-[#EFE8DA]/80',
      };
    case 'CANCELLED':
    case 'ERROR':
    case 'FAILURE':
      return {
        label: normalized === 'CANCELLED' ? 'Cancelled' : 'Issue',
        className:
          'border-[#E5675D]/45 bg-[#E5675D]/12 text-[#F39A93]',
      };
    default:
      return {
        label: normalized ? humanizeEnum(normalized) : 'Processing',
        className:
          'border-[#9C7A3F]/35 bg-[#1E1A15] text-[#EFE8DA]/80',
      };
  }
}

/**
 * @param {string} value
 */
function humanizeEnum(value) {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
