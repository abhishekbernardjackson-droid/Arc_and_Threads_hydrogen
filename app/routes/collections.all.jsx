import {useLoaderData} from 'react-router';
import {getPaginationVariables} from '@shopify/hydrogen';
import CollectionCatalog from '~/components/CollectionCatalog';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'ARCH & THREAD | Shop All'}];
};

function parseCatalogSort(sortParam) {
  switch (sortParam) {
    case 'newest':
      return {sortKey: 'CREATED_AT', reverse: true};
    case 'best-selling':
      return {sortKey: 'BEST_SELLING', reverse: false};
    case 'price-asc':
      return {sortKey: 'PRICE', reverse: false};
    case 'price-desc':
      return {sortKey: 'PRICE', reverse: true};
    default:
      return {sortKey: 'RELEVANCE', reverse: false};
  }
}

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context, request}) {
  const {storefront} = context;
  const url = new URL(request.url);
  const {sortKey, reverse} = parseCatalogSort(url.searchParams.get('sort'));
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 24,
  });

  const {products} = await storefront.query(CATALOG_QUERY, {
    variables: {
      sortKey,
      reverse,
      ...paginationVariables,
    },
  });

  return {products};
}

export default function CollectionAll() {
  /** @type {LoaderReturnData} */
  const {products} = useLoaderData();

  return (
    <CollectionCatalog
      title="Collections"
      description="Explore the complete Arch & Thread archive — live inventory from our atelier."
      activeHandle="all"
      products={products.nodes}
      pageInfo={products.pageInfo}
    />
  );
}

const COLLECTION_ITEM_FRAGMENT = `#graphql
  fragment MoneyCollectionItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment CollectionItem on Product {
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
        ...MoneyCollectionItem
      }
      maxVariantPrice {
        ...MoneyCollectionItem
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...MoneyCollectionItem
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

const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductSortKeys
    $reverse: Boolean
  ) @inContext(country: $country, language: $language) {
    products(
      first: $first
      last: $last
      before: $startCursor
      after: $endCursor
      sortKey: $sortKey
      reverse: $reverse
    ) {
      nodes {
        ...CollectionItem
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
  ${COLLECTION_ITEM_FRAGMENT}
`;

/** @typedef {import('./+types/collections.all').Route} Route */
/** @typedef {import('storefrontapi.generated').CollectionItemFragment} CollectionItemFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
