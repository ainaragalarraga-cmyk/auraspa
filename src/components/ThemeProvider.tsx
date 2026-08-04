'use client';

import React, { useEffect } from 'react';
import { useStore } from '@/store/useStore';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const darkMode = useStore((state) => state.darkMode);

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Mobile-first viewport container: center on desktop, full-width on mobile */}
      <div className="mx-auto max-w-md min-h-screen bg-card shadow-xl relative flex flex-col border-x border-border/40 pb-20">
        {children}
      </div>
    </div>
  );
}
