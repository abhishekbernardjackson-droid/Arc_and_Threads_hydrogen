import {useEffect, useState} from 'react';

const WORDMARK = 'ARCH & THREAD'.split('');

export default function IntroLoader({reducedMotion, onComplete}) {
  const [lifting, setLifting] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }
    const liftTimer = setTimeout(() => setLifting(true), 1750);
    const doneTimer = setTimeout(() => onComplete(), 2550);
    return () => {
      clearTimeout(liftTimer);
      clearTimeout(doneTimer);
    };
  }, [reducedMotion, onComplete]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[150] flex flex-col items-center justify-center bg-[#14120F] transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        lifting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="flex flex-col items-center rounded-[28px] border border-[#9C7A3F]/50 bg-[#14120F] px-12 py-10 shadow-2xl">
        <svg
          viewBox="0 0 120 110"
          className="h-24 w-24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="56"
            y="8"
            width="8"
            height="8"
            transform="rotate(45 60 12)"
            fill="#D4B478"
            className="at-letter-fade"
            style={{animationDelay: '150ms'}}
          />
          <path
            d="M60 28 L60 92"
            stroke="#D4B478"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="at-needle-draw"
          />
          <path
            d="M24 88 C36 52, 54 42, 86 44 C94 45, 96 24, 72 18"
            stroke="#9C7A3F"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="at-needle-draw"
            style={{animationDelay: '200ms'}}
          />
          <path
            d="M84 36 L84 88 M92 36 L92 88 M78 38 L98 38 M78 88 L98 88"
            stroke="#D4B478"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="at-needle-draw"
            style={{animationDelay: '300ms'}}
          />
        </svg>

        <div className="at-serif mt-4 flex items-center text-2xl font-light tracking-[0.28em] text-[#D4B478] sm:text-3xl">
          {WORDMARK.map((char, idx) => (
            <span
              key={idx}
              className="at-letter-fade inline-block"
              style={{animationDelay: `${450 + idx * 55}ms`}}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </div>

        <p
          className="at-letter-fade mt-2 text-[10px] tracking-[0.38em] text-[#9C7A3F] uppercase"
          style={{animationDelay: '1200ms'}}
        >
          COUTURE / STYLE / STORIES
        </p>
      </div>
    </div>
  );
}
