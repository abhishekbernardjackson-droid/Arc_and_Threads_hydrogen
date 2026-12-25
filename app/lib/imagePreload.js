/**
 * Client-side browser image preloader & session cache tracker.
 * Warms all product/gallery photos into the browser cache so switching photos
 * or viewing collections renders smoothly without blank flashes.
 */
const loadedUrlCache = new Set();

export function areImagesCached(urls = []) {
  if (!urls.length) return true;
  return urls.every((url) => loadedUrlCache.has(url));
}

export function preloadImageUrls(urls = [], timeoutMs = 1500) {
  if (typeof window === 'undefined' || !urls.length) {
    return Promise.resolve();
  }

  const unique = Array.from(new Set(urls.filter(Boolean)));
  const pending = unique.filter((url) => !loadedUrlCache.has(url));
  if (pending.length === 0) {
    return Promise.resolve();
  }

  const loaders = pending.map(
    (url) =>
      new Promise((resolve) => {
        const img = new window.Image();
        const done = () => {
          loadedUrlCache.add(url);
          resolve();
        };
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(done);
          } else {
            done();
          }
        };
        img.onerror = done;
        img.decoding = 'async';
        img.src = url;
        if (img.complete) {
          done();
        }
      }),
  );

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    const timer = setTimeout(finish, timeoutMs);
    Promise.all(loaders).finally(() => {
      clearTimeout(timer);
      finish();
    });
  });
}
