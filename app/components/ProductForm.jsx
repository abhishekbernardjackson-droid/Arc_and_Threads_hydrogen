import {useEffect, useState} from 'react';
import {Link, useSearchParams} from 'react-router';
import {Check, Heart, Minus, Plus, Ruler, Share2} from 'lucide-react';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';

const COLOR_FALLBACK_MAP = {
  beige: '#D8C7A8',
  sand: '#D4C2A3',
  cream: '#EFE8DA',
  ivory: '#F5F0E6',
  ecru: '#E6DEC8',
  white: '#F4F3EF',
  black: '#1A1A1A',
  obsidian: '#14120F',
  charcoal: '#363638',
  grey: '#7A7A7C',
  gray: '#7A7A7C',
  burgundy: '#6B1F2E',
  wine: '#5E1B28',
  maroon: '#5A1A22',
  purple: '#4E315E',
  plum: '#542D52',
  navy: '#1D2942',
  blue: '#2C4A7A',
  olive: '#565E3F',
  green: '#2E4A36',
  brown: '#5C4033',
  tan: '#B88E65',
  gold: '#D4B478',
  silver: '#BFC2C7',
};

const STANDARD_SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

function resolveSwatchColor(name, swatchColor) {
  if (swatchColor) return swatchColor;
  const key = String(name || '')
    .trim()
    .toLowerCase();
  if (COLOR_FALLBACK_MAP[key]) return COLOR_FALLBACK_MAP[key];
  for (const [token, hex] of Object.entries(COLOR_FALLBACK_MAP)) {
    if (key.includes(token)) return hex;
  }
  return '#8A7960';
}

function isColorOption(optionName) {
  const n = String(optionName || '').trim().toLowerCase();
  return n === 'color' || n === 'colour';
}

function isSizeOption(optionName) {
  return /^sizes?$/i.test(String(optionName || '').trim());
}

function parseNumericSize(name) {
  const match = String(name || '')
    .trim()
    .match(/^(?:(?:uk|us|eu)\s*)?(\d+(?:\.\d+)?)\s*(?:mm|cm|in)?$/i);
  return match ? Number(match[1]) : null;
}

/**
 * Sorts size chips: XXS, XS, S, M, L, XL, XXL, XXXL first,
 * then numeric ascending, then original Shopify order for anything else.
 */
function sortSizeOptionValues(optionValues) {
  return optionValues
    .map((val, originalIdx) => {
      const upper = String(val.name || '').trim().toUpperCase();
      const stdIdx = STANDARD_SIZE_ORDER.indexOf(upper);
      const numVal = stdIdx === -1 ? parseNumericSize(val.name) : null;
      return {val, originalIdx, stdIdx, numVal};
    })
    .sort((a, b) => {
      const groupA = a.stdIdx !== -1 ? 0 : a.numVal !== null ? 1 : 2;
      const groupB = b.stdIdx !== -1 ? 0 : b.numVal !== null ? 1 : 2;
      if (groupA !== groupB) return groupA - groupB;
      if (groupA === 0) return a.stdIdx - b.stdIdx;
      if (groupA === 1) return a.numVal - b.numVal;
      return a.originalIdx - b.originalIdx;
    })
    .map((entry) => entry.val);
}

/**
 * Finds the variant matching a candidate option value combined with the
 * currently selected other options.
 */
function findMatchingVariant(variants, optionName, optionValue, activeOtherOptions) {
  return variants.find((v) => {
    const hasTarget = v.selectedOptions?.some(
      (so) =>
        so.name.toLowerCase() === optionName.toLowerCase() &&
        so.value.toLowerCase() === optionValue.toLowerCase(),
    );
    if (!hasTarget) return false;
    return Object.entries(activeOtherOptions).every(([otherName, otherVal]) => {
      if (otherName.toLowerCase() === optionName.toLowerCase() || !otherVal) {
        return true;
      }
      return v.selectedOptions?.some(
        (so) =>
          so.name.toLowerCase() === otherName.toLowerCase() &&
          so.value.toLowerCase() === otherVal.toLowerCase(),
      );
    });
  });
}

