import {
  data,
  Form,
  isRouteErrorResponse,
  Link,
  useActionData,
  useNavigation,
  useOutletContext,
  useRouteError,
} from 'react-router';
import {CheckCircle2, Mail, Phone, User} from 'lucide-react';
import {CUSTOMER_UPDATE_MUTATION} from '~/graphql/customer-account/CustomerUpdateMutation';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'ARCH & THREAD | Profile'}];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  await context.customerAccount.handleAuthStatus();
  return {};
}

/**
 * @param {Route.ActionArgs}
 */
export async function action({request, context}) {
  const {customerAccount} = context;

  if (request.method !== 'PUT') {
    return data(
      {error: 'Method not allowed', fieldErrors: null, success: null, customer: null},
      {status: 405},
    );
  }

  const isLoggedIn = await customerAccount.isLoggedIn();
  if (!isLoggedIn) {
    return data(
      {error: 'Please sign in again to update your profile.', fieldErrors: null, success: null, customer: null},
      {status: 401},
    );
  }

  const form = await request.formData();
  const firstName = String(form.get('firstName') ?? '').trim();
  const lastName = String(form.get('lastName') ?? '').trim();

  /** @type {Record<string, string>} */
  const fieldErrors = {};
  if (firstName.length < 2) {
    fieldErrors.firstName = 'First name must be at least 2 characters.';
  } else if (firstName.length > 50) {
    fieldErrors.firstName = 'First name must be 50 characters or fewer.';
  }

  if (lastName.length < 2) {
    fieldErrors.lastName = 'Last name must be at least 2 characters.';
  } else if (lastName.length > 50) {
    fieldErrors.lastName = 'Last name must be 50 characters or fewer.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return data(
      {
        error: 'Please fix the highlighted fields.',
        fieldErrors,
        success: null,
        customer: null,
      },
      {status: 400},
    );
  }

  try {
    const {data: result, errors} = await customerAccount.mutate(
      CUSTOMER_UPDATE_MUTATION,
      {
        variables: {
          customer: {firstName, lastName},
          language: customerAccount.i18n.language,
        },
      },
    );

    if (errors?.length) {
      throw new Error(errors[0].message);
    }

    if (result?.customerUpdate?.userErrors?.length) {
      throw new Error(result.customerUpdate.userErrors[0].message);
    }

    if (!result?.customerUpdate?.customer) {
      throw new Error('Could not update your profile. Please try again.');
    }

    return {
      error: null,
      fieldErrors: null,
      success: 'Your profile has been updated.',
      customer: result.customerUpdate.customer,
    };
  } catch (error) {
    return data(
      {
        error: error instanceof Error ? error.message : 'Profile update failed.',
        fieldErrors: null,
        success: null,
        customer: null,
      },
      {status: 400},
    );
  }
}

