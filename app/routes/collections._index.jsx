import {useLoaderData, Link} from 'react-router';
import {getPaginationVariables, Image} from '@shopify/hydrogen';
import {ArrowRight} from 'lucide-react';
import MagneticButton from '~/components/MagneticButton';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'ARCH & THREAD | Collections'}];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context, request}) {
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 12,
  });

  const {collections} = await context.storefront.query(COLLECTIONS_QUERY, {
    variables: paginationVariables,
  });

  return {collections};
}

export default function Collections() {
  /** @type {LoaderReturnData} */
  const {collections} = useLoaderData();
  const nodes = collections?.nodes ?? [];

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-[#9C7A3F]/25 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
            Archive Directory
          </p>
          <h1 className="at-serif mt-2 text-5xl font-light text-[#D4B478] sm:text-6xl">
            Collections
          </h1>
        </div>
        <Link
          to="/collections/all"
          prefetch="intent"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#EFE8DA]/80 transition hover:text-[#D4B478]"
        >
          Shop All Pieces <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {nodes.map((collection, index) => (
          <Link
            key={collection.id}
            to={`/collections/${collection.handle}`}
            prefetch="intent"
            data-cursor="grow"
            className="group flex flex-col overflow-hidden rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] transition duration-700 hover:border-[#D4B478]/70"
          >
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#1D1914]">
              {collection.image ? (
                <Image
                  alt={collection.image.altText || collection.title}
                  aspectRatio="4/5"
                  data={collection.image}
                  loading={index < 3 ? 'eager' : 'lazy'}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="at-img-luxury h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
                  <span className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
                    Arch &amp; Thread
                  </span>
                  <span className="at-serif mt-2 text-4xl font-light text-[#D4B478]">
                    {collection.title}
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-1 items-center justify-between p-6">
              <div>
                <h2 className="at-serif text-3xl font-light text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
                  {collection.title}
                </h2>
                {collection.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-[#EFE8DA]/60">
                    {collection.description}
                  </p>
                )}
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#D4B478] transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-14 text-center">
        <MagneticButton to="/collections/all">
          Explore Full Catalog
        </MagneticButton>
      </div>
    </section>
  );
}

const COLLECTIONS_QUERY = `#graphql
  fragment Collection on Collection {
    id
    title
    handle
    description
    image {
      id
      url
      altText
      width
      height
    }
  }
  query StoreCollections(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    collections(
      first: $first
      last: $last
      before: $startCursor
      after: $endCursor
    ) {
      nodes {
        ...Collection
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`;

/** @typedef {import('./+types/collections._index').Route} Route */
/** @typedef {import('storefrontapi.generated').CollectionFragment} CollectionFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
