import {Money} from '@shopify/hydrogen';

/**
 * @param {{
 *   price?: MoneyV2;
 * }}
 */
export function ProductPrice({price}) {
  return (
    <div aria-label="Price" className="product-price" role="group">
      {price ? <Money data={price} /> : <span>&nbsp;</span>}
    </div>
  );
}

/** @typedef {import('@shopify/hydrogen/storefront-api-types').MoneyV2} MoneyV2 */