/**
 * @param {{
 *   productId?: string;
 *   productTitle?: string;
 *   productOptions: MappedProductOptions[];
 *   variants?: Array<any>;
 *   selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
 *   selectedSizeValue?: string | null;
 *   activeNonSizeOptions?: Record<string, string>;
 *   needsSizeSelection?: boolean;
 *   onOpenSizeGuide?: () => void;
 *   hasSizeGuide?: boolean;
 *   addToBagRef?: React.RefObject<HTMLDivElement>;
 * }}
 */
export function ProductForm({
  productId,
  productTitle = '',
  productOptions,
  variants = [],
  selectedVariant,
  selectedSizeValue = null,
  activeNonSizeOptions = {},
  needsSizeSelection = false,
  onOpenSizeGuide,
  hasSizeGuide = false,
  addToBagRef,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const {open} = useAside();

  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const isAvailable = Boolean(selectedVariant?.availableForSale);
  const canAddToBag = Boolean(selectedVariant?.id) && isAvailable && !needsSizeSelection;

  const qtyAvailable =
    typeof selectedVariant?.quantityAvailable === 'number'
      ? selectedVariant.quantityAvailable
      : null;
  const isLowStock =
    !needsSizeSelection &&
    isAvailable &&
    qtyAvailable !== null &&
    qtyAvailable > 0 &&
    qtyAvailable <= 5;

  // Hydrate wishlist state from localStorage client-side
  useEffect(() => {
    if (!productId || typeof window === 'undefined') return;
    try {
      const saved = JSON.parse(
        window.localStorage.getItem('at_wishlist') || '[]',
      );
      setWishlisted(Array.isArray(saved) && saved.includes(productId));
    } catch {
      // ignore storage errors
    }
  }, [productId]);

  const toggleWishlist = () => {
    if (!productId || typeof window === 'undefined') return;
    setWishlisted((prev) => {
      const next = !prev;
      try {
        const saved = JSON.parse(
          window.localStorage.getItem('at_wishlist') || '[]',
        );
        const list = Array.isArray(saved) ? saved : [];
        const updated = next
          ? Array.from(new Set([...list, productId]))
          : list.filter((id) => id !== productId);
        window.localStorage.setItem('at_wishlist', JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: productTitle || 'Arch & Thread',
          url: shareUrl,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
      }
    } catch {
      // user cancelled share sheet
    }
  };

  const updateUrlOption = (optionName, optionValue, sizeOptionNameToCheck) => {
    const next = new URLSearchParams(searchParams);
    // Remove any existing case-variant of this param key before setting
    for (const k of Array.from(next.keys())) {
      if (k.toLowerCase() === optionName.toLowerCase()) {
        next.delete(k);
      }
    }
    next.set(optionName, optionValue);

    // If changing Color and the currently selected Size is sold out in the new Color, clear Size
    if (sizeOptionNameToCheck && selectedSizeValue && variants.length > 0) {
      const nextOther = {...activeNonSizeOptions, [optionName]: optionValue};
      const match = findMatchingVariant(
        variants,
        sizeOptionNameToCheck,
        selectedSizeValue,
        nextOther,
      );
      if (!match || !match.availableForSale) {
        for (const k of Array.from(next.keys())) {
          if (k.toLowerCase() === sizeOptionNameToCheck.toLowerCase()) {
            next.delete(k);
          }
        }
      }
    }

    setSearchParams(next, {replace: true, preventScrollReset: true});
  };

  // Sort options so Color comes before Size, matching page order (5 -> 6)
  const orderedOptions = [...productOptions].sort((a, b) => {
    const rank = (opt) =>
      isColorOption(opt.name) ? 0 : isSizeOption(opt.name) ? 1 : 2;
    return rank(a) - rank(b);
  });

  const sizeOptObj = orderedOptions.find((o) => isSizeOption(o.name)) ?? null;

  return (
    <div className="mt-6 space-y-6">
      {/* 5 & 6. Colour Swatches & Size Chips */}
      {orderedOptions.map((option) => {
        // Ignore Shopify's default "Title" / "Default Title" option
        if (
          option.name === 'Title' &&
          option.optionValues.length === 1 &&
          option.optionValues[0]?.name === 'Default Title'
        ) {
          return null;
        }

        const colorOpt = isColorOption(option.name);
        const sizeOpt = isSizeOption(option.name);
        const values = sizeOpt
          ? sortSizeOptionValues(option.optionValues)
          : option.optionValues;

        const isSingleStaticSize = sizeOpt && values.length === 1;
        const activeLabelValue = sizeOpt
          ? selectedSizeValue || ''
          : activeNonSizeOptions[option.name] ||
            option.optionValues.find((v) => v.selected)?.name ||
            '';

        return (
          <div key={option.name}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[15px] text-[#EFE8DA]/80">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#C9B796]">
                  {colorOpt ? 'Colour' : option.name}:
                </span>{' '}
                <span className="font-medium text-[#EFE8DA]">
                  {activeLabelValue ||
                    (sizeOpt ? 'Select a size' : '')}
                </span>
              </p>

              {/* Show "Size guide" link ONLY if custom.size_chart is non-empty */}
              {sizeOpt && hasSizeGuide && (
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#D4B478] underline underline-offset-4 transition hover:text-[#EFE8DA]"
                  aria-label="Open size guide"
                >
                  <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Size guide</span>
                </button>
              )}
            </div>

            {colorOpt ? (
              /* 5. Round Colour Swatches */
              <div
                className="mt-2.5 flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Select colour"
              >
                {values.map((value) => {
                  const {
                    name,
                    handle,
                    variantUriQuery,
                    available,
                    exists,
                    isDifferentProduct,
                    swatch,
                  } = value;

                  const isSelected =
                    activeLabelValue.toLowerCase() === name.toLowerCase();

                  // Check if any variant in this colour is available for sale
                  const colourHasStock =
                    variants.length > 0
                      ? variants.some(
                          (v) =>
                            v.availableForSale &&
                            v.selectedOptions?.some(
                              (so) =>
                                so.name.toLowerCase() ===
                                  option.name.toLowerCase() &&
                                so.value.toLowerCase() === name.toLowerCase(),
                            ),
                        )
                      : available;

                  const swatchImg = swatch?.image?.previewImage?.url;
                  const bgColor = resolveSwatchColor(name, swatch?.color);
                  const ariaLabel = `Colour ${name}, ${colourHasStock ? 'in stock' : 'sold out'}`;

                  const circle = (
                    <span
                      className={`relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border transition ${
                        isSelected
                          ? 'border-[#D4B478] ring-2 ring-[#D4B478] ring-offset-2 ring-offset-[#14120F]'
                          : 'border-[#EFE8DA]/30 hover:border-[#D4B478]'
                      } ${!colourHasStock ? 'opacity-35' : ''}`}
                      style={{backgroundColor: bgColor}}
                    >
                      {swatchImg && (
                        <img
                          src={swatchImg}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      )}
                      {!colourHasStock && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 m-auto h-[1.5px] w-9 -rotate-45 bg-[#EFE8DA]/80"
                        />
                      )}
                    </span>
                  );

                  if (isDifferentProduct) {
                    return (
                      <Link
                        key={option.name + name}
                        to={`/products/${handle}?${variantUriQuery}`}
                        prefetch="intent"
                        preventScrollReset
                        replace
                        aria-label={ariaLabel}
                        aria-current={isSelected ? 'true' : undefined}
                        className="flex h-11 w-11 items-center justify-center rounded-full"
                      >
                        {circle}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={option.name + name}
                      type="button"
                      disabled={!exists}
                      aria-label={ariaLabel}
                      aria-pressed={isSelected}
                      onClick={() =>
                        updateUrlOption(option.name, name, sizeOptObj?.name)
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-full disabled:cursor-not-allowed"
                    >
                      {circle}
                    </button>
                  );
                })}
              </div>
            ) : isSingleStaticSize ? (
              /* Single "One Size" static chip */
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                <span
                  className="inline-flex min-h-[44px] min-w-[52px] items-center justify-center rounded-[12px] border border-[#D4B478] bg-[#D4B478]/15 px-4 py-2 text-[15px] font-medium uppercase tracking-wider text-[#EFE8DA]"
                  aria-label={`Size ${values[0].name}, ${isAvailable ? 'in stock' : 'sold out'}`}
                >
                  {values[0].name}
                </span>
              </div>
            ) : (
              /* 6. Size / Other Option Chips */
              <div
                className="mt-2.5 flex flex-wrap gap-2.5"
                role="group"
                aria-label={`Select ${option.name}`}
              >
                {values.map((value) => {
                  const {
                    name,
                    handle,
                    variantUriQuery,
                    available,
                    exists,
                    isDifferentProduct,
                  } = value;

                  const matchingVariant =
                    variants.length > 0
                      ? findMatchingVariant(
                          variants,
                          option.name,
                          name,
                          sizeOpt
                            ? activeNonSizeOptions
                            : {
                                ...activeNonSizeOptions,
                                ...(sizeOptObj && selectedSizeValue
                                  ? {[sizeOptObj.name]: selectedSizeValue}
                                  : {}),
                              },
                        )
                      : null;

                  const isOptionAvailable =
                    variants.length > 0
                      ? Boolean(matchingVariant?.availableForSale)
                      : available;

                  const isSelected = sizeOpt
                    ? Boolean(
                        selectedSizeValue &&
                          selectedSizeValue.toLowerCase() ===
                            name.toLowerCase(),
                      )
                    : activeLabelValue.toLowerCase() === name.toLowerCase();

                  const isSoldOutChip = !isOptionAvailable;
                  const labelPrefix = sizeOpt ? 'Size' : option.name;
                  const ariaLabel = `${labelPrefix} ${name}, ${
                    isSoldOutChip ? 'sold out' : 'in stock'
                  }`;

                  const chipClass = `inline-flex min-h-[44px] min-w-[52px] items-center justify-center rounded-[12px] border px-4 py-2 text-[15px] uppercase tracking-wider transition ${
                    isSelected && !isSoldOutChip
                      ? 'border-[#D4B478] bg-[#D4B478] font-semibold text-[#14120F]'
                      : isSoldOutChip
                        ? 'cursor-not-allowed border-[#EFE8DA]/15 bg-[#181511]/60 text-[#EFE8DA]/40 line-through opacity-50'
                        : 'border-[#9C7A3F]/45 bg-[#181511] text-[#EFE8DA] hover:border-[#D4B478]'
                  }`;

                  if (isDifferentProduct && !isSoldOutChip) {
                    return (
                      <Link
                        key={option.name + name}
                        to={`/products/${handle}?${variantUriQuery}`}
                        prefetch="intent"
                        preventScrollReset
                        replace
                        aria-label={ariaLabel}
                        aria-current={isSelected ? 'true' : undefined}
                        className={chipClass}
                      >
                        {name}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={option.name + name}
                      type="button"
                      disabled={isSoldOutChip || !exists}
                      aria-label={ariaLabel}
                      aria-pressed={isSelected}
                      onClick={() => updateUrlOption(option.name, name)}
                      className={chipClass}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* 7. Availability Line driven by SELECTED variant */}
      <div
        className="flex items-center gap-2.5 pt-1"
        role="status"
        aria-live="polite"
      >
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 rounded-full ${
            needsSizeSelection
              ? 'bg-[#D4B478]/60'
              : !isAvailable
                ? 'bg-[#EFE8DA]/40'
                : isLowStock
                  ? 'bg-[#D4B478]'
                  : 'bg-emerald-400'
          }`}
        />
        <p
          className={`text-[15px] font-medium ${
            needsSizeSelection
              ? 'text-[#C9B796]'
              : !isAvailable
                ? 'text-[#EFE8DA]/70'
                : isLowStock
                  ? 'text-[#D4B478]'
                  : 'text-[#EFE8DA]'
          }`}
        >
          {needsSizeSelection
            ? 'Select a size to check availability'
            : !isAvailable
              ? 'Sold out'
              : isLowStock
                ? `Only ${qtyAvailable} left`
                : 'In stock · ready to dispatch'}
        </p>
      </div>

      {/* 8. Actions: Quantity Stepper + Filled Gold Add to Bag + Wishlist + Share */}
      <div ref={addToBagRef} className="space-y-3 pt-1">
        <div className="flex flex-wrap items-stretch gap-3">
          {/* Quantity Stepper (>= 44px touch targets) */}
          <div
            className="inline-flex min-h-[52px] items-center rounded-[14px] border border-[#9C7A3F]/45 bg-[#181511]"
            role="group"
            aria-label="Quantity"
          >
            <button
              type="button"
              disabled={!canAddToBag || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-[50px] w-11 items-center justify-center text-[#D4B478] transition hover:text-[#EFE8DA] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span
              className="min-w-[32px] text-center text-[15px] font-medium text-[#EFE8DA]"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              disabled={!canAddToBag}
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Increase quantity"
              className="flex h-[50px] w-11 items-center justify-center text-[#D4B478] transition hover:text-[#EFE8DA] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Primary Filled Gold Add to Bag Button (reuses template AddToCartButton) */}
          <div className="min-w-[180px] flex-1">
            <AddToCartButton
              className="w-full"
              disabled={!canAddToBag}
              onClick={() => {
                if (canAddToBag) open('cart');
              }}
              lines={
                canAddToBag && selectedVariant
                  ? [
                      {
                        merchandiseId: selectedVariant.id,
                        quantity,
                        selectedVariant,
                      },
                    ]
                  : []
              }
            >
              <span
                className={`flex min-h-[52px] w-full items-center justify-center rounded-[14px] px-6 text-sm font-semibold uppercase tracking-[0.2em] transition ${
                  canAddToBag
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

          {/* Wishlist & Share Icon Buttons (>= 44px) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={
                wishlisted ? 'Remove from wishlist' : 'Add to wishlist'
              }
              aria-pressed={wishlisted}
              className={`flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border transition ${
                wishlisted
                  ? 'border-[#D4B478] bg-[#D4B478]/15 text-[#D4B478]'
                  : 'border-[#9C7A3F]/45 bg-[#181511] text-[#EFE8DA] hover:border-[#D4B478] hover:text-[#D4B478]'
              }`}
            >
              <Heart
                className={`h-5 w-5 ${wishlisted ? 'fill-[#D4B478]' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={shareCopied ? 'Product link copied' : 'Share product'}
              className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] border border-[#9C7A3F]/45 bg-[#181511] text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
            >
              {shareCopied ? (
                <Check className="h-5 w-5 text-[#D4B478]" />
              ) : (
                <Share2 className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Quiet "View bag" text link */}
        <div className="flex items-center justify-between">
          <Link
            to="/cart"
            prefetch="intent"
            className="inline-flex min-h-[44px] items-center text-sm uppercase tracking-[0.18em] text-[#D4B478] underline underline-offset-4 transition hover:text-[#EFE8DA]"
          >
            View bag
          </Link>
          {shareCopied && (
            <span className="text-xs text-[#D4B478]" role="status">
              Link copied
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** @typedef {import('@shopify/hydrogen').MappedProductOptions} MappedProductOptions */
/** @typedef {import('storefrontapi.generated').ProductFragment} ProductFragment */
