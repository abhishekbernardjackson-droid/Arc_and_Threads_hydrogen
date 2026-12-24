/**
 * Shop-wide delivery, returns, and payment configuration.
 * Edit these values in one place to update the product page delivery box and accordions.
 */
export const STORE_CONFIG = {
  /** Estimated dispatch window shown in the delivery box & accordion */
  dispatchTime: 'Dispatches within 24–48 hours',

  /** Return/exchange window in days */
  returnWindowDays: 7,

  /** Short summary shown in the delivery box */
  returnSummary: '7-day easy returns & exchanges',

  /** Toggle Cash on Delivery across delivery box & payment accordion */
  codEnabled: true,

  /** Short COD label shown when codEnabled is true */
  codLabel: 'Cash on Delivery available',

  /** Optional footer contact email (shown in footer Contact block if set) */
  contactEmail: '',

  /** Optional footer contact phone (shown in footer Contact block if set) */
  contactPhone: '',

  /** Detailed copy for the Delivery & Returns accordion */
  deliveryAccordionNotes: [
    'Orders are inspected and dispatched within 24–48 business hours.',
    'Complimentary pan-India shipping on prepaid orders.',
    'Easy 7-day returns and size exchanges for unworn pieces with original tags intact.',
  ],

  /** Payment methods shown in the Payment accordion */
  paymentMethods: [
    'UPI (Google Pay, PhonePe, Paytm, BHIM)',
    'Credit & Debit Cards (Visa, Mastercard, RuPay, Amex)',
    'Net Banking across major Indian banks',
  ],
};
