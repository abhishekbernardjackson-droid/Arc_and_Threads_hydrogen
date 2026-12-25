/**
 * Shared GSAP fade + scale-out / scale-in transition helper for tab, filter,
 * and view switches across Arch & Thread.
 */
let gsapPromise = null;

async function getGsap() {
  if (!gsapPromise) {
    gsapPromise = import('gsap').then((m) => m.default);
  }
  return gsapPromise;
}

/**
 * Smoothly scales & fades out the target element(s), runs `onSwap`, then
 * smoothly scales & fades them back in.
 *
 * @param {HTMLElement | HTMLElement[] | null} targets
 * @param {() => void} onSwap
 * @param {boolean} [reducedMotion=false]
 */
export async function gsapScaleSwitch(targets, onSwap, reducedMotion = false) {
  const list = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);

  if (reducedMotion || typeof window === 'undefined' || list.length === 0) {
    onSwap();
    return;
  }

  const gsap = await getGsap();
  gsap.killTweensOf(list);

  gsap.to(list, {
    opacity: 0,
    scale: 0.96,
    duration: 0.2,
    ease: 'power2.in',
    onComplete: () => {
      onSwap();
      requestAnimationFrame(() => {
        gsap.fromTo(
          list,
          {opacity: 0, scale: 0.96},
          {
            opacity: 1,
            scale: 1,
            duration: 0.36,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      });
    },
  });
}

/**
 * Plays a one-shot GSAP fade + scale-in entrance on a container (used for
 * route changes and URL-driven filter updates).
 *
 * @param {HTMLElement | null} target
 * @param {boolean} [reducedMotion=false]
 */
export async function gsapScaleEnter(target, reducedMotion = false) {
  if (reducedMotion || typeof window === 'undefined' || !target) return;

  const gsap = await getGsap();
  gsap.killTweensOf(target);

  gsap.fromTo(
    target,
    {opacity: 0, scale: 0.975},
    {
      opacity: 1,
      scale: 1,
      duration: 0.4,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    },
  );
}
