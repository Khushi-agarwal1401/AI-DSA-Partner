'use client';

import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getEffectiveDark(): boolean {
  if (typeof document === 'undefined') return false;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.content ?? 'light dark';
  if (content === 'dark') return true;
  if (content === 'light') return false;
  return getSystemPrefersDark();
}

export function ThemeToggle() {
  const [label, setLabel] = useState('Toggle color theme');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const activeTransitionRef = useRef<unknown>(null);

  useEffect(() => {
    const updateLabel = () => {
      setLabel(getEffectiveDark() ? 'Switch to light theme' : 'Switch to dark theme');
    };
    updateLabel();

    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'color-scheme') return;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta) {
        meta.content =
          e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark';
      }
      updateLabel();
    };

    mql.addEventListener('change', updateLabel);
    window.addEventListener('storage', onStorage);
    return () => {
      mql.removeEventListener('change', updateLabel);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const applyThemeChange = () => {
    const systemDark = getSystemPrefersDark();
    const currentlyDark = getEffectiveDark();
    const target = currentlyDark ? 'light' : 'dark';
    const matchesSystem = (target === 'dark') === systemDark;

    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    try {
      if (matchesSystem) {
        localStorage.removeItem('color-scheme');
        if (meta) meta.content = 'light dark';
      } else {
        localStorage.setItem('color-scheme', target);
        if (meta) meta.content = target;
      }
    } catch {
      if (meta) meta.content = matchesSystem ? 'light dark' : target;
    }

    setLabel(target === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  };

  const handleToggle = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (!doc.startViewTransition || prefersReduced) {
      applyThemeChange();
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 36;
    const y = rect ? rect.top + rect.height / 2 : 28;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-r', `${maxRadius}px`);
    root.classList.add('theme-view-transition');

    const transition = doc.startViewTransition(() => {
      applyThemeChange();
    });
    activeTransitionRef.current = transition;

    transition.finished.finally(() => {
      if (activeTransitionRef.current === transition) {
        root.classList.remove('theme-view-transition');
      }
    });
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleToggle}
      aria-label={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-panel-muted/60 text-text-secondary hover:bg-panel-muted hover:text-text"
    >
      <span className="theme-icon-sun" aria-hidden="true">
        <Sun className="h-4.5 w-4.5" />
      </span>
      <span className="theme-icon-moon" aria-hidden="true">
        <Moon className="h-4.5 w-4.5" />
      </span>
    </button>
  );
}
