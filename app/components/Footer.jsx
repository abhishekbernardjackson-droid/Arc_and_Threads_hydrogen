import {Suspense, useState} from 'react';
import {Await, Link} from 'react-router';
import {STORE_CONFIG} from '~/config/storeConfig';

const HOUSE_LINKS = [
  {to: '/contact', label: 'Contact'},
  {to: '/cart', label: 'Bag & Checkout'},
];

const HIDDEN_FOOTER_LINK_RE = /\b(search|catalogue|catalog|home)\b/i;

/**
 * @param {{
 *   footer: Promise<any>;
 *   header?: any;
 *   publicStoreDomain?: string;
 *   reducedMotion?: boolean;
 * }}
 */
export function Footer({
  footer: footerPromise,
  header,
  publicStoreDomain,
}) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const primaryDomainUrl = header?.shop?.primaryDomain?.url;

  return (
    <footer className="border-t border-[#9C7A3F]/30 bg-[#100E0C] px-6 pb-14 pt-[100px]">
      <div className="mx-auto max-w-7xl">
        {/* Columns */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Newsletter */}
          <div className="md:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4B478]">
              Private Dispatch
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#EFE8DA]/75">
              New drops and private fittings. Sent quietly.
            </p>
            {subscribed ? (
              <p className="mt-5 text-xs tracking-wider text-[#D4B478]">
                Thank you. You are on the Arch &amp; Thread private list.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="mt-5 flex max-w-md flex-col gap-3 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 rounded-[16px] border border-[#9C7A3F]/40 bg-[#14120F] px-4 py-3 text-xs text-[#EFE8DA] placeholder:text-[#EFE8DA]/40 focus:border-[#D4B478] focus:outline-none"
                />
                <button
                  type="submit"
                  className="at-btn-fill rounded-[16px] border border-[#9C7A3F] px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-[#EFE8DA]"
                >
                  Join
                </button>
              </form>
            )}
          </div>

          {/* House Links */}
          <div className="md:col-span-4">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4B478]">
              The House
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-[#EFE8DA]/75">
              {HOUSE_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  prefetch="intent"
                  className="text-left transition hover:text-[#D4B478]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact & Social */}
          <div className="md:col-span-3">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#D4B478]">
              Contact
            </p>
            <div className="mt-4 flex flex-col gap-3 text-xs text-[#EFE8DA]/75">
              {STORE_CONFIG.contactEmail ? (
                <a
                  href={`mailto:${STORE_CONFIG.contactEmail}`}
                  className="transition hover:text-[#D4B478]"
                >
                  {STORE_CONFIG.contactEmail}
                </a>
              ) : null}
              {STORE_CONFIG.contactPhone ? (
                <a
                  href={`tel:${STORE_CONFIG.contactPhone.replace(/\s+/g, '')}`}
                  className="transition hover:text-[#D4B478]"
                >
                  {STORE_CONFIG.contactPhone}
                </a>
              ) : null}
              <a
                href="https://instagram.com"
                rel="noopener noreferrer"
                target="_blank"
                className="transition hover:text-[#D4B478]"
              >
                Instagram — @archandthread
              </a>
              <Suspense fallback={null}>
                <Await resolve={footerPromise}>
                  {(footer) => {
                    const filteredItems = (footer?.menu?.items ?? []).filter(
                      (item) => {
                        if (!item?.url) return false;
                        const title = String(item.title || '').trim();
                        const urlStr = String(item.url || '').trim();
                        if (HIDDEN_FOOTER_LINK_RE.test(title)) return false;
                        if (/\/search(\?|$|\/)/i.test(urlStr)) return false;
                        return true;
                      },
                    );

                    return filteredItems.length ? (
                      filteredItems.map((item) => {
                        const url =
                          item.url.includes('myshopify.com') ||
                          (publicStoreDomain &&
                            item.url.includes(publicStoreDomain)) ||
                          (primaryDomainUrl &&
                            item.url.includes(primaryDomainUrl))
                            ? new URL(item.url).pathname
                            : item.url;
                        const isExternal = !url.startsWith('/');
                        return isExternal ? (
                          <a
                            key={item.id}
                            href={url}
                            rel="noopener noreferrer"
                            target="_blank"
                            className="transition hover:text-[#D4B478]"
                          >
                            {item.title}
                          </a>
                        ) : (
                          <Link
                            key={item.id}
                            to={url}
                            prefetch="intent"
                            className="transition hover:text-[#D4B478]"
                          >
                            {item.title}
                          </Link>
                        );
                      })
                    ) : (
                      <Link
                        to="/policies"
                        prefetch="intent"
                        className="transition hover:text-[#D4B478]"
                      >
                        Store Policies
                      </Link>
                    );
                  }}
                </Await>
              </Suspense>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#9C7A3F]/15 pt-8 text-[11px] text-[#EFE8DA]/50 sm:flex-row">
          <span>© 2026 ARCH &amp; THREAD</span>
          <span className="tracking-[0.22em] uppercase text-[#9C7A3F]">
            Crafted with precision
          </span>
        </div>
      </div>
    </footer>
  );
}
