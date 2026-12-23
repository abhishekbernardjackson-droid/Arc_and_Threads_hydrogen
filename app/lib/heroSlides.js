import {sanitizeButtonLink} from '~/lib/redirectSafety';

/**
 * Queries Shopify Metaobjects of type `hero_slide` (Storefront access: public_read).
 * Follows the Hydrogen Metaobjects Cookbook pattern using inline fragments
 * for MediaImage and Video file references.
 */
export const HERO_SLIDES_QUERY = `#graphql
  query HeroSlides($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    metaobjects(type: "hero_slide", first: 20) {
      nodes {
        id
        handle
        media: field(key: "media") {
          reference {
            __typename
            ... on MediaImage {
              id
              alt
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
              alt
              previewImage {
                url
                altText
                width
                height
              }
              sources {
                url
                mimeType
                format
                width
                height
              }
            }
          }
        }
        mobileImage: field(key: "mobile_image") {
          reference {
            __typename
            ... on MediaImage {
              id
              alt
              image {
                id
                url
                altText
                width
                height
              }
            }
          }
        }
        heading: field(key: "heading") {
          value
        }
        subheading: field(key: "subheading") {
          value
        }
        buttonLabel: field(key: "button_label") {
          value
        }
        buttonLink: field(key: "button_link") {
          value
        }
        sortOrder: field(key: "sort_order") {
          value
        }
        active: field(key: "active") {
          value
        }
      }
    }
  }
`;

/**
 * Filters active `hero_slide` metaobjects, normalizes image/video media,
 * sanitizes `button_link`, and sorts ascending by `sort_order`.
 *
 * @param {Array<any> | null | undefined} nodes
 */
export function parseHeroSlides(nodes) {
  if (!Array.isArray(nodes) || nodes.length === 0) return [];

  return nodes
    .map((node, originalIndex) => {
      const isActive =
        String(node?.active?.value ?? '')
          .trim()
          .toLowerCase() === 'true';
      if (!isActive) return null;

      const mediaRef = node?.media?.reference;
      let media = null;

      if (mediaRef?.__typename === 'MediaImage' && mediaRef.image?.url) {
        media = {
          type: 'image',
          image: mediaRef.image,
          alt: mediaRef.alt || mediaRef.image.altText || '',
        };
      } else if (
        mediaRef?.__typename === 'Video' &&
        Array.isArray(mediaRef.sources) &&
        mediaRef.sources.length > 0
      ) {
        const mp4Sources = mediaRef.sources.filter(
          (s) =>
            s?.url &&
            (String(s.mimeType || '').toLowerCase() === 'video/mp4' ||
              String(s.format || '').toLowerCase() === 'mp4'),
        );
        // Prefer highest-resolution mp4 source if multiple exist
        mp4Sources.sort((a, b) => (b.width ?? 0) - (a.width ?? 0));
        const primarySource = mp4Sources[0] || mediaRef.sources[0];

        if (primarySource?.url) {
          media = {
            type: 'video',
            url: primarySource.url,
            mimeType: primarySource.mimeType || 'video/mp4',
            posterUrl: mediaRef.previewImage?.url || null,
            previewImage: mediaRef.previewImage || null,
            alt: mediaRef.alt || mediaRef.previewImage?.altText || '',
          };
        }
      }

      if (!media) return null;

      const mobileRef = node?.mobileImage?.reference;
      const mobileImage =
        mobileRef?.__typename === 'MediaImage' && mobileRef.image?.url
          ? mobileRef.image
          : null;

      const heading = String(node?.heading?.value ?? '').trim();
      const subheading = String(node?.subheading?.value ?? '').trim();
      const buttonLabel = String(node?.buttonLabel?.value ?? '').trim();
      const buttonLink = sanitizeButtonLink(node?.buttonLink?.value);

      const parsedOrder = Number.parseInt(
        String(node?.sortOrder?.value ?? ''),
        10,
      );
      const sortOrder = Number.isFinite(parsedOrder)
        ? parsedOrder
        : Number.MAX_SAFE_INTEGER;

      return {
        id: node.id || `hero-slide-${originalIndex}`,
        handle: node.handle || '',
        media,
        mobileImage,
        heading,
        subheading,
        buttonLabel,
        buttonLink,
        sortOrder,
        originalIndex,
      };
    })
    .filter(Boolean)
    .sort((a, b) =>
      a.sortOrder !== b.sortOrder
        ? a.sortOrder - b.sortOrder
        : a.originalIndex - b.originalIndex,
    );
}
