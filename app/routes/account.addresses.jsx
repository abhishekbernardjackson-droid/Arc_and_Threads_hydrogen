import {useEffect, useState} from 'react';
import {
  data,
  Form,
  isRouteErrorResponse,
  useActionData,
  useNavigation,
  useOutletContext,
  useRouteError,
} from 'react-router';
import {
  CheckCircle2,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  CREATE_ADDRESS_MUTATION,
  DELETE_ADDRESS_MUTATION,
  UPDATE_ADDRESS_MUTATION,
} from '~/graphql/customer-account/CustomerAddressMutations';

const NEW_ADDRESS_ID = 'NEW_ADDRESS_ID';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'ARCH & THREAD | Addresses'}];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  await context.customerAccount.handleAuthStatus();
  return {};
}

/**
 * Validates and normalizes address form fields.
 * @param {FormData} form
 */
function parseAndValidateAddress(form) {
  const keys = [
    'firstName',
    'lastName',
    'company',
    'address1',
    'address2',
    'city',
    'zoneCode',
    'zip',
    'territoryCode',
    'phoneNumber',
  ];

  /** @type {Record<string, string>} */
  const address = {};
  for (const key of keys) {
    const raw = form.get(key);
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (key === 'territoryCode') {
        address[key] = trimmed.toUpperCase();
      } else if (key === 'phoneNumber') {
        address[key] = trimmed.replace(/[\s\-()]/g, '');
      } else {
        address[key] = trimmed;
      }
    }
  }

  /** @type {Record<string, string>} */
  const fieldErrors = {};
  if (!address.firstName) fieldErrors.firstName = 'First name is required.';
  if (!address.lastName) fieldErrors.lastName = 'Last name is required.';
  if (!address.address1) fieldErrors.address1 = 'Address line 1 is required.';
  if (!address.city) fieldErrors.city = 'City is required.';
  if (!address.zoneCode) fieldErrors.zoneCode = 'State / province is required.';
  if (!address.zip) fieldErrors.zip = 'PIN / postal code is required.';
  if (!/^[A-Z]{2}$/.test(address.territoryCode || '')) {
    fieldErrors.territoryCode =
      'Enter a 2-letter country code (e.g. IN, US, GB).';
  }
  if (
    address.phoneNumber &&
    !/^\+?[1-9]\d{6,14}$/.test(address.phoneNumber)
  ) {
    fieldErrors.phoneNumber =
      'Enter a valid phone number with country code (e.g. +919876543210).';
  }

  // Omit empty optional fields so Shopify doesn't reject empty phone strings
  if (!address.phoneNumber) delete address.phoneNumber;
  if (!address.company) delete address.company;
  if (!address.address2) delete address.address2;

  return {address, fieldErrors};
}

/**
 * @param {Route.ActionArgs}
 */
