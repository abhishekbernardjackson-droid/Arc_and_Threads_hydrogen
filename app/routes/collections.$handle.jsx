import {redirect, useLoaderData} from 'react-router';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import CollectionCatalog from '~/components/CollectionCatalog';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  return [
    {title: `ARCH & THREAD | ${data?.collection?.title ?? 'Collection'}`},
  ];
};

function parseCollectionSort(sortParam) {
  switch (sortParam) {
    case 'newest':
      return {sortKey: 'CREATED', reverse: true};
    case 'best-selling':
      return {sortKey: 'BEST_SELLING', reverse: false};
    case 'price-asc':
      return {sortKey: 'PRICE', reverse: false};
    case 'price-desc':
      return {sortKey: 'PRICE', reverse: true};
    default:
      return {sortKey: 'COLLECTION_DEFAULT', reverse: false};
  }
}

function parseGenderFilter(raw) {
  const normalized = String(raw || '')
    .trim()
    .toLowerCase();
  if (normalized === 'men' || normalized === 'women') return normalized;
  return 'all';
}

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context, params, request}) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw redirect('/collections');
  }

  const url = new URL(request.url);
  const {sortKey, reverse} = parseCollectionSort(url.searchParams.get('sort'));
  const isWatchesHandle = handle.toLowerCase().includes('watch');
  const activeGender = isWatchesHandle
    ? parseGenderFilter(url.searchParams.get('gender'))
    : 'all';

  const filters =
    isWatchesHandle && activeGender !== 'all'
      ? [{tag: 'watches'}, {tag: activeGender}]
      : [];

  const paginationVariables = getPaginationVariables(request, {
    pageBy: 24,
  });

  const {collection} = await storefront.query(COLLECTION_QUERY, {
    variables: {
      handle,
      sortKey,
      reverse,
      filters,
      ...paginationVariables,
    },
  });

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: collection});

  const isWatchesCollection =
    isWatchesHandle ||
    String(collection.title || '')
      .toLowerCase()
      .includes('watch');

  return {collection, isWatchesCollection, activeGender};
}

export default function Collection() {
  /** @type {LoaderReturnData} */
  const {collection, isWatchesCollection, activeGender} = useLoaderData();

  return (
    <>
      <CollectionCatalog
        title={collection.title}
        description={collection.description}
        activeHandle={collection.handle}
        products={collection.products.nodes}
        pageInfo={collection.products.pageInfo}
        genderFilter={isWatchesCollection ? {active: activeGender} : null}
      />
      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
    </>
  );
}

const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
    id
    handle
    title
    productType
    availableForSale
    featuredImage {
      id
      altText
      url
      width
      height
    }
    images(first: 10) {
      nodes {
        id
        altText
        url
        width
        height
      }
    }
    priceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
    }
    options {
      name
      optionValues {
        name
      }
    }
    selectedOrFirstAvailableVariant(
      selectedOptions: []
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      id
      availableForSale
    }
  }
`;

const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      products(
        first: $first
        last: $last
        before: $startCursor
        after: $endCursor
        sortKey: $sortKey
        reverse: $reverse
        filters: $filters
      ) {
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
`;

/** @typedef {import('./+types/collections.$handle').Route} Route */
/** @typedef {import('storefrontapi.generated').ProductItemFragment} ProductItemFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
