import {useFetcher} from 'react-router';
import {Banknote, RotateCcw, Truck} from 'lucide-react';
import {STORE_CONFIG} from '~/config/storeConfig';

/**
 * Delivery & serviceability box.
 * Submits pincode checks to the product route's server action (returns "Not connected yet"
 * until Shiprocket serviceability API is wired). Never invents delivery dates.
 */
export default function DeliveryBox() {
  const fetcher = useFetcher();
  const isChecking = fetcher.state !== 'idle';
  const result = fetcher.data?.intent === 'check-pincode' ? fetcher.data : null;

  return (
    <section
      aria-label="Delivery and returns"
      className="mt-8 rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-5"
    >
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D4B478]">
        Delivery &amp; Serviceability
      </p>

      <fetcher.Form method="post" className="mt-3.5 flex gap-2.5">
        <input type="hidden" name="intent" value="check-pincode" />
        <label htmlFor="pdp-pincode" className="sr-only">
          Enter 6-digit delivery pincode
        </label>
        <input
          id="pdp-pincode"
          name="pincode"
          type="text"
          inputMode="numeric"
          pattern="\d{6}"
          maxLength={6}
          placeholder="Enter 6-digit pincode"
          className="min-h-[46px] flex-1 rounded-[12px] border border-[#9C7A3F]/40 bg-[#14120F] px-4 text-[15px] text-[#EFE8DA] placeholder:text-[#EFE8DA]/50 focus:border-[#D4B478] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isChecking}
          className="min-h-[46px] rounded-[12px] border border-[#D4B478] px-5 text-xs font-medium uppercase tracking-[0.18em] text-[#D4B478] transition hover:bg-[#D4B478] hover:text-[#14120F] disabled:opacity-50"
        >
          {isChecking ? 'Checking' : 'Check'}
        </button>
      </fetcher.Form>

      {result && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-2.5 text-[15px] ${
            result.status === 'invalid' ? 'text-amber-300' : 'text-[#C9B796]'
          }`}
        >
          {result.pincode ? `Pincode ${result.pincode}: ` : ''}
          {result.message}
        </p>
      )}

      <ul className="mt-4 space-y-2.5 border-t border-[#9C7A3F]/20 pt-4 text-[15px] text-[#EFE8DA]/85">
        <li className="flex items-start gap-3">
          <Truck
            className="mt-0.5 h-4 w-4 shrink-0 text-[#D4B478]"
            aria-hidden="true"
          />
          <span>{STORE_CONFIG.dispatchTime}</span>
        </li>
        <li className="flex items-start gap-3">
          <Banknote
            className="mt-0.5 h-4 w-4 shrink-0 text-[#D4B478]"
            aria-hidden="true"
          />
          <span>
            {STORE_CONFIG.codEnabled
              ? STORE_CONFIG.codLabel
              : 'Prepaid orders only'}
          </span>
        </li>
        <li className="flex items-start gap-3">
          <RotateCcw
            className="mt-0.5 h-4 w-4 shrink-0 text-[#D4B478]"
            aria-hidden="true"
          />
          <span>{STORE_CONFIG.returnSummary}</span>
        </li>
      </ul>
    </section>
  );
}
