import {redirect} from 'react-router';
import {sanitizeReturnTo} from '~/lib/redirectSafety';

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({request, context}) {
  const url = new URL(request.url);

  // Reject any open-redirect return_to (e.g. https://evil.com, //evil.com)
  // before Hydrogen's customerAccount.login() reads it from request.url.
  if (url.searchParams.has('return_to')) {
    const rawReturnTo = url.searchParams.get('return_to');
    const safeReturnTo = sanitizeReturnTo(rawReturnTo, '');
    if (!safeReturnTo || safeReturnTo !== rawReturnTo) {
      const cleanUrl = new URL(url.pathname, url.origin);
      for (const [k, v] of url.searchParams.entries()) {
        if (k === 'return_to') continue;
        cleanUrl.searchParams.append(k, v);
      }
      if (safeReturnTo) {
        cleanUrl.searchParams.set('return_to', safeReturnTo);
      }
      return redirect(`${cleanUrl.pathname}${cleanUrl.search}`);
    }
  }

  const acrValues = url.searchParams.get('acr_values') || undefined;
  const loginHint = url.searchParams.get('login_hint') || undefined;
  const loginHintMode = url.searchParams.get('login_hint_mode') || undefined;
  const locale = url.searchParams.get('locale') || undefined;

  return context.customerAccount.login({
    countryCode: context.storefront.i18n.country,
    acrValues,
    loginHint,
    loginHintMode,
    locale,
  });
}

/** @typedef {import('./+types/account_.login').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
