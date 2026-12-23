import {CartForm, Money} from '@shopify/hydrogen';
import {useEffect, useId, useRef, useState} from 'react';
import {Link, useFetcher} from 'react-router';
import {useAside} from './Aside';

/**
 * @param {CartSummaryProps}
 */
export function CartSummary({cart, layout, isLoggedIn = false}) {
  const {close} = useAside();
  const isPage = layout === 'page';
  const summaryId = useId();
  const discountsHeadingId = useId();
  const discountCodeInputId = useId();
  const giftCardHeadingId = useId();
  const giftCardInputId = useId();

  return (
    <div
      aria-labelledby={summaryId}
      className={
        isPage
          ? 'space-y-6 rounded-[28px] border border-[#9C7A3F]/25 bg-[#181511] p-8'
          : 'mt-4 space-y-4 border-t border-[#9C7A3F]/25 pt-4'
      }
    >
      <div className="flex items-baseline justify-between">
        <h2
          id={summaryId}
          className={
            isPage
              ? 'at-serif text-3xl font-light text-[#D4B478]'
              : 'text-xs uppercase tracking-[0.24em] text-[#9C7A3F]'
          }
        >
          Order Summary
        </h2>
        <span className="text-xs text-[#EFE8DA]/55">
          {cart?.totalQuantity ?? 0}{' '}
          {cart?.totalQuantity === 1 ? 'piece' : 'pieces'}
        </span>
      </div>

      <dl
        role="group"
        className="flex items-baseline justify-between border-y border-[#9C7A3F]/20 py-4"
      >
        <dt className="text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/75">
          Subtotal
        </dt>
        <dd className="text-xl font-semibold text-[#EFE8DA]">
          {cart?.cost?.subtotalAmount?.amount ? (
            <Money data={cart.cost.subtotalAmount} />
          ) : (
            '-'
          )}
        </dd>
      </dl>

      <CartDiscounts
        discountCodes={cart?.discountCodes}
        discountsHeadingId={discountsHeadingId}
        discountCodeInputId={discountCodeInputId}
      />

      {isPage && (
        <CartGiftCard
          giftCardCodes={cart?.appliedGiftCards}
          giftCardHeadingId={giftCardHeadingId}
          giftCardInputId={giftCardInputId}
        />
      )}

      <p className="text-[11px] leading-relaxed text-[#EFE8DA]/55">
        Shipping, taxes, and duties are calculated at Shopify Checkout.
      </p>

      <CartCheckoutActions
        checkoutUrl={cart?.checkoutUrl}
        subtotalAmount={cart?.cost?.subtotalAmount}
        isLoggedIn={isLoggedIn}
        hasItems={Boolean(cart?.totalQuantity && cart.totalQuantity > 0)}
        isPage={isPage}
        onCloseAside={close}
      />
    </div>
  );
}

function CartCheckoutActions({
  checkoutUrl,
  subtotalAmount,
  isLoggedIn,
  hasItems,
  isPage,
  onCloseAside,
}) {
  if (!hasItems || !checkoutUrl) return null;

  return (
    <>
      <div className="space-y-3 pt-1">
        <a
          href={checkoutUrl}
          target="_self"
          className="flex min-h-[46px] w-full items-center justify-center rounded-[18px] bg-[#D4B478] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#14120F] transition hover:bg-[#e3c68e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181511]"
        >
          Checkout
        </a>

        {isPage && !isLoggedIn && (
          <p className="text-center text-xs leading-relaxed text-[#EFE8DA]/65">
            Have an account?{' '}
            <a
              href="/account/login?return_to=%2Fcart"
              className="text-[#D4B478] underline underline-offset-4 transition hover:text-[#EFE8DA]"
            >
              Sign in
            </a>{' '}
            for faster checkout and order tracking.
          </p>
        )}

        {!isPage && (
          <Link
            to="/cart"
            onClick={onCloseAside}
            prefetch="intent"
            className="block text-center text-[11px] uppercase tracking-[0.22em] text-[#D4B478] underline underline-offset-4 hover:text-[#EFE8DA]"
          >
            View Full Bag
          </Link>
        )}
      </div>

      {/* Mobile sticky Checkout bar on /cart */}
      {isPage && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#9C7A3F]/35 bg-[#14120F]/95 px-4 pt-3 backdrop-blur-md lg:hidden"
          style={{paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))'}}
        >
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#9C7A3F]">
                Subtotal
              </p>
              <p className="text-base font-semibold text-[#EFE8DA]">
                {subtotalAmount?.amount ? (
                  <Money data={subtotalAmount} />
                ) : (
                  '-'
                )}
              </p>
            </div>
            <a
              href={checkoutUrl}
              target="_self"
              className="inline-flex min-h-[46px] flex-1 max-w-[220px] items-center justify-center rounded-[14px] bg-[#D4B478] px-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#14120F] transition hover:bg-[#e3c68e]"
            >
              Checkout
            </a>
          </div>
        </div>
      )}
    </>
  );
}

