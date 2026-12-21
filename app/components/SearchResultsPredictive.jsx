import {Link, useFetcher} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {useRef, useEffect} from 'react';
import {
  getEmptyPredictiveSearchResult,
  urlWithTrackingParams,
} from '~/lib/search';
import {useAside} from './Aside';

/**
 * Component that renders predictive search results inside the Search Aside drawer.
 */
export function SearchResultsPredictive({children}) {
  const aside = useAside();
  const {term, inputRef, fetcher, total, items} = usePredictiveSearch();

  function resetInput() {
    if (inputRef.current) {
      inputRef.current.blur();
      inputRef.current.value = '';
    }
  }

  function closeSearch() {
    resetInput();
    aside.close();
  }

  return children({
    items,
    closeSearch,
    inputRef,
    state: fetcher.state,
    term,
    total,
  });
}

SearchResultsPredictive.Articles = SearchResultsPredictiveArticles;
SearchResultsPredictive.Collections = SearchResultsPredictiveCollections;
SearchResultsPredictive.Pages = SearchResultsPredictivePages;
SearchResultsPredictive.Products = SearchResultsPredictiveProducts;
SearchResultsPredictive.Queries = SearchResultsPredictiveQueries;
SearchResultsPredictive.Empty = SearchResultsPredictiveEmpty;

function SearchResultsPredictiveArticles({term, articles, closeSearch}) {
  if (!articles.length) return null;

  return (
    <div key="articles">
      <h5 className="mb-2 text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]">
        Articles
      </h5>
      <ul className="space-y-2">
        {articles.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.blog.handle}/${article.handle}`,
            trackingParams: article.trackingParameters,
            term: term.current ?? '',
          });

          return (
            <li key={article.id}>
              <Link
                onClick={closeSearch}
                to={articleUrl}
                className="flex items-center gap-3 rounded-[14px] border border-[#9C7A3F]/20 bg-[#181511] p-2.5 text-xs text-[#EFE8DA] transition hover:border-[#D4B478]"
              >
                {article.image?.url && (
                  <Image
                    alt={article.image.altText ?? ''}
                    src={article.image.url}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-[10px] object-cover"
                  />
                )}
                <span>{article.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictiveCollections({term, collections, closeSearch}) {
  if (!collections.length) return null;

  return (
    <div key="collections">
      <h5 className="mb-2 text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]">
        Collections
      </h5>
      <ul className="space-y-2">
        {collections.map((collection) => {
          const collectionUrl = urlWithTrackingParams({
            baseUrl: `/collections/${collection.handle}`,
            trackingParams: collection.trackingParameters,
            term: term.current,
          });

          return (
            <li key={collection.id}>
              <Link
                onClick={closeSearch}
                to={collectionUrl}
                className="flex items-center gap-3 rounded-[14px] border border-[#9C7A3F]/20 bg-[#181511] p-2.5 text-xs text-[#EFE8DA] transition hover:border-[#D4B478]"
              >
                {collection.image?.url && (
                  <Image
                    alt={collection.image.altText ?? ''}
                    src={collection.image.url}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-[10px] object-cover"
                  />
                )}
                <span className="at-serif text-lg font-light text-[#EFE8DA]">
                  {collection.title}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictivePages({term, pages, closeSearch}) {
  if (!pages.length) return null;

  return (
    <div key="pages">
      <h5 className="mb-2 text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]">
        Pages
      </h5>
      <ul className="space-y-2">
        {pages.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term: term.current,
          });

          return (
            <li key={page.id}>
              <Link
                onClick={closeSearch}
                to={pageUrl}
                className="block rounded-[14px] border border-[#9C7A3F]/20 bg-[#181511] p-2.5 text-xs text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
              >
                {page.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictiveProducts({term, products, closeSearch}) {
  if (!products.length) return null;

  return (
    <div key="products">
      <h5 className="mb-2 text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]">
        Products
      </h5>
      <ul className="space-y-2">
        {products.map((product) => {
          const productUrl = urlWithTrackingParams({
            baseUrl: `/products/${product.handle}`,
            trackingParams: product.trackingParameters,
            term: term.current,
          });

          const price = product?.selectedOrFirstAvailableVariant?.price;
          const image = product?.selectedOrFirstAvailableVariant?.image;
          return (
            <li key={product.id}>
              <Link
                to={productUrl}
                onClick={closeSearch}
                className="flex items-center gap-3 rounded-[14px] border border-[#9C7A3F]/20 bg-[#181511] p-2.5 transition hover:border-[#D4B478]"
              >
                {image && (
                  <Image
                    alt={image.altText ?? product.title}
                    src={image.url}
                    width={48}
                    height={56}
                    className="h-14 w-12 rounded-[10px] object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="at-serif truncate text-lg font-light text-[#EFE8DA]">
                    {product.title}
                  </p>
                  {price && (
                    <small className="text-xs font-medium text-[#D4B478]">
                      <Money data={price} />
                    </small>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPredictiveQueries({queries, queriesDatalistId}) {
  if (!queries.length) return null;

  return (
    <datalist id={queriesDatalistId}>
      {queries.map((suggestion) => {
        if (!suggestion) return null;
        return <option key={suggestion.text} value={suggestion.text} />;
      })}
    </datalist>
  );
}

function SearchResultsPredictiveEmpty({term}) {
  if (!term.current) {
    return null;
  }

  return (
    <p className="mt-4 text-xs text-[#EFE8DA]/65">
      No results found for <q className="text-[#D4B478]">{term.current}</q>
    </p>
  );
}

function usePredictiveSearch() {
  const fetcher = useFetcher({key: 'search'});
  const term = useRef('');
  const inputRef = useRef(null);

  if (fetcher?.state === 'loading') {
    term.current = String(fetcher.formData?.get('q') || '');
  }

  useEffect(() => {
    if (!inputRef.current) {
      inputRef.current = document.querySelector('input[type="search"]');
    }
  }, []);

  const {items, total} =
    fetcher?.data?.result ?? getEmptyPredictiveSearchResult();

  return {items, total, inputRef, term, fetcher};
}

/** @typedef {import('~/lib/search').PredictiveSearchReturn} PredictiveSearchReturn */
