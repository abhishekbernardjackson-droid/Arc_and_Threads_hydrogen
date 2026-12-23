import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from 'react-router';
import {useAside} from '~/components/Aside';
import {CartLineItem} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';
import MagneticButton from '~/components/MagneticButton';

/**
 * Returns a map of all line items and their children.
 * @param {CartLine[]} lines
 */
function getLineItemChildrenMap(lines) {
  const children = {};
  for (const line of lines) {
    if ('parentRelationship' in line && line.parentRelationship?.parent) {
      const parentId = line.parentRelationship.parent.id;
      if (!children[parentId]) children[parentId] = [];
      children[parentId].push(line);
    }
    if ('lineComponents' in line) {
      const lineChildren = getLineItemChildrenMap(line.lineComponents);
      for (const [parentId, childIds] of Object.entries(lineChildren)) {
        if (!children[parentId]) children[parentId] = [];
        children[parentId].push(...childIds);
      }
    }
  }
  return children;
}

/**
 * The main cart component used by both /cart and the slide-over CartAside.
 * @param {CartMainProps}
 */
export function CartMain({layout, cart: originalCart, isLoggedIn = false}) {
  const cart = useOptimisticCart(originalCart);
  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  const childrenMap = getLineItemChildrenMap(cart?.lines?.nodes ?? []);

  const topLevelLines = (cart?.lines?.nodes ?? []).filter(
    (line) => !('parentRelationship' in line && line.parentRelationship?.parent),
  );

  return (
    <section
      aria-label={layout === 'page' ? 'Cart page' : 'Cart drawer'}
      className={
        layout === 'aside'
          ? 'flex min-h-full flex-col justify-between gap-4 pb-6'
          : ''
      }
    >
      {!linesCount ? (
        <CartEmpty layout={layout} />
      ) : layout === 'page' ? (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p id="cart-lines" className="sr-only">
              Line items
            </p>
            <ul aria-labelledby="cart-lines" className="space-y-4">
              {topLevelLines.map((line) => (
                <CartLineItem
                  key={line.id}
                  line={line}
                  layout={layout}
                  childrenMap={childrenMap}
                />
              ))}
            </ul>
          </div>
          {cartHasItems && (
            <div className="lg:col-span-5">
              <CartSummary cart={cart} layout={layout} isLoggedIn={isLoggedIn} />
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="pr-1">
            <p id="cart-lines-aside" className="sr-only">
              Line items
            </p>
            <ul aria-labelledby="cart-lines-aside" className="space-y-3">
              {topLevelLines.map((line) => (
                <CartLineItem
                  key={line.id}
                  line={line}
                  layout={layout}
                  childrenMap={childrenMap}
                />
              ))}
            </ul>
          </div>
          {cartHasItems && (
            <CartSummary cart={cart} layout={layout} isLoggedIn={isLoggedIn} />
          )}
        </>
      )}
    </section>
  );
}

function CartEmpty({layout}) {
  const {close} = useAside();
  return (
    <div
      className={
        layout === 'page'
          ? 'rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] p-12 text-center'
          : 'py-12 text-center'
      }
    >
      <p className="text-sm text-[#EFE8DA]/70">
        Your Arch &amp; Thread bag is currently empty.
      </p>
      <div className="mt-6">
        {layout === 'page' ? (
          <MagneticButton to="/collections/all">
            Browse Collections
          </MagneticButton>
        ) : (
          <Link
            to="/collections/all"
            onClick={close}
            prefetch="viewport"
            className="at-btn-fill inline-block rounded-[16px] border border-[#9C7A3F] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]"
          >
            Browse Collections →
          </Link>
        )}
      </div>
    </div>
  );
}

/** @typedef {'page' | 'aside'} CartLayout */
/**
 * @typedef {{
 *   cart: CartApiQueryFragment | null;
 *   layout: CartLayout;
 *   isLoggedIn?: boolean;
 * }} CartMainProps
 */
/** @typedef {{[parentId: string]: CartLine[]}} LineItemChildrenMap */
/** @typedef {import('storefrontapi.generated').CartApiQueryFragment} CartApiQueryFragment */
/** @typedef {import('~/components/CartLineItem').CartLine} CartLine */
