/**
 * Returns true if the product is a sweatshirt/hoodie so its photos are framed
 * top-center (`object-top`) across every storefront component.
 */
export function isSweatshirtProduct(product) {
  if (!product) return false;
  const text = `${product.title || ''} ${product.handle || ''} ${
    product.productType || ''
  }`.toLowerCase();
  return text.includes('sweatshirt') || text.includes('hoodie');
}

/**
 * Tailwind object-position class for product images.
 * Sweatshirts -> top-center (`object-top`), others -> `object-center`.
 */
export function getProductImageObjectClass(product) {
  return isSweatshirtProduct(product) ? 'object-top' : 'object-center';
}
