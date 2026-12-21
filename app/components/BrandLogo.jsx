/**
 * Shared Arch & Thread Vector Logo (Icon on Left + Large Serif Wordmark on Right)
 * Transparent background — adapts seamlessly to any navbar background color.
 */
export function ArchThreadIcon({
  color = 'currentColor',
  className = 'h-10 w-10',
}) {
  return (
    <svg
      viewBox="0 0 120 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{color}}
      aria-hidden="true"
    >
      <rect
        x="56"
        y="7"
        width="8"
        height="8"
        transform="rotate(45 60 11)"
        fill="currentColor"
      />
      <path
        d="M60 22 C72 22, 82 29, 89 39"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M74 10 C84 15, 92 23, 98 32"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <line
        x1="16"
        y1="48"
        x2="36"
        y2="48"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <line
        x1="12"
        y1="88"
        x2="38"
        y2="88"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M60 34 C62.5 52, 62.5 72, 60 92 C57.5 72, 57.5 52, 60 34 Z"
        fill="currentColor"
      />
      <path
        d="M36 82 C46 60, 62 42, 86 45"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line
        x1="88"
        y1="44"
        x2="88"
        y2="88"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line
        x1="98"
        y1="44"
        x2="98"
        y2="88"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line
        x1="81"
        y1="48"
        x2="105"
        y2="48"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <line
        x1="80"
        y1="88"
        x2="106"
        y2="88"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function BrandLogo({
  iconColor = '#D4B478',
  textColor = '#D4B478',
  taglineColor = '#9C7A3F',
  fontFamily = "'Cormorant Garamond', Georgia, serif",
  showTagline = true,
  size = 'md',
}) {
  const iconCls =
    size === 'lg'
      ? 'h-8 w-8 sm:h-12 sm:w-12'
      : size === 'sm'
        ? 'h-6 w-6 sm:h-7 sm:w-7'
        : 'h-7 w-7 sm:h-10 sm:w-10';
  const titleCls =
    size === 'lg'
      ? 'text-base sm:text-2xl md:text-3xl tracking-[0.14em] sm:tracking-[0.22em]'
      : size === 'sm'
        ? 'text-sm sm:text-lg tracking-[0.14em] sm:tracking-[0.2em]'
        : 'text-sm sm:text-xl md:text-2xl tracking-[0.14em] sm:tracking-[0.2em]';

  return (
    <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
      <ArchThreadIcon color={iconColor} className={`${iconCls} shrink-0`} />
      <div className="min-w-0 leading-none">
        <span
          className={`block whitespace-nowrap font-medium uppercase ${titleCls}`}
          style={{fontFamily, color: textColor}}
        >
          ARCH &amp; THREAD
        </span>
        {showTagline && (
          <span
            className="mt-1 hidden whitespace-nowrap text-[8px] font-medium tracking-[0.24em] uppercase sm:block sm:text-[9px] sm:tracking-[0.34em]"
            style={{color: taglineColor}}
          >
            COUTURE / STYLE / STORIES
          </span>
        )}
      </div>
    </div>
  );
}