function CartDiscounts({
  discountCodes,
  discountsHeadingId,
  discountCodeInputId,
}) {
  const codes =
    discountCodes
      ?.filter((discount) => discount.applicable)
      ?.map(({code}) => code) || [];

  return (
    <section aria-label="Discounts" className="space-y-2.5">
      {codes.length > 0 && (
        <dl className="flex items-center justify-between text-xs">
          <dt
            id={discountsHeadingId}
            className="uppercase tracking-[0.18em] text-[#9C7A3F]"
          >
            Applied
          </dt>
          <UpdateDiscountForm>
            <div
              className="flex items-center gap-2"
              role="group"
              aria-labelledby={discountsHeadingId}
            >
              <code className="rounded bg-[#14120F] px-2 py-0.5 text-[#D4B478]">
                {codes.join(', ')}
              </code>
              <button
                type="submit"
                aria-label="Remove discount"
                className="text-[11px] text-[#EFE8DA]/60 underline hover:text-[#D4B478]"
              >
                Remove
              </button>
            </div>
          </UpdateDiscountForm>
        </dl>
      )}

      <UpdateDiscountForm discountCodes={codes}>
        <div className="flex gap-2">
          <label htmlFor={discountCodeInputId} className="sr-only">
            Discount code
          </label>
          <input
            id={discountCodeInputId}
            type="text"
            name="discountCode"
            placeholder="Discount code"
            className="flex-1 rounded-[14px] border border-[#9C7A3F]/35 bg-[#14120F] px-3.5 py-2.5 text-xs text-[#EFE8DA] placeholder:text-[#EFE8DA]/40 focus:border-[#D4B478] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Apply discount code"
            className="rounded-[14px] border border-[#9C7A3F]/60 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#D4B478] transition hover:border-[#D4B478] hover:bg-[#D4B478] hover:text-[#14120F]"
          >
            Apply
          </button>
        </div>
      </UpdateDiscountForm>
    </section>
  );
}

function UpdateDiscountForm({discountCodes, children}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.DiscountCodesUpdate}
      inputs={{discountCodes: discountCodes || []}}
    >
      {children}
    </CartForm>
  );
}

