import {useMemo, useRef, useState} from 'react';
import {Link, useLoaderData, useSearchParams} from 'react-router';
import {
  getSelectedProductOptions,
  Analytics,
  Money,
  useNonce,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
} from '@shopify/hydrogen';
import {X} from 'lucide-react';
import {ProductForm} from '~/components/ProductForm';
import ProductGallery from '~/components/ProductGallery';
import DeliveryBox from '~/components/DeliveryBox';
import ProductAccordions from '~/components/ProductAccordions';
import ProductReviews from '~/components/ProductReviews';
import RelatedProducts from '~/components/RelatedProducts';
import StickyMobileBar from '~/components/StickyMobileBar';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {parseProductMetafields} from '~/lib/productMetafields';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  const title = data?.product?.seo?.title || data?.product?.title || 'Piece';
  const description =
    data?.product?.seo?.description || data?.product?.description || '';
  return [
    {title: `ARCH & THREAD | ${title}`},
    ...(description ? [{name: 'description', content: description}] : []),
    {
      rel: 'canonical',
      href: `/products/${data?.product?.handle}`,
    },
  ];
};

/**
 * Server action for product page interactions (e.g. pincode serviceability check).
 * Returns "Not connected yet" until Shiprocket serviceability API is integrated.
 * @param {Route.ActionArgs} args
 */
export async function action({request}) {
  const formData = await request.formData();
  const intent = String(formData.get('intent') || '');

  if (intent === 'check-pincode') {
    const pincode = String(formData.get('pincode') || '').trim();
    if (!/^\d{6}$/.test(pincode)) {
      return {
        intent,
        ok: false,
        pincode,
        status: 'invalid',
        message: 'Please enter a valid 6-digit pincode.',
      };
    }

    return {
      intent,
      ok: false,
      pincode,
      status: 'not_connected',
      message: 'Not connected yet',
    };
  }

  return {intent, ok: false, message: 'Unknown action'};
}

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({context, params, request}) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const {product} = await storefront.query(PRODUCT_QUERY, {
    variables: {handle, selectedOptions: getSelectedProductOptions(request)},
  });

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: product});

  // Defer product recommendations so they never block time-to-first-byte
  const recommendations = storefront
    .query(PRODUCT_RECOMMENDATIONS_QUERY, {
      cache: storefront.CacheShort(),
      variables: {productId: product.id},
    })
    .then((res) => res?.productRecommendations ?? [])
    .catch((error) => {
      console.error('productRecommendations error:', error);
      return [];
    });

  const metafields = parseProductMetafields(product.metafields);
  const primaryCollection = product.collections?.nodes?.[0] ?? null;

  return {
    product,
    metafields,
    primaryCollection,
    recommendations,
    canonicalUrl: request.url,
  };
}

