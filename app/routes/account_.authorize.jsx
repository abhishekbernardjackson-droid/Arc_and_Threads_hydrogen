/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  const response = await context.customerAccount.authorize();

  // If the customer already has a guest cart, attach their customer access token
  // so they stay logged in when proceeding to Shopify Checkout.
  try {
    const customerAccessToken = await context.customerAccount.getAccessToken();
    if (customerAccessToken) {
      const existingCart = await context.cart.get();
      if (existingCart?.id) {
        await context.cart.updateBuyerIdentity({customerAccessToken});
      }
    }
  } catch {
    // Never block login if cart buyer identity sync fails
  }

  return response;
}

/** @typedef {import('./+types/account_.authorize').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