function CartGiftCard({giftCardCodes, giftCardHeadingId, giftCardInputId}) {
  const giftCardCodeInput = useRef(null);
  const removeButtonRefs = useRef(new Map());
  const previousCardIdsRef = useRef([]);
  const giftCardAddFetcher = useFetcher({key: 'gift-card-add'});
  const [removedCardIndex, setRemovedCardIndex] = useState(null);

  useEffect(() => {
    if (giftCardAddFetcher.data && giftCardCodeInput.current !== null) {
      giftCardCodeInput.current.value = '';
    }
  }, [giftCardAddFetcher.data]);

  useEffect(() => {
    const currentCardIds = giftCardCodes?.map((card) => card.id) || [];
    if (removedCardIndex !== null && giftCardCodes) {
      const focusTargetIndex = Math.min(
        removedCardIndex,
        giftCardCodes.length - 1,
      );
      const focusTargetCard = giftCardCodes[focusTargetIndex];
      const focusButton = focusTargetCard
        ? removeButtonRefs.current.get(focusTargetCard.id)
        : null;
      if (focusButton) focusButton.focus();
      else if (giftCardCodeInput.current) giftCardCodeInput.current.focus();
      setRemovedCardIndex(null);
    }
    previousCardIdsRef.current = currentCardIds;
  }, [giftCardCodes, removedCardIndex]);

  const handleRemoveClick = (cardId) => {
    const index = previousCardIdsRef.current.indexOf(cardId);
    if (index !== -1) setRemovedCardIndex(index);
  };

  return (
    <section aria-label="Gift cards" className="space-y-2.5">
      {giftCardCodes && giftCardCodes.length > 0 && (
        <dl className="space-y-1.5 text-xs">
          <dt
            id={giftCardHeadingId}
            className="uppercase tracking-[0.18em] text-[#9C7A3F]"
          >
            Applied Gift Cards
          </dt>
          {giftCardCodes.map((giftCard) => (
            <dd
              key={giftCard.id}
              className="flex items-center justify-between text-[#EFE8DA]/80"
            >
              <RemoveGiftCardForm
                giftCardId={giftCard.id}
                lastCharacters={giftCard.lastCharacters}
                onRemoveClick={() => handleRemoveClick(giftCard.id)}
                buttonRef={(el) => {
                  if (el) removeButtonRefs.current.set(giftCard.id, el);
                  else removeButtonRefs.current.delete(giftCard.id);
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <code className="rounded bg-[#14120F] px-2 py-0.5 text-[#D4B478]">
                    ***{giftCard.lastCharacters}
                  </code>
                  <Money data={giftCard.amountUsed} />
                </span>
              </RemoveGiftCardForm>
            </dd>
          ))}
        </dl>
      )}

      <AddGiftCardForm fetcherKey="gift-card-add">
        <div className="flex gap-2">
          <label htmlFor={giftCardInputId} className="sr-only">
            Gift card code
          </label>
          <input
            id={giftCardInputId}
            type="text"
            name="giftCardCode"
            placeholder="Gift card code"
            ref={giftCardCodeInput}
            className="flex-1 rounded-[14px] border border-[#9C7A3F]/35 bg-[#14120F] px-3.5 py-2.5 text-xs text-[#EFE8DA] placeholder:text-[#EFE8DA]/40 focus:border-[#D4B478] focus:outline-none"
          />
          <button
            type="submit"
            disabled={giftCardAddFetcher.state !== 'idle'}
            aria-label="Apply gift card code"
            className="rounded-[14px] border border-[#9C7A3F]/60 px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#D4B478] transition hover:border-[#D4B478] hover:bg-[#D4B478] hover:text-[#14120F]"
          >
            Apply
          </button>
        </div>
      </AddGiftCardForm>
    </section>
  );
}

function AddGiftCardForm({fetcherKey, children}) {
  return (
    <CartForm
      fetcherKey={fetcherKey}
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesAdd}
    >
      {children}
    </CartForm>
  );
}

function RemoveGiftCardForm({
  giftCardId,
  lastCharacters,
  children,
  onRemoveClick,
  buttonRef,
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.GiftCardCodesRemove}
      inputs={{giftCardCodes: [giftCardId]}}
    >
      <div className="flex w-full items-center justify-between gap-3">
        {children}
        <button
          type="submit"
          aria-label={`Remove gift card ending in ${lastCharacters}`}
          onClick={onRemoveClick}
          ref={buttonRef}
          className="text-[11px] text-[#EFE8DA]/60 underline hover:text-[#D4B478]"
        >
          Remove
        </button>
      </div>
    </CartForm>
  );
}

/**
 * @typedef {{
 *   cart: OptimisticCart<CartApiQueryFragment | null>;
 *   layout: CartLayout;
 *   isLoggedIn?: boolean;
 * }} CartSummaryProps
 */
/** @typedef {import('storefrontapi.generated').CartApiQueryFragment} CartApiQueryFragment */
/** @typedef {import('~/components/CartMain').CartLayout} CartLayout */
/** @typedef {import('@shopify/hydrogen').OptimisticCart} OptimisticCart */
