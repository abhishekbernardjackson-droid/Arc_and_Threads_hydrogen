import {CartForm, Image, Money} from '@shopify/hydrogen';
import {Link} from 'react-router';
import {Minus, Plus, Trash2} from 'lucide-react';
import {useVariantUrl} from '~/lib/variants';
import {useAside} from './Aside';

/**
 * A single line item in the cart with quantity +/- and remove controls.
 * @param {{
 *   layout: CartLayout;
 *   line: CartLine;
 *   childrenMap: LineItemChildrenMap;
 * }}
 */
export function CartLineItem({layout, line, childrenMap}) {
  const {id, merchandise} = line;
  const {product, title, image, selectedOptions} = merchandise;
  const lineItemUrl = useVariantUrl(product.handle, selectedOptions);
  const {close} = useAside();
  const lineItemChildren = childrenMap[id];
  const childrenLabelId = `cart-line-children-${id}`;

  const visibleOptions = (selectedOptions || []).filter(
    (opt) => !(opt.name === 'Title' && opt.value === 'Default Title'),
  );

  const isAside = layout === 'aside';

  return (
    <li
      key={id}
      className={
        isAside
          ? 'rounded-[18px] border border-[#9C7A3F]/25 bg-[#181511] p-3.5'
          : 'rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] p-5'
      }
    >
      <div
        className={
          isAside
            ? 'flex gap-3.5'
            : 'flex flex-col gap-5 sm:flex-row sm:items-center'
        }
      >
        {image && (
          <Link
            to={lineItemUrl}
            prefetch="intent"
            onClick={() => isAside && close()}
            className="shrink-0 overflow-hidden rounded-[14px] border border-[#9C7A3F]/20 bg-[#14120F]"
          >
            <Image
              alt={image.altText || title}
              aspectRatio="4/5"
              data={image}
              width={isAside ? 76 : 96}
              height={isAside ? 95 : 120}
              loading="lazy"
              className={
                isAside
                  ? 'h-24 w-20 object-cover'
                  : 'h-28 w-24 object-cover'
              }
            />
          </Link>
        )}

        <div className="min-w-0 flex-1">
          {visibleOptions.length > 0 && (
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#9C7A3F]">
              {visibleOptions.map((o) => `${o.name}: ${o.value}`).join(' · ')}
            </p>
          )}
          <Link
            prefetch="intent"
            to={lineItemUrl}
            onClick={() => isAside && close()}
            className={`at-serif mt-0.5 block truncate font-light text-[#EFE8DA] transition hover:text-[#D4B478] ${
              isAside ? 'text-xl' : 'text-2xl'
            }`}
          >
            {product.title}
          </Link>

          <div className="mt-1 flex items-baseline gap-2">
            {line?.cost?.totalAmount && (
              <span className="text-base font-semibold text-[#D4B478]">
                <Money data={line.cost.totalAmount} />
              </span>
            )}
            {line?.cost?.compareAtAmountPerQuantity &&
              Number(line.cost.compareAtAmountPerQuantity.amount) >
                Number(line.cost.amountPerQuantity?.amount ?? 0) && (
                <span className="text-xs text-[#EFE8DA]/45 line-through">
                  <Money data={line.cost.compareAtAmountPerQuantity} />
                </span>
              )}
          </div>

          {isAside && (
            <div className="mt-2.5">
              <CartLineQuantity line={line} compact />
            </div>
          )}
        </div>

        {!isAside && <CartLineQuantity line={line} />}
      </div>

      {lineItemChildren ? (
        <div className="mt-3 border-t border-[#9C7A3F]/15 pt-3">
          <p id={childrenLabelId} className="sr-only">
            Line items with {product.title}
          </p>
          <ul aria-labelledby={childrenLabelId} className="space-y-2 pl-4">
            {lineItemChildren.map((childLine) => (
              <CartLineItem
                childrenMap={childrenMap}
                key={childLine.id}
                line={childLine}
                layout={layout}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  );
}

function CartLineQuantity({line, compact = false}) {
  if (!line || typeof line?.quantity === 'undefined') return null;
  const {id: lineId, quantity, isOptimistic} = line;
  const prevQuantity = Number(Math.max(0, quantity - 1).toFixed(0));
  const nextQuantity = Number((quantity + 1).toFixed(0));

  return (
    <div className="flex items-center gap-2.5">
      <CartLineUpdateButton lines={[{id: lineId, quantity: prevQuantity}]}>
        <button
          type="submit"
          aria-label="Decrease quantity"
          disabled={quantity <= 1 || !!isOptimistic}
          name="decrease-quantity"
          value={prevQuantity}
          className={`rounded-[10px] border border-[#9C7A3F]/40 text-[#D4B478] transition hover:border-[#D4B478] disabled:cursor-not-allowed disabled:opacity-35 ${
            compact ? 'p-1.5' : 'p-2'
          }`}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
      </CartLineUpdateButton>

      <span className="w-6 text-center text-xs text-[#EFE8DA]">
        {quantity}
      </span>

      <CartLineUpdateButton lines={[{id: lineId, quantity: nextQuantity}]}>
        <button
          type="submit"
          aria-label="Increase quantity"
          name="increase-quantity"
          value={nextQuantity}
          disabled={!!isOptimistic}
          className={`rounded-[10px] border border-[#9C7A3F]/40 text-[#D4B478] transition hover:border-[#D4B478] disabled:cursor-not-allowed disabled:opacity-35 ${
            compact ? 'p-1.5' : 'p-2'
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </CartLineUpdateButton>

      <CartLineRemoveButton lineIds={[lineId]} disabled={!!isOptimistic} />
    </div>
  );
}

function CartLineRemoveButton({lineIds, disabled}) {
  return (
    <CartForm
      fetcherKey={getUpdateKey(lineIds)}
      route="/cart"
      action={CartForm.ACTIONS.LinesRemove}
      inputs={{lineIds}}
    >
      <button
        disabled={disabled}
        type="submit"
        aria-label="Remove item"
        className="ml-1 p-1.5 text-[#EFE8DA]/50 transition hover:text-[#D4B478] disabled:opacity-35"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </CartForm>
  );
}

function CartLineUpdateButton({children, lines}) {
  const lineIds = lines.map((line) => line.id);

  return (
    <CartForm
      fetcherKey={getUpdateKey(lineIds)}
      route="/cart"
      action={CartForm.ACTIONS.LinesUpdate}
      inputs={{lines}}
    >
      {children}
    </CartForm>
  );
}

function getUpdateKey(lineIds) {
  return [CartForm.ACTIONS.LinesUpdate, ...lineIds].join('-');
}

/** @typedef {OptimisticCartLine<CartApiQueryFragment>} CartLine */
/** @typedef {import('@shopify/hydrogen/storefront-api-types').CartLineUpdateInput} CartLineUpdateInput */
/** @typedef {import('~/components/CartMain').CartLayout} CartLayout */
/** @typedef {import('~/components/CartMain').LineItemChildrenMap} LineItemChildrenMap */
/** @typedef {import('@shopify/hydrogen').OptimisticCartLine} OptimisticCartLine */
/** @typedef {import('storefrontapi.generated').CartApiQueryFragment} CartApiQueryFragment */
