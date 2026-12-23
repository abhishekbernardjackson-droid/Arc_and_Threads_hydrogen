import {redirect} from 'react-router';

// if we don't implement this, /account/logout will get caught by account.$.tsx to do login

export async function loader() {
  return redirect('/');
}

/**
 * @param {Route.ActionArgs}
 */
export async function action({context}) {
  // Detach customer buyer identity from the active cart before signing out
  // so signing out and back in never carries stale buyer identity.
  try {
    const existingCart = await context.cart.get();
    if (existingCart?.id) {
      await context.cart.updateBuyerIdentity({customerAccessToken: null});
    }
  } catch {
    // Never block sign-out if cart update fails
  }

  return context.customerAccount.logout();
}

/** @typedef {import('./+types/account_.logout').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
/** @typedef {ReturnType<typeof useActionData<typeof action>>} ActionReturnData */
