import {useEffect, useState} from 'react';
import {Money} from '@shopify/hydrogen';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';

/**
 * Mobile-only sticky bottom bar. Appears via IntersectionObserver only after
 * the primary Add to bag button scrolls out of view. Respects safe-area insets.
 */
export default function StickyMobileBar({
  targetRef,
  productTitle,
  selectedVariant,
  needsSizeSelection = false,
}) {
  const [visible, setVisible] = useState(false);
  const {open} = useAside();

  useEffect(() => {
    const el = targetRef?.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar only when the primary CTA has scrolled above/out of the viewport
        setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      {threshold: 0},
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [targetRef]);

  const isAvailable = Boolean(selectedVariant?.availableForSale);
  const canAdd = Boolean(selectedVariant?.id) && isAvailable && !needsSizeSelection;
  const price = selectedVariant?.price;

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#9C7A3F]/40 bg-[#14120F]/95 px-4 pt-3 backdrop-blur-md transition-transform duration-300 motion-reduce:transition-none lg:hidden ${
        visible
          ? 'translate-y-0'
          : 'pointer-events-none translate-y-full'
      }`}
      style={{paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))'}}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="at-serif truncate text-lg font-light text-[#EFE8DA]">
            {productTitle}
          </p>
          {price && (
            <p className="at-sans text-base font-semibold text-[#D4B478]">
              <Money withoutTrailingZeros data={price} />
            </p>
          )}
        </div>

        <div className="shrink-0">
          <AddToCartButton
            disabled={!canAdd || !visible}
            onClick={() => {
              if (canAdd) open('cart');
            }}
            lines={
              canAdd && selectedVariant
                ? [
                    {
                      merchandiseId: selectedVariant.id,
                      quantity: 1,
                      selectedVariant,
                    },
                  ]
                : []
            }
          >
            <span
              className={`inline-flex min-h-[46px] items-center justify-center rounded-[12px] px-5 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                canAdd
                  ? 'bg-[#D4B478] text-[#14120F] hover:bg-[#E2C68F]'
                  : 'cursor-not-allowed border border-[#EFE8DA]/20 bg-[#221F1A] text-[#EFE8DA]/60'
              }`}
            >
              {needsSizeSelection
                ? 'Select a size'
                : isAvailable
                  ? 'Add to bag'
                  : 'Sold out'}
            </span>
          </AddToCartButton>
        </div>
      </div>
    </div>
  );
}
