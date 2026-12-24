import {Suspense, useEffect, useRef, useState} from 'react';
import {Await, Link} from 'react-router';
import {STORE_CONFIG} from '~/config/storeConfig';

const HOUSE_LINKS = [
  {to: '/collections/all', label: 'Catalogue'},
  {to: '/contact', label: 'Contact'},
  {to: '/cart', label: 'Bag & Checkout'},
];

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
  reducedMotion = false,
}) {
  const footerRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setProgress(1);
      return;
    }
    const onScroll = () => {
      if (!footerRef.current) return;
      const rect = footerRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.7)));
      setProgress(raw);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const tracking = reducedMotion ? '0.18em' : `${0.48 - progress * 0.3}em`;
  const primaryDomainUrl = header?.shop?.primaryDomain?.url;

  return (
    <footer
      ref={footerRef}
      className="border-t border-[#9C7A3F]/30 bg-[#100E0C] px-6 pb-14 pt-20"
    >
      <div className="mx-auto max-w-7xl">
        {/* Large Wordmark tracking in on scroll */}
        <div className="overflow-hidden border-b border-[#9C7A3F]/20 pb-12 text-center">
          <h2
            className="at-serif text-4xl font-light text-[#D4B478] transition-[letter-spacing] duration-700 ease-out sm:text-6xl lg:text-8xl"
            style={{letterSpacing: tracking}}
          >
            ARCH &amp; THREAD
          </h2>
          <p className="mt-3 text-[10px] tracking-[0.35em] text-[#9C7A3F] uppercase">
            COUTURE / STYLE / STORIES
          </p>
        </div>

        {/* Columns */}
        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-12">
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
                  {(footer) =>
                    footer?.menu?.items?.length ? (
                      footer.menu.items.map((item) => {
                        if (!item.url) return null;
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
                    )
                  }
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