export default function Product() {
  /** @type {LoaderReturnData} */
  const {
    product,
    metafields,
    recommendations,
    canonicalUrl,
  } = useLoaderData();
  const nonce = useNonce();
  const [searchParams] = useSearchParams();
  const addToBagRef = useRef(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const allVariants = product.variants?.nodes ?? [];

  const optimisticVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // Detect dynamic Size option (case-insensitive: "Size" / "Sizes"), ignoring Shopify's default Title option
  const sizeOption = useMemo(
    () =>
      (product.options ?? []).find(
        (opt) =>
          /^sizes?$/i.test(String(opt.name || '').trim()) &&
          !(
            opt.optionValues?.length === 1 &&
            opt.optionValues[0]?.name === 'Default Title'
          ),
      ) ?? null,
    [product.options],
  );

  const isSingleSizeOnly = Boolean(
    sizeOption && (sizeOption.optionValues?.length ?? 0) === 1,
  );

  // Read Size param from URL case-insensitively; invalid values fall back to no selection
  const selectedSizeValue = useMemo(() => {
    if (!sizeOption) return null;
    if (isSingleSizeOnly) return sizeOption.optionValues[0]?.name ?? null;

    let rawParam = null;
    for (const [k, v] of searchParams.entries()) {
      if (k.toLowerCase() === sizeOption.name.toLowerCase()) {
        rawParam = v;
        break;
      }
    }
    if (!rawParam) return null;

    const match = (sizeOption.optionValues ?? []).find(
      (ov) => ov.name.toLowerCase() === rawParam.trim().toLowerCase(),
    );
    return match ? match.name : null;
  }, [sizeOption, isSingleSizeOnly, searchParams]);

  // Active non-size options (e.g. Color) from URL or fallback to optimisticVariant
  const activeNonSizeOptions = useMemo(() => {
    const map = {};
    for (const opt of product.options ?? []) {
      if (
        (opt.name === 'Title' &&
          opt.optionValues?.length === 1 &&
          opt.optionValues[0]?.name === 'Default Title') ||
        (sizeOption && opt.name === sizeOption.name)
      ) {
        continue;
      }
      let fromUrl = null;
      for (const [k, v] of searchParams.entries()) {
        if (k.toLowerCase() === opt.name.toLowerCase()) {
          const valid = opt.optionValues?.find(
            (ov) => ov.name.toLowerCase() === v.trim().toLowerCase(),
          );
          if (valid) fromUrl = valid.name;
          break;
        }
      }
      if (fromUrl) {
        map[opt.name] = fromUrl;
      } else {
        const fromVariant = optimisticVariant?.selectedOptions?.find(
          (so) => so.name.toLowerCase() === opt.name.toLowerCase(),
        );
        map[opt.name] = fromVariant?.value ?? opt.optionValues?.[0]?.name ?? '';
      }
    }
    return map;
  }, [product.options, sizeOption, searchParams, optimisticVariant]);

  const needsSizeSelection = Boolean(
    sizeOption && !isSingleSizeOnly && !selectedSizeValue,
  );

  // Resolve exact variant from allVariants when options are chosen; fallback to display variant for price/image
  const selectedVariant = useMemo(() => {
    if (allVariants.length === 0) return optimisticVariant;

    if (sizeOption && selectedSizeValue) {
      const exact = allVariants.find((v) => {
        const hasSize = v.selectedOptions?.some(
          (so) =>
            so.name.toLowerCase() === sizeOption.name.toLowerCase() &&
            so.value.toLowerCase() === selectedSizeValue.toLowerCase(),
        );
        if (!hasSize) return false;
        return Object.entries(activeNonSizeOptions).every(([optName, optVal]) =>
          v.selectedOptions?.some(
            (so) =>
              so.name.toLowerCase() === optName.toLowerCase() &&
              so.value.toLowerCase() === optVal.toLowerCase(),
          ),
        );
      });
      if (exact) return exact;
    }

    // If no size selected yet, pick a variant matching the active colour/non-size options for display price & gallery image
    if (Object.keys(activeNonSizeOptions).length > 0) {
      const colorMatch = allVariants.find((v) =>
        Object.entries(activeNonSizeOptions).every(([optName, optVal]) =>
          v.selectedOptions?.some(
            (so) =>
              so.name.toLowerCase() === optName.toLowerCase() &&
              so.value.toLowerCase() === optVal.toLowerCase(),
          ),
        ),
      );
      if (colorMatch) return colorMatch;
    }

    return optimisticVariant || allVariants[0];
  }, [
    allVariants,
    sizeOption,
    selectedSizeValue,
    activeNonSizeOptions,
    optimisticVariant,
  ]);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const price = selectedVariant?.price;
  const compareAtPrice = selectedVariant?.compareAtPrice;
  const priceNum = Number(price?.amount ?? 0);
  const compareNum = Number(compareAtPrice?.amount ?? 0);
  const hasDiscount = compareNum > priceNum;

  // Build real Product JSON-LD structured data (no aggregateRating)
  const jsonLdImages = Array.from(
    new Set(
      [
        selectedVariant?.image?.url,
        ...(product.images?.nodes?.map((img) => img?.url) ?? []),
      ].filter(Boolean),
    ),
  );

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    ...(product.seo?.description || product.description
      ? {description: product.seo?.description || product.description}
      : {}),
    ...(jsonLdImages.length > 0 ? {image: jsonLdImages} : {}),
    brand: {
      '@type': 'Brand',
      name: product.vendor || 'Arch & Thread',
    },
    ...(selectedVariant?.price?.amount
      ? {
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            priceCurrency: selectedVariant.price.currencyCode || 'INR',
            price: selectedVariant.price.amount,
            availability: selectedVariant.availableForSale
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        }
      : {}),
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-28 pt-[10px] sm:px-6 lg:pb-12">
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{__html: JSON.stringify(productJsonLd)}}
      />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-12">
        {/* 2. Swipeable Gallery (Mobile dots, Desktop thumbnails, Video support) */}
        <div className="lg:col-span-7">
          <ProductGallery
            media={product.media?.nodes}
            images={product.images?.nodes}
            selectedVariantImage={selectedVariant?.image}
            productTitle={product.title}
            productType={product.productType}
            productHandle={product.handle}
          />
        </div>

        {/* Right Column: Title, Price, Options, Actions */}
        <div className="flex flex-col lg:col-span-5">
          {/* 3. Title (Poppins font) */}
          <h1 className="at-sans text-3xl font-medium leading-tight text-[#EFE8DA] sm:text-4xl">
            {product.title}
          </h1>

          {/* 4. Price Block (Poppins font, reduced price by 40%, small inclusive of taxes) */}
          <div className="mt-3 border-b border-[#9C7A3F]/25 pb-5">
            <div className="at-sans flex flex-wrap items-baseline gap-3">
              {price && (
                <span className="text-[26px] font-semibold leading-none tracking-tight text-[#D4B478] sm:text-[32px]">
                  <Money withoutTrailingZeros data={price} />
                </span>
              )}
              {hasDiscount && (
                <s className="text-2xl font-normal text-[#EFE8DA]/60">
                  <Money withoutTrailingZeros data={compareAtPrice} />
                </s>
              )}
            </div>
            <p className="at-sans mt-2 text-xs text-[#EFE8DA]/70">
              Inclusive of taxes
            </p>
          </div>

          {/* 5–8. Swatches, Sizes, Availability & Actions */}
          <ProductForm
            productId={product.id}
            productTitle={product.title}
            productOptions={productOptions}
            variants={allVariants}
            selectedVariant={selectedVariant}
            selectedSizeValue={selectedSizeValue}
            activeNonSizeOptions={activeNonSizeOptions}
            needsSizeSelection={needsSizeSelection}
            addToBagRef={addToBagRef}
            hasSizeGuide={Boolean(metafields.sizeChart)}
            onOpenSizeGuide={() => {
              setSizeGuideOpen(true);
            }}
          />

          {/* 9. Delivery Box (Pincode check + StoreConfig) */}
          <DeliveryBox />

          {/* 10 & 11. Highlights + Native Accordions */}
          <ProductAccordions
            descriptionHtml={product.descriptionHtml}
            metafields={metafields}
          />
        </div>
      </div>

      {/* 12. Reviews (Clean Empty State — No Fake Reviews or Ratings) */}
      <ProductReviews productId={product.id} productHandle={product.handle} />

      {/* 13. You May Also Like (Deferred Storefront API productRecommendations) */}
      <RelatedProducts recommendations={recommendations} />

      {/* 14. Sticky Mobile Bottom Bar (shown via IntersectionObserver) */}
      <StickyMobileBar
        targetRef={addToBagRef}
        productTitle={product.title}
        selectedVariant={selectedVariant}
        needsSizeSelection={needsSizeSelection}
      />

      {/* Accessible Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-modal-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[24px] border border-[#9C7A3F]/40 bg-[#14120F] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#9C7A3F]/25 pb-4">
              <h2
                id="size-guide-modal-title"
                className="at-serif text-2xl font-light text-[#D4B478]"
              >
                Size Guide
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#EFE8DA] transition hover:text-[#D4B478]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#EFE8DA]/85">
              {metafields.fit && (
                <p className="whitespace-pre-line">{metafields.fit}</p>
              )}
              {metafields.sizeChart?.headers?.length ? (
                <div className="overflow-x-auto rounded-[12px] border border-[#9C7A3F]/25">
                  <table className="w-full border-collapse text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-[#9C7A3F]/25 bg-[#181511] text-xs uppercase tracking-[0.16em] text-[#D4B478]">
                        {metafields.sizeChart.headers.map((h, i) => (
                          <th key={i} scope="col" className="px-3.5 py-2.5 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {metafields.sizeChart.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-b border-[#9C7A3F]/15 last:border-b-0"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3.5 py-2.5 ${
                                cIdx === 0
                                  ? 'font-medium text-[#EFE8DA]'
                                  : 'text-[#EFE8DA]/80'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>
                  Detailed garment measurements for this piece will appear here
                  once added to the <code className="text-[#D4B478]">custom.size_chart</code>{' '}
                  product metafield. For sizing assistance, visit our{' '}
                  <Link
                    to="/contact"
                    onClick={() => setSizeGuideOpen(false)}
                    className="text-[#D4B478] underline"
                  >
                    concierge page
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </section>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
`;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    productType
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    collections(first: 1) {
      nodes {
        id
        title
        handle
      }
    }
    images(first: 10) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
    media(first: 12) {
      nodes {
        __typename
        mediaContentType
        alt
        previewImage {
          id
          url
          altText
          width
          height
        }
        ... on MediaImage {
          id
          image {
            id
            url
            altText
            width
            height
          }
        }
        ... on Video {
          id
          sources {
            url
            mimeType
            format
            height
            width
          }
        }
        ... on ExternalVideo {
          id
          embeddedUrl
          host
        }
      }
    }
    metafields(
      identifiers: [
        {namespace: "custom", key: "fabric"}
        {namespace: "custom", key: "care"}
        {namespace: "custom", key: "fit"}
        {namespace: "custom", key: "highlights"}
        {namespace: "custom", key: "size_chart"}
      ]
    ) {
      id
      namespace
      key
      type
      value
    }
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(
      selectedOptions: $selectedOptions
      ignoreUnknownOptions: true
      caseInsensitiveMatch: true
    ) {
      ...ProductVariant
    }
    adjacentVariants(selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    variants(first: 100) {
      nodes {
        ...ProductVariant
      }
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
`;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
`;

const PRODUCT_RECOMMENDATIONS_QUERY = `#graphql
  query ProductRecommendations(
    $country: CountryCode
    $language: LanguageCode
    $productId: ID!
  ) @inContext(country: $country, language: $language) {
    productRecommendations(productId: $productId) {
      id
      title
      handle
      productType
      availableForSale
      featuredImage {
        id
        url
        altText
        width
        height
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
      compareAtPriceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
    }
  }
`;

/** @typedef {import('./+types/products.$handle').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
/** @typedef {Awaited<ReturnType<typeof action>>} ActionReturnData */
