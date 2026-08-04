'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Calendar, Sparkles, User, Settings, ShieldAlert } from 'lucide-react';
import { useStore } from '@/store/useStore';

export default function BottomNav() {
  const pathname = usePathname();
  const user = useStore((state) => state.user);
  const comparedCount = useStore((state) => state.comparedSpas.length);

  // Helper to check active state
  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  // Determine profile path and icon based on user role
  let profilePath = '/login';
  let ProfileIcon = User;
  let profileLabel = 'Perfil';

  if (user) {
    if (user.role === 'spa') {
      profilePath = '/dashboard';
      ProfileIcon = Settings;
      profileLabel = 'Negocio';
    } else if (user.role === 'admin') {
      profilePath = '/admin';
      ProfileIcon = ShieldAlert;
      profileLabel = 'Admin';
    } else {
      profilePath = '/perfil';
      ProfileIcon = User;
      profileLabel = 'Perfil';
    }
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 mx-auto max-w-md h-16 bg-card/90 backdrop-blur-md border-t border-border flex items-center justify-around z-50 px-2 shadow-[0_-4px_24px_rgba(0,0,0,0.04)]">
      {/* 1. Inicio */}
      <Link
        href="/"
        className={`flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 ${
          isActive('/') ? 'text-primary scale-105 font-medium' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Home className="w-5 h-5 mb-0.5" />
        <span className="text-[10px]">Inicio</span>
      </Link>

      {/* 2. Spas / Buscar */}
      <Link
        href="/spas"
        className={`flex flex-col items-center justify-center flex-1 relative h-full transition-all duration-200 ${
          isActive('/spas') ? 'text-primary scale-105 font-medium' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Search className="w-5 h-5 mb-0.5" />
        <span className="text-[10px]">Spas</span>
        {comparedCount > 0 && (
          <span className="absolute top-1 right-4 bg-primary text-primary-foreground text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
            {comparedCount}
          </span>
        )}
      </Link>

      {/* 3. Center Highlighted Reservas Button */}
      <div className="flex-1 flex justify-center -mt-6 z-10">
        <Link
          href={user?.role === 'spa' ? '/dashboard' : '/mis-citas'}
          className={`w-14 h-14 bg-primary text-primary-foreground rounded-full flex flex-col items-center justify-center shadow-lg hover:shadow-xl hover:scale-110 active:scale-95 transition-all duration-300 border-4 border-card ${
            isActive('/mis-citas') ? 'ring-2 ring-primary scale-105' : ''
          }`}
          title="Ver mi calendario de citas"
        >
          <Calendar className="w-6 h-6 text-white" />
        </Link>
      </div>

      {/* 4. Trends */}
      <Link
        href="/trends"
        className={`flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 ${
          isActive('/trends') ? 'text-primary scale-105 font-medium' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Sparkles className="w-5 h-5 mb-0.5" />
        <span className="text-[10px]">Trends</span>
      </Link>

      {/* 5. Perfil / Dashboard / Admin */}
      <Link
        href={profilePath}
        className={`flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 ${
          isActive(profilePath) ? 'text-primary scale-105 font-medium' : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <ProfileIcon className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] truncate max-w-[50px]">{profileLabel}</span>
      </Link>
    </nav>
  );
}