export default function AccountProfile() {
  const account = useOutletContext();
  const {state} = useNavigation();
  /** @type {ActionReturnData} */
  const actionData = useActionData();
  const customer = actionData?.customer ?? account?.customer;
  const isSubmitting = state !== 'idle';

  const email =
    customer?.emailAddress?.emailAddress ??
    account?.customer?.emailAddress?.emailAddress ??
    null;
  const phone =
    customer?.phoneNumber?.phoneNumber ??
    account?.customer?.phoneNumber?.phoneNumber ??
    account?.customer?.defaultAddress?.phoneNumber ??
    null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Editable personal info */}
      <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6 lg:col-span-2">
        <div className="flex items-center gap-2.5 border-b border-[#9C7A3F]/20 pb-4">
          <User className="h-4 w-4 text-[#D4B478]" />
          <h2 className="at-serif text-2xl font-light text-[#EFE8DA]">
            Personal details
          </h2>
        </div>

        <Form method="PUT" noValidate className="mt-6 space-y-5">
          {actionData?.success && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-[14px] border border-[#4CAF7A]/40 bg-[#4CAF7A]/12 px-4 py-3 text-sm text-[#8ED8AE]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{actionData.success}</span>
            </div>
          )}

          {actionData?.error && (
            <div
              role="alert"
              className="rounded-[14px] border border-[#E5675D]/40 bg-[#E5675D]/12 px-4 py-3 text-sm text-[#F39A93]"
            >
              {actionData.error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-firstName"
                className="block text-xs uppercase tracking-[0.18em] text-[#EFE8DA]/80"
              >
                First name <span className="text-[#D4B478]">*</span>
              </label>
              <input
                id="profile-firstName"
                name="firstName"
                type="text"
                autoComplete="given-name"
                required
                minLength={2}
                maxLength={50}
                defaultValue={customer?.firstName ?? ''}
                aria-invalid={Boolean(actionData?.fieldErrors?.firstName)}
                aria-describedby={
                  actionData?.fieldErrors?.firstName
                    ? 'profile-firstName-error'
                    : undefined
                }
                placeholder="First name"
                className="mt-2 min-h-[44px] w-full rounded-[12px] border border-[#9C7A3F]/35 bg-[#14120F] px-3.5 text-sm text-[#EFE8DA] placeholder:text-[#EFE8DA]/35 focus:border-[#D4B478] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]/40"
              />
              {actionData?.fieldErrors?.firstName && (
                <p
                  id="profile-firstName-error"
                  className="mt-1.5 text-xs text-[#F39A93]"
                >
                  {actionData.fieldErrors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-lastName"
                className="block text-xs uppercase tracking-[0.18em] text-[#EFE8DA]/80"
              >
                Last name <span className="text-[#D4B478]">*</span>
              </label>
              <input
                id="profile-lastName"
                name="lastName"
                type="text"
                autoComplete="family-name"
                required
                minLength={2}
                maxLength={50}
                defaultValue={customer?.lastName ?? ''}
                aria-invalid={Boolean(actionData?.fieldErrors?.lastName)}
                aria-describedby={
                  actionData?.fieldErrors?.lastName
                    ? 'profile-lastName-error'
                    : undefined
                }
                placeholder="Last name"
                className="mt-2 min-h-[44px] w-full rounded-[12px] border border-[#9C7A3F]/35 bg-[#14120F] px-3.5 text-sm text-[#EFE8DA] placeholder:text-[#EFE8DA]/35 focus:border-[#D4B478] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]/40"
              />
              {actionData?.fieldErrors?.lastName && (
                <p
                  id="profile-lastName-error"
                  className="mt-1.5 text-xs text-[#F39A93]"
                >
                  {actionData.fieldErrors.lastName}
                </p>
              )}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181511] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </Form>
      </div>

      {/* Contact info (Email + Phone) */}
      <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] p-6">
        <h3 className="at-serif border-b border-[#9C7A3F]/20 pb-4 text-2xl font-light text-[#EFE8DA]">
          Contact info
        </h3>

        <dl className="mt-5 space-y-5 text-sm">
          <div>
            <dt className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#9C7A3F]">
              <Mail className="h-3.5 w-3.5 text-[#D4B478]" />
              <span>Email address</span>
            </dt>
            <dd className="mt-1.5 break-all text-[#EFE8DA]">
              {email || 'Not available'}
            </dd>
            <p className="mt-1 text-xs text-[#EFE8DA]/50">
              Used for signing in and order confirmations.
            </p>
          </div>

          <div className="border-t border-[#9C7A3F]/20 pt-4">
            <dt className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#9C7A3F]">
              <Phone className="h-3.5 w-3.5 text-[#D4B478]" />
              <span>Phone number</span>
            </dt>
            <dd className="mt-1.5 text-[#EFE8DA]">
              {phone || 'No phone number saved'}
            </dd>
            <p className="mt-1.5 text-xs leading-relaxed text-[#EFE8DA]/55">
              Update your delivery phone number anytime in{' '}
              <Link
                to="/account/addresses"
                prefetch="intent"
                className="text-[#D4B478] underline underline-offset-2 hover:text-[#EFE8DA]"
              >
                Addresses
              </Link>
              .
            </p>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.data?.message || error.statusText
    : error instanceof Error
      ? error.message
      : 'Unable to load your profile right now.';

  return (
    <div className="rounded-[20px] border border-[#E5675D]/35 bg-[#181511] p-8 text-center">
      <h2 className="at-serif text-2xl font-light text-[#EFE8DA]">
        Couldn&apos;t load profile
      </h2>
      <p className="mt-2 text-sm text-[#EFE8DA]/70">{message}</p>
      <a
        href="/account/profile"
        className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e]"
      >
        Try again
      </a>
    </div>
  );
}

/** @typedef {import('./+types/account.profile').Route} Route */
/** @typedef {ReturnType<typeof useActionData<typeof action>>} ActionReturnData */
