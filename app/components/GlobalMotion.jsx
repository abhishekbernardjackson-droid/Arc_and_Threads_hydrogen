import {useEffect, useRef} from 'react';
import {useLocation} from 'react-router';
import {gsapScaleEnter} from '~/lib/gsapSwitch';

/**
 * Global GSAP motion controller mounted once in PageLayout:
 * 1. Smooth fade + scale transition on route / filter query switches.
 * 2. Asynchronous upwards ScrollTrigger reveal for text/cards/controls and
 *    asynchronous fade-in for images across every section & footer on the site.
 */
export default function GlobalMotion({mainRef, reducedMotion = false}) {
  const location = useLocation();
  const isFirstMountRef = useRef(true);

  // 1. Global fade + scale-in transition whenever the route or query switches
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (reducedMotion) return;
    gsapScaleEnter(mainRef?.current, reducedMotion);
  }, [location.pathname, location.search, mainRef, reducedMotion]);

  // 2. Global asynchronous ScrollTrigger reveal (upwards + image fade-in)
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const mainEl = mainRef?.current;
    if (!mainEl) return;

    let ctx;
    let cancelled = false;
    let refreshTimer;

    (async () => {
      const [{default: gsap}, {ScrollTrigger}] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled || !mainRef.current) return;

      gsap.registerPlugin(ScrollTrigger);

      const rootEl = mainEl.closest('.at-couture-root') || mainEl;
      const sections = Array.from(
        rootEl.querySelectorAll('main section, footer'),
      ).filter((sec) => {
        if (sec.id === 'stage-3d') return false;
        if (sec.hasAttribute('data-motion-skip')) return false;
        if (sec.closest('[data-motion-skip]')) return false;

        // Skip the first above-the-fold section on any page (hero, product page, collection grid)
        // so initial product & hero images are ALWAYS immediately visible with zero blank flash
        const rect = sec.getBoundingClientRect();
        if (
          sec.tagName === 'SECTION' &&
          sec === mainEl.querySelector('section') &&
          rect.top < window.innerHeight * 0.6
        ) {
          return false;
        }
        return true;
      });

      ctx = gsap.context(() => {
        sections.forEach((section) => {
          // Cards (product cards, testimonials, collection cards, etc.)
          const cards = Array.from(
            section.querySelectorAll(
              'article, [data-gsap-card], .grid > a, .flex > a.group',
            ),
          ).filter((el) => !el.closest('[data-motion-skip]'));

          const isInsideCard = (el) =>
            cards.some((card) => card !== el && card.contains(el));

          // Non-card text, headings, forms, and action buttons
          const textAndControls = Array.from(
            section.querySelectorAll(
              'h1, h2, h3, p, form, [data-motion="up"]',
            ),
          ).filter(
            (el) =>
              !el.closest('[data-motion-skip]') &&
              !isInsideCard(el) &&
              !el.closest('form')?.isSameNode(el.parentElement),
          );

          // Deduplicate nested elements so nothing animates twice
          const uniqueUpTargets = (items) =>
            items.filter(
              (el, idx) =>
                items.indexOf(el) === idx &&
                !items.some((other) => other !== el && other.contains(el)),
            );

          const upText = uniqueUpTargets(textAndControls);
          const upCards = uniqueUpTargets(cards);
          const images = Array.from(section.querySelectorAll('img')).filter(
            (img) => !img.closest('[data-motion-skip]'),
          );

          if (!upText.length && !upCards.length && !images.length) return;

          if (upText.length) {
            gsap.set(upText, {y: 34, opacity: 0});
          }
          if (upCards.length) {
            gsap.set(upCards, {y: 36, opacity: 0});
          }
          if (images.length) {
            gsap.set(images, {opacity: 0});
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'bottom 10%',
              toggleActions: 'play none none reverse',
              invalidateOnRefresh: true,
            },
          });

          if (upText.length) {
            tl.to(
              upText,
              {
                y: 0,
                opacity: 1,
                duration: 0.78,
                ease: 'power3.out',
                stagger: {each: 0.08, from: 'random'},
                clearProps: 'transform',
              },
              0,
            );
          }

          if (images.length) {
            tl.to(
              images,
              {
                opacity: 1,
                duration: 0.95,
                ease: 'power2.out',
                stagger: {each: 0.1, from: 'center'},
              },
              0.06,
            );
          }

          if (upCards.length) {
            tl.to(
              upCards,
              {
                y: 0,
                opacity: 1,
                duration: 0.82,
                ease: 'power3.out',
                stagger: {each: 0.09, from: 'random'},
                clearProps: 'transform',
              },
              0.1,
            );
          }
        });
      }, rootEl);

      refreshTimer = setTimeout(() => {
        if (!cancelled) ScrollTrigger.refresh();
      }, 250);
    })();

    return () => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
      ctx?.revert();
    };
  }, [location.pathname, location.search, mainRef, reducedMotion]);

  return null;
}
