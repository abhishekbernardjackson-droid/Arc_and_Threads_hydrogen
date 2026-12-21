import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams} from '~/lib/search';

/**
 * @param {Omit<SearchResultsProps, 'error' | 'type'>}
 */
export function SearchResults({term, result, children}) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SearchResultsArticles({term, articles}) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div>
      <h2 className="at-serif text-3xl font-light text-[#D4B478]">Articles</h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.nodes.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <Link
              key={article.id}
              prefetch="intent"
              to={articleUrl}
              className="rounded-[20px] border border-[#9C7A3F]/25 bg-[#181511] p-5 text-sm text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
            >
              {article.title}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function SearchResultsPages({term, pages}) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div>
      <h2 className="at-serif text-3xl font-light text-[#D4B478]">Pages</h2>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pages.nodes.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <Link
              key={page.id}
              prefetch="intent"
              to={pageUrl}
              className="rounded-[20px] border border-[#9C7A3F]/25 bg-[#181511] p-5 text-sm text-[#EFE8DA] transition hover:border-[#D4B478] hover:text-[#D4B478]"
            >
              {page.title}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function SearchResultsProducts({term, products}) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div>
      <h2 className="at-serif text-3xl font-light text-[#D4B478]">Products</h2>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          return (
            <div className="mt-6">
              <div className="mb-6 flex justify-center">
                <PreviousLink className="at-btn-fill rounded-[14px] border border-[#9C7A3F] px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]">
                  {isLoading ? 'Loading...' : '↑ Load previous'}
                </PreviousLink>
              </div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {nodes.map((product) => {
                  const productUrl = urlWithTrackingParams({
                    baseUrl: `/products/${product.handle}`,
                    trackingParams: product.trackingParameters,
                    term,
                  });

                  const price = product?.selectedOrFirstAvailableVariant?.price;
                  const compareAt =
                    product?.selectedOrFirstAvailableVariant?.compareAtPrice;
                  const image = product?.selectedOrFirstAvailableVariant?.image;
                  const hasDiscount =
                    compareAt &&
                    price &&
                    Number(compareAt.amount) > Number(price.amount);

                  return (
                    <Link
                      key={product.id}
                      prefetch="intent"
                      to={productUrl}
                      data-cursor="grow"
                      className="group flex flex-col overflow-hidden rounded-[24px] border border-[#9C7A3F]/20 bg-[#181511] text-left transition duration-700 hover:border-[#D4B478]/60"
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden bg-[#1D1914]">
                        {image ? (
                          <Image
                            data={image}
                            alt={image.altText || product.title}
                            aspectRatio="4/5"
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            className="at-img-luxury h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[#9C7A3F]">
                            Arch &amp; Thread
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        {product.vendor && (
                          <p className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A3F]">
                            {product.vendor}
                          </p>
                        )}
                        <h3 className="at-serif mt-1 text-2xl font-light text-[#EFE8DA] transition-colors group-hover:text-[#D4B478]">
                          {product.title}
                        </h3>
                        <div className="mt-2 flex items-baseline gap-2.5">
                          {price && (
                            <span className="text-xl font-semibold text-[#D4B478]">
                              <Money data={price} />
                            </span>
                          )}
                          {hasDiscount && (
                            <span className="text-xs text-[#EFE8DA]/45 line-through">
                              <Money data={compareAt} />
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="mt-10 flex justify-center">
                <NextLink className="at-btn-fill rounded-[14px] border border-[#9C7A3F] px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]">
                  {isLoading ? 'Loading...' : 'Load more ↓'}
                </NextLink>
              </div>
            </div>
          );
        }}
      </Pagination>
    </div>
  );
}

function SearchResultsEmpty({term}) {
  return (
    <div className="rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] p-12 text-center">
      <p className="text-sm text-[#EFE8DA]/70">
        No results found{term ? ` for "${term}"` : ''}. Try another search or
        explore our full collection.
      </p>
      <Link
        to="/collections/all"
        prefetch="intent"
        className="at-btn-fill mt-6 inline-block rounded-[16px] border border-[#9C7A3F] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#EFE8DA]"
      >
        Browse Collections
      </Link>
    </div>
  );
}

/** @typedef {RegularSearchReturn['result']['items']} SearchItems */
/**
 * @typedef {Pick<SearchItems, ItemType> & Pick<RegularSearchReturn, 'term'>} PartialSearchResult
 * @template {keyof SearchItems} ItemType
 */
/**
 * @typedef {RegularSearchReturn & {
 *   children: (args: SearchItems & {term: string}) => React.ReactNode;
 * }} SearchResultsProps
 */
/** @typedef {import('~/lib/search').RegularSearchReturn} RegularSearchReturn */
