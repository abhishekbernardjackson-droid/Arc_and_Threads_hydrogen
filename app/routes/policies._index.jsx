import {useLoaderData, Link} from 'react-router';
import {ArrowRight} from 'lucide-react';

export const meta = () => {
  return [{title: 'ARCH & THREAD | Store Policies'}];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context}) {
  const data = await context.storefront.query(POLICIES_QUERY);

  const shopPolicies = data.shop;
  const policies = [
    shopPolicies?.privacyPolicy,
    shopPolicies?.shippingPolicy,
    shopPolicies?.termsOfService,
    shopPolicies?.refundPolicy,
    shopPolicies?.subscriptionPolicy,
  ].filter((policy) => policy != null);

  return {policies};
}

export default function Policies() {
  /** @type {LoaderReturnData} */
  const {policies} = useLoaderData();

  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <div className="border-b border-[#9C7A3F]/25 pb-8">
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
          Legal &amp; Client Care
        </p>
        <h1 className="at-serif mt-2 text-5xl font-light text-[#D4B478] sm:text-6xl">
          Store Policies
        </h1>
      </div>

      {policies.length === 0 ? (
        <div className="mt-10 rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] p-10 text-center">
          <p className="text-sm text-[#EFE8DA]/70">
            Store policies have not been published in Shopify Admin yet.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {policies.map((policy) => (
            <Link
              key={policy.id}
              to={`/policies/${policy.handle}`}
              prefetch="intent"
              className="group flex items-center justify-between rounded-[20px] border border-[#9C7A3F]/25 bg-[#181511] p-6 transition hover:border-[#D4B478]"
            >
              <span className="at-serif text-2xl font-light text-[#EFE8DA] transition group-hover:text-[#D4B478]">
                {policy.title}
              </span>
              <ArrowRight className="h-4 w-4 text-[#D4B478] transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

const POLICIES_QUERY = `#graphql
  fragment PolicyItem on ShopPolicy {
    id
    title
    handle
  }
  query Policies ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    shop {
      privacyPolicy {
        ...PolicyItem
      }
      shippingPolicy {
        ...PolicyItem
      }
      termsOfService {
        ...PolicyItem
      }
      refundPolicy {
        ...PolicyItem
      }
      subscriptionPolicy {
        id
        title
        handle
      }
    }
  }
`;

/** @typedef {import('./+types/policies._index').Route} Route */
/** @typedef {import('storefrontapi.generated').PoliciesQuery} PoliciesQuery */
/** @typedef {import('storefrontapi.generated').PolicyItemFragment} PolicyItemFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
