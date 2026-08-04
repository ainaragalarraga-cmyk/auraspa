'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  MapPin, 
  ChevronDown, 
  Search, 
  ChevronRight, 
  Star, 
  Heart, 
  Sparkles,
  Scissors,
  Footprints,
  UserCheck,
  Smile,
  Compass,
  ArrowRight,
  LogOut,
  Bell
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

export default function HomePage() {
  const router = useRouter();
  const { 
    user, 
    logout,
    spas, 
    categories, 
    selectedCity, 
    setSelectedCity,
    searchQuery,
    setSearchQuery,
    setSelectedCategory,
    favorites,
    toggleFavorite,
    darkMode,
    toggleDarkMode,
    notifications
  } = useStore();

  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const cities = ['Samborondón', 'Guayaquil', 'Quito'];

  const handleCategoryClick = (categoryName: string) => {
    setSelectedCategory(categoryName);
    router.push('/spas');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/spas');
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  // SCREEN 1: WELCOME SCREEN (If no user is logged in)
  if (!user) {
    return (
      <div className="flex flex-col min-h-screen justify-between px-6 py-12 bg-gradient-to-b from-card to-background relative overflow-hidden">
        {/* Decorative Flower Background elements */}
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-10 -left-10 w-48 h-48 rounded-full bg-primary/10 blur-3xl" />

        {/* Brand Header */}
        <div className="flex flex-col items-center mt-12 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-wider font-outfit text-foreground uppercase">
            Aura
          </h1>
          <p className="text-sm font-light tracking-[0.2em] text-muted-foreground uppercase -mt-1">
            - Spa & Beauty -
          </p>
        </div>

        {/* Welcome Text */}
        <div className="my-8 text-center">
          <h2 className="text-2xl font-semibold font-outfit text-foreground">
            Bienvenid@
          </h2>
          <p className="text-muted-foreground mt-2 text-sm max-w-xs mx-auto">
            Descubre y reserva citas en los mejores spas y peluquerías en un solo clic.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4 w-full">
          <Link
            href="/login?mode=login"
            className="w-full py-3.5 bg-primary text-primary-foreground font-semibold rounded-full shadow-lg hover:shadow-primary/20 hover:bg-primary/90 transition-all duration-300 text-center flex items-center justify-center gap-2"
          >
            Iniciar sesión <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login?mode=register"
            className="w-full py-3.5 bg-card hover:bg-muted text-foreground border border-border font-semibold rounded-full transition-all duration-300 text-center"
          >
            Crear cuenta
          </Link>

          {/* Social Sign-in Divider */}
          <div className="flex items-center my-4">
            <div className="flex-grow border-t border-border/80"></div>
            <span className="px-3 text-xs text-muted-foreground uppercase tracking-wider">o continúa con</span>
            <div className="flex-grow border-t border-border/80"></div>
          </div>

          {/* Social Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => useStore.getState().loginWithGoogle()}
              className="flex-1 py-3 bg-card hover:bg-muted border border-border rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              Google
            </button>
            <button
              onClick={() => useStore.getState().loginWithApple()}
              className="flex-1 py-3 bg-card hover:bg-muted border border-border rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 fill-foreground" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.23.67-2.95 1.49-.65.73-1.22 1.87-1.07 2.99 1.12.09 2.27-.55 3.03-1.42z"/>
              </svg>
              Apple
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 2: HOME SCREEN (If user is authenticated)
  return (
    <div className="flex flex-col min-h-screen pb-20 bg-background">
      {/* 1. Header (Location selector + Theme/Notification actions) */}
      <header className="px-5 pt-6 pb-4 bg-card border-b border-border/40 relative">
        <div className="flex items-center justify-between">
          {/* Location Selector */}
          <div className="relative">
            <button 
              onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
              className="flex items-center gap-1.5 text-left group"
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-0.5 text-xs text-muted-foreground font-medium">
                  {selectedCity} <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
                </div>
                <span className="text-[10px] text-muted-foreground block -mt-0.5 font-light">
                  solo locales de {selectedCity}
                </span>
              </div>
            </button>

            {cityDropdownOpen && (
              <div className="absolute top-12 left-0 w-40 bg-card border border-border shadow-lg rounded-xl py-1 z-30 animate-in fade-in slide-in-from-top-2">
                {cities.map((city) => (
                  <button
                    key={city}
                    onClick={() => {
                      setSelectedCity(city);
                      setCityDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs hover:bg-muted transition-colors ${
                      selectedCity === city ? 'text-primary font-semibold' : 'text-foreground'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions (Notifications & Dark Mode) */}
          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-primary/10 hover:text-primary transition-all"
              title="Cambiar Modo"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-primary/10 hover:text-primary transition-all relative"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-primary rounded-full text-[8px] font-bold text-white flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-10 w-64 bg-card border border-border shadow-xl rounded-xl p-3 z-30 max-h-72 overflow-y-auto">
                  <div className="flex justify-between items-center mb-2 pb-2 border-b border-border">
                    <span className="text-xs font-semibold">Notificaciones</span>
                    <button 
                      onClick={() => useStore.getState().markAllNotificationsAsRead()}
                      className="text-[10px] text-primary hover:underline"
                    >
                      Leídas
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground text-center py-4">Aún no tienes notificaciones.</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {notifications.map((n) => (
                        <div key={n.id} className={`p-2 rounded-lg text-[11px] ${n.read ? 'bg-muted/40' : 'bg-primary/5 border-l-2 border-primary'}`}>
                          <div className="font-semibold text-foreground flex justify-between">
                            {n.title}
                            <span className="text-[9px] text-muted-foreground font-normal">{n.date}</span>
                          </div>
                          <p className="text-muted-foreground mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Logout */}
            <button
              onClick={logout}
              className="w-8 h-8 rounded-full bg-muted hover:bg-red-500/10 hover:text-red-500 flex items-center justify-center transition-all text-muted-foreground"
              title="Cerrar Sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Brand/Subtitle */}
        <div className="mt-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-muted-foreground block font-medium">
              Hola, {user.name.split(' ')[0]} 👋
            </span>
            <h2 className="text-2xl font-bold font-outfit tracking-tight text-foreground flex items-center gap-1 mt-0.5">
              {selectedCity} <span className="text-primary text-[10px] bg-primary/10 py-0.5 px-1.5 rounded-full font-sans font-normal uppercase tracking-wider">beauty & wellness</span>
            </h2>
          </div>
          {user.avatar_url ? (
            <img 
              onClick={() => router.push('/perfil')}
              src={user.avatar_url} 
              alt={user.name} 
              className="w-10 h-10 rounded-full object-cover border-2 border-primary/20 cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-sm" 
            />
          ) : (
            <div 
              onClick={() => router.push('/perfil')}
              className="w-10 h-10 rounded-full bg-primary/10 border-2 border-primary/20 text-primary font-bold text-sm flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-sm uppercase"
            >
              {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
          )}
        </div>
      </header>

      {/* 2. Search Bar Form */}
      <form onSubmit={handleSearchSubmit} className="px-5 mt-4">
        <div className="relative">
          <input
            type="text"
            placeholder="¿Qué servicio quieres reservar?"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-card border border-border/80 focus:border-primary/80 focus:ring-1 focus:ring-primary rounded-xl text-sm transition-all shadow-sm outline-none"
          />
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
        </div>
      </form>

      {/* 3. Category Grid */}
      <section className="px-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold font-outfit text-foreground uppercase tracking-wider">
            Categorías
          </h3>
          <Link href="/spas" className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5">
            Ver todas <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'Uñas', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=400', tag: 'Manicura & Cuidado' },
            { name: 'Cabello', image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=400', tag: 'Cortes & Color' },
            { name: 'Maquillaje', image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=400', tag: 'Social & Novias' },
            { name: 'Masajes', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400', tag: 'Spa & Bienestar' },
          ].map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategoryClick(cat.name)}
              className="relative h-24 rounded-2xl overflow-hidden group shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 text-left cursor-pointer"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/15 group-hover:from-black/85 transition-colors" />
              <div className="absolute inset-x-3.5 bottom-3 text-white flex flex-col z-10">
                <span className="text-[9px] uppercase tracking-wider text-primary font-bold">{cat.tag}</span>
                <span className="text-sm font-extrabold font-outfit mt-0.5">{cat.name}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Most Visited Section */}
      <section className="mt-6 pl-5">
        <div className="flex items-center justify-between pr-5 mb-3">
          <h3 className="text-sm font-semibold font-outfit text-foreground uppercase tracking-wider flex items-center gap-1">
            Los más visitados 🔥
          </h3>
        </div>

        {/* Horizontal Scrolling Row */}
        <div className="flex gap-4 overflow-x-auto pr-5 pb-3 no-scrollbar snap-x snap-mandatory">
          {spas
            .filter(spa => spa.city === selectedCity)
            .map((spa) => {
              // Get average pricing or services count for this spa
              const spaServices = useStore.getState().services.filter(s => s.spa_id === spa.id);
              const minPrice = spaServices.length > 0 
                ? Math.min(...spaServices.map(s => Number(s.price))) 
                : 30;

              const isFav = favorites.includes(spa.id);

              return (
                <div
                  key={spa.id}
                  className="flex-shrink-0 w-44 bg-card border border-border/80 rounded-2xl overflow-hidden snap-start shadow-sm relative group hover:shadow-md transition-all duration-300"
                >
                  {/* Favorite toggle */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      toggleFavorite(spa.id);
                    }}
                    className="absolute top-2 right-2 z-10 w-7 h-7 bg-white/80 dark:bg-black/60 rounded-full flex items-center justify-center text-foreground hover:scale-110 active:scale-95 transition-all shadow-sm"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
                  </button>

                  <Link href={`/spas/${spa.id}`} className="block">
                    {/* Spa cover picture */}
                    <div className="w-full h-28 relative bg-muted">
                      <img
                        src={spa.cover_image}
                        alt={spa.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="p-3">
                      <h4 className="font-semibold text-xs text-foreground truncate">{spa.name}</h4>
                      
                      {/* Rating */}
                      <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground">
                        <div className="flex items-center text-amber-500">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="font-bold ml-0.5 text-foreground">{spa.rating}</span>
                        </div>
                        <span>•</span>
                        <span className="truncate">{spa.address.split(',')[0]}</span>
                      </div>

                      {/* Pricing Tag */}
                      <div className="mt-2.5 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-muted-foreground block -mb-0.5">Desde</span>
                          <span className="text-xs font-bold text-foreground font-outfit">${minPrice}</span>
                        </div>
                        <span className="text-[10px] bg-primary/10 text-primary py-0.5 px-2 rounded-full font-medium">
                          Reservar
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
        </div>
      </section>

      {/* 5. Special Ad/Promotion banner */}
      <section className="px-5 mt-4">
        <div className="w-full bg-gradient-to-r from-primary to-rose-400 text-primary-foreground p-4 rounded-3xl shadow-md relative overflow-hidden flex items-center justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full translate-x-8 -translate-y-8" />
          <div className="z-10 max-w-[65%]">
            <span className="text-[9px] uppercase tracking-wider font-bold bg-white/20 px-2 py-0.5 rounded-full">Oferta del Día</span>
            <h4 className="text-sm font-bold font-outfit mt-1.5 leading-tight">20% OFF en tu primera reserva de uñas</h4>
            <Link href="/spas" className="inline-flex items-center gap-1 text-[10px] font-bold bg-white text-primary px-3 py-1 rounded-full mt-2.5 hover:bg-muted transition-colors">
              Explorar spas <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-16 h-16 flex items-center justify-center text-3xl z-10 animate-bounce">💅</div>
        </div>
      </section>

      {/* Persistent bottom nav bar */}
      <BottomNav />
    </div>
  );
}