export async function action({request, context}) {
  const {customerAccount} = context;

  const form = await request.formData();
  const addressId = form.has('addressId')
    ? String(form.get('addressId'))
    : null;

  if (!addressId) {
    return data(
      {error: {global: 'Address identifier is missing.'}, fieldErrors: null},
      {status: 400},
    );
  }

  const isLoggedIn = await customerAccount.isLoggedIn();
  if (!isLoggedIn) {
    return data(
      {error: {[addressId]: 'Please sign in again to manage addresses.'}},
      {status: 401},
    );
  }

  const defaultAddress =
    form.get('defaultAddress') === 'on' ||
    form.get('defaultAddress') === 'true';

  switch (request.method) {
    case 'POST': {
      const {address, fieldErrors} = parseAndValidateAddress(form);
      if (Object.keys(fieldErrors).length > 0) {
        return data(
          {
            error: {[addressId]: 'Please fix the highlighted fields.'},
            fieldErrors: {[addressId]: fieldErrors},
          },
          {status: 400},
        );
      }

      try {
        const {data: result, errors} = await customerAccount.mutate(
          CREATE_ADDRESS_MUTATION,
          {
            variables: {
              address,
              defaultAddress,
              language: customerAccount.i18n.language,
            },
          },
        );

        if (errors?.length) throw new Error(errors[0].message);
        if (result?.customerAddressCreate?.userErrors?.length) {
          throw new Error(result.customerAddressCreate.userErrors[0].message);
        }
        if (!result?.customerAddressCreate?.customerAddress) {
          throw new Error('Could not create address. Please try again.');
        }

        return {
          error: null,
          fieldErrors: null,
          success: 'Address added.',
          createdAddress: result.customerAddressCreate.customerAddress,
        };
      } catch (error) {
        return data(
          {
            error: {
              [addressId]:
                error instanceof Error
                  ? error.message
                  : 'Failed to create address.',
            },
          },
          {status: 400},
        );
      }
    }

    case 'PUT': {
      const {address, fieldErrors} = parseAndValidateAddress(form);
      if (Object.keys(fieldErrors).length > 0) {
        return data(
          {
            error: {[addressId]: 'Please fix the highlighted fields.'},
            fieldErrors: {[addressId]: fieldErrors},
          },
          {status: 400},
        );
      }

      try {
        const {data: result, errors} = await customerAccount.mutate(
          UPDATE_ADDRESS_MUTATION,
          {
            variables: {
              address,
              addressId: decodeURIComponent(addressId),
              defaultAddress,
              language: customerAccount.i18n.language,
            },
          },
        );

        if (errors?.length) throw new Error(errors[0].message);
        if (result?.customerAddressUpdate?.userErrors?.length) {
          throw new Error(result.customerAddressUpdate.userErrors[0].message);
        }
        if (!result?.customerAddressUpdate?.customerAddress) {
          throw new Error('Could not update address. Please try again.');
        }

        return {
          error: null,
          fieldErrors: null,
          success: defaultAddress
            ? 'Default address updated.'
            : 'Address updated.',
          updatedAddressId: addressId,
        };
      } catch (error) {
        return data(
          {
            error: {
              [addressId]:
                error instanceof Error
                  ? error.message
                  : 'Failed to update address.',
            },
          },
          {status: 400},
        );
      }
    }

    case 'DELETE': {
      try {
        const {data: result, errors} = await customerAccount.mutate(
          DELETE_ADDRESS_MUTATION,
          {
            variables: {
              addressId: decodeURIComponent(addressId),
              language: customerAccount.i18n.language,
            },
          },
        );

        if (errors?.length) throw new Error(errors[0].message);
        if (result?.customerAddressDelete?.userErrors?.length) {
          throw new Error(result.customerAddressDelete.userErrors[0].message);
        }
        if (!result?.customerAddressDelete?.deletedAddressId) {
          throw new Error('Could not delete address. Please try again.');
        }

        return {
          error: null,
          fieldErrors: null,
          success: 'Address removed.',
          deletedAddress: addressId,
        };
      } catch (error) {
        return data(
          {
            error: {
              [addressId]:
                error instanceof Error
                  ? error.message
                  : 'Failed to delete address.',
            },
          },
          {status: 400},
        );
      }
    }

    default:
      return data(
        {error: {[addressId]: 'Method not allowed'}},
        {status: 405},
      );
  }
}

