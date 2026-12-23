import {redirect} from 'react-router';

/**
 * Redirects everyone (guests and signed-in customers) directly to Shopify Checkout.
 * If the customer is signed in, syncs their customerAccessToken to the cart's
 * buyerIdentity so their details carry into checkout automatically.
 */
async function handleCheckoutRedirect(context) {
  const {customerAccount, cart} = context;

  const currentCart = await cart.get();
  if (!currentCart?.id || !currentCart?.totalQuantity) {
    return redirect('/cart');
  }

  let checkoutUrl = currentCart.checkoutUrl;
  let headers;

  try {
    const isLoggedIn = await customerAccount.isLoggedIn();
    if (isLoggedIn) {
      const customerAccessToken = await customerAccount.getAccessToken();
      if (customerAccessToken) {
        const updated = await cart.updateBuyerIdentity({customerAccessToken});
        if (updated?.cart?.id) {
          headers = cart.setCartId(updated.cart.id);
        }
        if (updated?.cart?.checkoutUrl) {
          checkoutUrl = updated.cart.checkoutUrl;
        }
      }
    }
  } catch {
    // Fall back to existing cart checkoutUrl if buyerIdentity sync fails
  }

  if (!checkoutUrl) {
    return redirect('/cart');
  }

  return redirect(checkoutUrl, headers ? {headers} : undefined);
}

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  return handleCheckoutRedirect(context);
}

/**
 * @param {Route.ActionArgs}
 */
export async function action({context}) {
  return handleCheckoutRedirect(context);
}

export default function CartCheckoutRoute() {
  return null;
}

/** @typedef {import('./+types/cart.checkout').Route} Route */
