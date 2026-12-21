import {useEffect, useState} from 'react';

export default function CustomCursor({reducedMotion}) {
  const [pos, setPos] = useState({x: -100, y: -100});
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const onMove = (e) => {
      setPos({x: e.clientX, y: e.clientY});
      setVisible(true);
      const target = e.target;
      if (
        target &&
        typeof target.closest === 'function' &&
        target.closest("a, button, img, [data-cursor='grow']")
      ) {
        setExpanded(true);
      } else {
        setExpanded(false);
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, {passive: true});
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[140] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4B478] transition-[width,height,background-color,opacity] duration-300 ease-out"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
        width: expanded ? '48px' : '16px',
        height: expanded ? '48px' : '16px',
        backgroundColor: expanded
          ? 'rgba(212, 180, 120, 0.14)'
          : 'rgba(212, 180, 120, 0.45)',
      }}
    />
  );
}