export default function Addresses() {
  const {customer} = useOutletContext();
  /** @type {ActionReturnData} */
  const actionData = useActionData();
  const {defaultAddress, addresses} = customer;
  const savedAddresses = addresses?.nodes ?? [];

  const [showNewForm, setShowNewForm] = useState(savedAddresses.length === 0);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (actionData?.createdAddress) {
      setShowNewForm(false);
    }
    if (actionData?.updatedAddressId) {
      setEditingId(null);
    }
  }, [actionData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="at-serif text-3xl font-light text-[#EFE8DA]">
            Addresses
          </h2>
          <p className="mt-1 text-sm text-[#EFE8DA]/60">
            Manage your saved shipping addresses and delivery phone numbers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((prev) => !prev)}
          aria-expanded={showNewForm}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[14px] bg-[#D4B478] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#14120F] transition hover:bg-[#e3c68e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]"
        >
          {showNewForm ? (
            <>
              <X className="h-4 w-4" />
              <span>Close form</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Add address</span>
            </>
          )}
        </button>
      </div>

      {actionData?.success && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-[14px] border border-[#4CAF7A]/40 bg-[#4CAF7A]/12 px-4 py-3 text-sm text-[#8ED8AE]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionData.success}</span>
        </div>
      )}

      {showNewForm && (
        <div className="rounded-[20px] border border-[#D4B478]/40 bg-[#181511] p-6">
          <h3 className="at-serif border-b border-[#9C7A3F]/20 pb-3 text-2xl font-light text-[#EFE8DA]">
            Add a new address
          </h3>
          <div className="mt-5">
            <AddressForm
              key={`new-${savedAddresses.length}`}
              addressId={NEW_ADDRESS_ID}
              address={{
                firstName: customer?.firstName ?? '',
                lastName: customer?.lastName ?? '',
                company: '',
                address1: '',
                address2: '',
                city: '',
                zoneCode: '',
                zip: '',
                territoryCode: 'IN',
                phoneNumber: '',
              }}
              isDefault={savedAddresses.length === 0}
              method="POST"
              submitLabel="Save address"
              submittingLabel="Saving..."
              onCancel={
                savedAddresses.length > 0
                  ? () => setShowNewForm(false)
                  : undefined
              }
            />
          </div>
        </div>
      )}

      {savedAddresses.length === 0 ? (
        <div className="rounded-[20px] border border-[#9C7A3F]/30 bg-[#181511] px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#9C7A3F]/40 bg-[#14120F] text-[#D4B478]">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="at-serif mt-4 text-2xl font-light text-[#EFE8DA]">
            No addresses saved yet
          </h3>
          <p className="mt-1.5 text-sm text-[#EFE8DA]/60">
            Add your shipping address above for faster checkout.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {savedAddresses.map((address) => {
            const isDefault = defaultAddress?.id === address.id;
            const isEditing = editingId === address.id;

            return (
              <AddressCard
                key={address.id}
                address={address}
                isDefault={isDefault}
                isEditing={isEditing}
                onStartEdit={() => setEditingId(address.id)}
                onCancelEdit={() => setEditingId(null)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * @param {{
 *   address: AddressFragment;
 *   isDefault: boolean;
 *   isEditing: boolean;
 *   onStartEdit: () => void;
 *   onCancelEdit: () => void;
 * }}
 */
function AddressCard({
  address,
  isDefault,
  isEditing,
  onStartEdit,
  onCancelEdit,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const {state, formData, formMethod} = useNavigation();
  /** @type {ActionReturnData} */
  const actionData = useActionData();
  const cardError = actionData?.error?.[address.id];

  const isBusyThisCard =
    state !== 'idle' && formData?.get('addressId') === address.id;
  const isSettingDefault = isBusyThisCard && formMethod === 'PUT';
  const isDeleting = isBusyThisCard && formMethod === 'DELETE';

  if (isEditing) {
    return (
      <div className="rounded-[20px] border border-[#D4B478]/50 bg-[#181511] p-6 md:col-span-2">
        <div className="flex items-center justify-between border-b border-[#9C7A3F]/20 pb-3">
          <h3 className="at-serif text-2xl font-light text-[#EFE8DA]">
            Edit address
          </h3>
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Cancel editing"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#EFE8DA]/65 hover:text-[#D4B478]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5">
          <AddressForm
            addressId={address.id}
            address={address}
            isDefault={isDefault}
            method="PUT"
            submitLabel="Update address"
            submittingLabel="Updating..."
            onCancel={onCancelEdit}
          />
        </div>
      </div>
    );
  }

  return (
    <article
      className={`flex flex-col justify-between rounded-[20px] border bg-[#181511] p-6 ${
        isDefault ? 'border-[#D4B478]/60' : 'border-[#9C7A3F]/30'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#D4B478]" />
            <h3 className="text-sm font-medium text-[#EFE8DA]">
              {[address.firstName, address.lastName].filter(Boolean).join(' ') ||
                'Saved address'}
            </h3>
          </div>
          {isDefault && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4B478]/50 bg-[#D4B478]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#D4B478]">
              <Star className="h-3 w-3 fill-[#D4B478]" />
              Default
            </span>
          )}
        </div>

        <address className="mt-3 space-y-1 text-sm not-italic leading-relaxed text-[#EFE8DA]/75">
          {address.formatted?.length ? (
            address.formatted.map((line, idx) => <p key={idx}>{line}</p>)
          ) : (
            <>
              {address.company && <p>{address.company}</p>}
              {address.address1 && <p>{address.address1}</p>}
              {address.address2 && <p>{address.address2}</p>}
              <p>
                {[address.city, address.zoneCode, address.zip]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              {address.territoryCode && <p>{address.territoryCode}</p>}
            </>
          )}
          {address.phoneNumber && (
            <p className="pt-1 text-xs text-[#EFE8DA]/55">
              {address.phoneNumber}
            </p>
          )}
        </address>

        {cardError && (
          <p role="alert" className="mt-3 text-xs text-[#F39A93]">
            {cardError}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#9C7A3F]/20 pt-4">
        <button
          type="button"
          onClick={onStartEdit}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[#9C7A3F]/45 px-3.5 text-xs uppercase tracking-[0.16em] text-[#EFE8DA]/85 transition hover:border-[#D4B478] hover:text-[#D4B478]"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>

        {!isDefault && (
          <Form method="PUT">
            <input type="hidden" name="addressId" value={address.id} />
            <input type="hidden" name="firstName" value={address.firstName ?? ''} />
            <input type="hidden" name="lastName" value={address.lastName ?? ''} />
            <input type="hidden" name="company" value={address.company ?? ''} />
            <input type="hidden" name="address1" value={address.address1 ?? ''} />
            <input type="hidden" name="address2" value={address.address2 ?? ''} />
            <input type="hidden" name="city" value={address.city ?? ''} />
            <input type="hidden" name="zoneCode" value={address.zoneCode ?? ''} />
            <input type="hidden" name="zip" value={address.zip ?? ''} />
            <input
              type="hidden"
              name="territoryCode"
              value={address.territoryCode ?? ''}
            />
            <input
              type="hidden"
              name="phoneNumber"
              value={address.phoneNumber ?? ''}
            />
            <input type="hidden" name="defaultAddress" value="true" />
            <button
              type="submit"
              disabled={isSettingDefault}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[#9C7A3F]/45 px-3.5 text-xs uppercase tracking-[0.16em] text-[#D4B478] transition hover:border-[#D4B478] hover:bg-[#D4B478]/10 disabled:opacity-60"
            >
              <Star className="h-3.5 w-3.5" />
              <span>{isSettingDefault ? 'Updating...' : 'Set default'}</span>
            </button>
          </Form>
        )}

        {confirmDelete ? (
          <div className="ml-auto flex items-center gap-2">
            <Form method="DELETE">
              <input type="hidden" name="addressId" value={address.id} />
              <button
                type="submit"
                disabled={isDeleting}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[#E5675D]/60 bg-[#E5675D]/15 px-3.5 text-xs uppercase tracking-[0.16em] text-[#F39A93] transition hover:bg-[#E5675D]/25 disabled:opacity-60"
              >
                <span>{isDeleting ? 'Removing...' : 'Confirm delete'}</span>
              </button>
            </Form>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="inline-flex min-h-[44px] items-center rounded-[12px] px-3 text-xs uppercase tracking-[0.16em] text-[#EFE8DA]/65 hover:text-[#EFE8DA]"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="ml-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-transparent px-3 text-xs uppercase tracking-[0.16em] text-[#EFE8DA]/60 transition hover:border-[#E5675D]/40 hover:text-[#F39A93]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        )}
      </div>
    </article>
  );
}

/**
 * @param {{
 *   addressId: string;
 *   address: Partial<AddressFragment>;
 *   isDefault: boolean;
 *   method: 'POST' | 'PUT';
 *   submitLabel: string;
 *   submittingLabel: string;
 *   onCancel?: () => void;
 * }}
 */
function AddressForm({
  addressId,
  address,
  isDefault,
  method,
  submitLabel,
  submittingLabel,
  onCancel,
}) {
  const {state, formData, formMethod} = useNavigation();
  /** @type {ActionReturnData} */
  const actionData = useActionData();
  const error = actionData?.error?.[addressId];
  const fieldErrors = actionData?.fieldErrors?.[addressId] ?? {};
  const isSubmitting =
    state !== 'idle' &&
    formMethod === method &&
    formData?.get('addressId') === addressId;

  const idPrefix = `addr-${addressId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <Form method={method} noValidate className="space-y-4">
      <input type="hidden" name="addressId" value={addressId} />

      {error && (
        <div
          role="alert"
          className="rounded-[12px] border border-[#E5675D]/40 bg-[#E5675D]/12 px-4 py-3 text-sm text-[#F39A93]"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          id={`${idPrefix}-firstName`}
          name="firstName"
          label="First name"
          required
          autoComplete="given-name"
          defaultValue={address?.firstName ?? ''}
          error={fieldErrors.firstName}
        />
        <Field
          id={`${idPrefix}-lastName`}
          name="lastName"
          label="Last name"
          required
          autoComplete="family-name"
          defaultValue={address?.lastName ?? ''}
          error={fieldErrors.lastName}
        />
        <Field
          id={`${idPrefix}-address1`}
          name="address1"
          label="Address line 1"
          required
          autoComplete="address-line1"
          placeholder="House / Flat, Street"
          defaultValue={address?.address1 ?? ''}
          error={fieldErrors.address1}
          className="sm:col-span-2"
        />
        <Field
          id={`${idPrefix}-address2`}
          name="address2"
          label="Address line 2"
          autoComplete="address-line2"
          placeholder="Apartment, landmark (optional)"
          defaultValue={address?.address2 ?? ''}
          className="sm:col-span-2"
        />
        <Field
          id={`${idPrefix}-city`}
          name="city"
          label="City"
          required
          autoComplete="address-level2"
          defaultValue={address?.city ?? ''}
          error={fieldErrors.city}
        />
        <Field
          id={`${idPrefix}-zoneCode`}
          name="zoneCode"
          label="State / Province"
          required
          autoComplete="address-level1"
          placeholder="e.g. MH, DL, KA"
          defaultValue={address?.zoneCode ?? ''}
          error={fieldErrors.zoneCode}
        />
        <Field
          id={`${idPrefix}-zip`}
          name="zip"
          label="PIN / Postal code"
          required
          autoComplete="postal-code"
          placeholder="e.g. 400001"
          defaultValue={address?.zip ?? ''}
          error={fieldErrors.zip}
        />
        <Field
          id={`${idPrefix}-territoryCode`}
          name="territoryCode"
          label="Country code"
          required
          maxLength={2}
          autoComplete="country"
          placeholder="IN"
          defaultValue={address?.territoryCode || 'IN'}
          error={fieldErrors.territoryCode}
        />
        <Field
          id={`${idPrefix}-phoneNumber`}
          name="phoneNumber"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="+919876543210"
          defaultValue={address?.phoneNumber ?? ''}
          error={fieldErrors.phoneNumber}
        />
        <Field
          id={`${idPrefix}-company`}
          name="company"
          label="Company"
          autoComplete="organization"
          placeholder="Optional"
          defaultValue={address?.company ?? ''}
        />
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 pt-1 text-sm text-[#EFE8DA]/85">
        <input
          type="checkbox"
          name="defaultAddress"
          defaultChecked={isDefault}
          className="h-4 w-4 rounded border-[#9C7A3F]/60 bg-[#14120F] accent-[#D4B478]"
        />
        <span>Set as default shipping address</span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e] disabled:opacity-60"
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] border border-[#9C7A3F]/45 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[#EFE8DA]/80 transition hover:border-[#D4B478] hover:text-[#D4B478]"
          >
            Cancel
          </button>
        )}
      </div>
    </Form>
  );
}

/**
 * @param {{
 *   id: string;
 *   name: string;
 *   label: string;
 *   type?: string;
 *   required?: boolean;
 *   maxLength?: number;
 *   autoComplete?: string;
 *   placeholder?: string;
 *   defaultValue?: string;
 *   error?: string;
 *   className?: string;
 * }}
 */
function Field({
  id,
  name,
  label,
  type = 'text',
  required = false,
  maxLength,
  autoComplete,
  placeholder,
  defaultValue,
  error,
  className = '',
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-xs uppercase tracking-[0.18em] text-[#EFE8DA]/80"
      >
        {label} {required && <span className="text-[#D4B478]">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        maxLength={maxLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1.5 min-h-[44px] w-full rounded-[12px] border border-[#9C7A3F]/35 bg-[#14120F] px-3.5 text-sm text-[#EFE8DA] placeholder:text-[#EFE8DA]/35 focus:border-[#D4B478] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B478]/40"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-[#F39A93]">
          {error}
        </p>
      )}
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.data?.message || error.statusText
    : error instanceof Error
      ? error.message
      : 'Unable to load your addresses right now.';

  return (
    <div className="rounded-[20px] border border-[#E5675D]/35 bg-[#181511] p-8 text-center">
      <h2 className="at-serif text-2xl font-light text-[#EFE8DA]">
        Couldn&apos;t load addresses
      </h2>
      <p className="mt-2 text-sm text-[#EFE8DA]/70">{message}</p>
      <a
        href="/account/addresses"
        className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[14px] bg-[#D4B478] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#14120F] transition hover:bg-[#e3c68e]"
      >
        Try again
      </a>
    </div>
  );
}

/** @typedef {import('customer-accountapi.generated').AddressFragment} AddressFragment */
/** @typedef {import('./+types/account.addresses').Route} Route */
/** @typedef {ReturnType<typeof useActionData<typeof action>>} ActionReturnData */
