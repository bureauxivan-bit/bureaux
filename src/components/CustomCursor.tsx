'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// Routes that keep the native OS cursor: admin, client portal, auth and the
// quiz ad landing (paid traffic must never hunt for an invisible pointer).
const NATIVE_CURSOR = ['/admin', '/miy-proekt', '/login', '/register', '/quiz'];
const usesNativeCursor = (path: string) =>
  NATIVE_CURSOR.some((p) => path === p || path.startsWith(p + '/'));

export function CustomCursor() {
  const pathname = usePathname();
  const native = usesNativeCursor(pathname);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dotRef  = useRef<HTMLDivElement>(null);
  const mouse   = useRef({ x: -300, y: -300 });
  const rafRef  = useRef<number>(0);

  useEffect(() => {
    if (native) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    // The OS cursor is hidden only while this class is set (see globals.css),
    // so any route that skips it falls back to the normal cursor.
    const root = document.documentElement;
    root.classList.add('custom-cursor');

    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };

    const enter = () => dotRef.current?.classList.add('scale-[2.5]', 'opacity-30');
    const leave = () => dotRef.current?.classList.remove('scale-[2.5]', 'opacity-30');

    const bindHover = () => {
      document.querySelectorAll('a, button, [role="button"], input, textarea, select').forEach((el) => {
        el.addEventListener('mouseenter', enter);
        el.addEventListener('mouseleave', leave);
      });
    };
    bindHover();

    const observer = new MutationObserver(bindHover);
    observer.observe(document.body, { childList: true, subtree: true });

    const animate = () => {
      if (wrapRef.current) {
        wrapRef.current.style.transform =
          `translate3d(${mouse.current.x}px, ${mouse.current.y}px, 0)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    document.addEventListener('mousemove', onMove);
    return () => {
      document.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
      root.classList.remove('custom-cursor');
    };
  }, [pathname, native]);

  if (native) return null;

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none fixed left-0 top-0 z-[9999]"
      style={{ willChange: 'transform', transform: 'translate3d(-300px, -300px, 0)' }}
    >
      <div
        ref={dotRef}
        className="h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink transition-[transform,opacity] duration-300"
      />
    </div>
  );
}
