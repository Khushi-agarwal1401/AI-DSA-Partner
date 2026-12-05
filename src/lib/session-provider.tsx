'use client';

import { useSessionStore } from './store';
import { ReactNode, useEffect } from 'react';

export function SessionProvider({ children }: { children: ReactNode }) {
  const reset = useSessionStore((s) => s.reset);

  // Reset on unmount (for development)
  useEffect(() => {
    return () => {
      // Don't reset on unmount in production
    };
  }, []);

  return <>{children}</>;
}