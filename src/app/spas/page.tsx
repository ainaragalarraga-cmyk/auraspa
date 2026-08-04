'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  MapPin, 
  Star, 
  Heart, 
  ArrowRightLeft, 
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  HeartCrack
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

export default function SpasPage() {
  const router = useRouter();
  const { 
    spas, 
    services, 
    categories,
    selectedCity,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    priceFilter,
    setPriceFilter,
    ratingFilter,
    setRatingFilter,
    favorites,
    toggleFavorite,
    comparedSpas,
    toggleCompareSpa,
    clearComparison
  } = useStore();

  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  // Filter Logic
  const filteredSpas = spas.filter((spa) => {
    // 1. City Filter
    if (spa.city !== selectedCity) return false;

    // 2. Search Query (matches spa name or address)
    if (searchQuery && !spa.name.toLowerCase().includes(searchQuery.toLowerCase()) && !spa.address.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // 3. Category Filter (Check if spa offers services in this category)
    if (selectedCategory) {
      const categoryId = categories.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase())?.id;
      if (categoryId) {
        const spaServices = services.filter(s => s.spa_id === spa.id && s.category_id === categoryId);
        if (spaServices.length === 0) return false;
      }
    }

    // 4. Rating Filter
    if (ratingFilter && spa.rating < ratingFilter) return false;

    // 5. Price Filter (Check if spa has services under this price)
    if (priceFilter) {
      const spaServices = services.filter(s => s.spa_id === spa.id);
      const minPrice = spaServices.length > 0 ? Math.min(...spaServices.map(s => Number(s.price))) : 0;
      if (minPrice > priceFilter) return false;
    }

    return true;
  });

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background">
      {/* Search Header */}
      <header className="px-5 pt-6 pb-4 bg-card border-b border-border/40 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Buscar Spa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-background border border-border/80 focus:border-primary/80 focus:ring-1 focus:ring-primary rounded-xl text-sm outline-none transition-all shadow-sm"
            />
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
          </div>

          {/* Filter button */}
          <button
            onClick={() => setShowFiltersPanel(!showFiltersPanel)}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
              showFiltersPanel || priceFilter || ratingFilter || selectedCategory
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card border-border hover:bg-muted text-foreground'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Inline Category Tags */}
        <div className="flex gap-2 overflow-x-auto mt-3 no-scrollbar py-0.5">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedCategory === null
                ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                : 'bg-background hover:bg-muted text-muted-foreground border-border'
            }`}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                selectedCategory === cat.name
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-background hover:bg-muted text-muted-foreground border-border'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Collapsible Advanced Filters Panel */}
        {showFiltersPanel && (
          <div className="mt-4 p-4 bg-background border border-border rounded-2xl animate-in slide-in-from-top-3 duration-250 flex flex-col gap-4">
            {/* Price Filter */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">Precio Máximo</span>
              <div className="flex gap-2">
                {[25, 40, 60, null].map((val) => (
                  <button
                    key={val ?? 'any'}
                    onClick={() => setPriceFilter(val)}
                    className={`flex-1 py-1.5 rounded-lg text-xs border font-medium transition-all ${
                      priceFilter === val
                        ? 'bg-primary/10 text-primary border-primary'
                        : 'bg-card border-border text-foreground hover:bg-muted'
                    }`}
                  >
                    {val ? `S${val}` : 'Cualquiera'}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating Filter */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">Calificación Mínima</span>
              <div className="flex gap-2">
                {[4.5, 4.7, 4.9, null].map((val) => (
                  <button
                    key={val ?? 'any'}
                    onClick={() => setRatingFilter(val)}
                    className={`flex-1 py-1.5 rounded-lg text-xs border font-medium transition-all flex items-center justify-center gap-1 ${
                      ratingFilter === val
                        ? 'bg-primary/10 text-primary border-primary'
                        : 'bg-card border-border text-foreground hover:bg-muted'
                    }`}
                  >
                    {val ? (
                      <>
                        <Star className="w-3 h-3 fill-primary text-primary" /> {val}
                      </>
                    ) : (
                      'Cualquiera'
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Reset filters button */}
            {(priceFilter || ratingFilter || selectedCategory) && (
              <button
                onClick={() => {
                  setPriceFilter(null);
                  setRatingFilter(null);
                  setSelectedCategory(null);
                  setShowFiltersPanel(false);
                }}
                className="w-full py-2 bg-muted hover:bg-muted/80 text-foreground font-semibold rounded-xl text-xs transition-colors"
              >
                Limpiar Filtros
              </button>
            )}
          </div>
        )}
      </header>

      {/* Spa list body */}
      <main className="px-5 mt-4 flex flex-col gap-4">
        {filteredSpas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
            <HeartCrack className="w-12 h-12 text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold text-sm">No encontramos spas</h3>
            <p className="text-xs mt-1 px-4">
              Prueba cambiando la ciudad de búsqueda o limpiando los filtros aplicados.
            </p>
          </div>
        ) : (
          filteredSpas.map((spa) => {
            const isFav = favorites.includes(spa.id);
            const isCompared = comparedSpas.includes(spa.id);

            // Get some services to render categories/min prices
            const spaServices = services.filter(s => s.spa_id === spa.id);
            const minPrice = spaServices.length > 0
              ? Math.min(...spaServices.map(s => Number(s.price)))
              : 30;

            let spaCategories = Array.from(
              new Set(
                spaServices.map(s => categories.find(c => c.id === s.category_id)?.name).filter(Boolean)
              )
            ).slice(0, 2);

            if (spaCategories.length === 0 && spa.categories && spa.categories.length > 0) {
              spaCategories = spa.categories.slice(0, 2);
            }

            return (
              <div
                key={spa.id}
                className="bg-card border border-border/80 rounded-2xl p-3 flex gap-3 shadow-sm hover:shadow-md transition-all relative group"
              >
                {/* Compare Checkbox */}
                <div className="absolute top-3 left-3 z-10">
                  <label className="flex items-center justify-center w-6 h-6 rounded-lg bg-white/90 dark:bg-black/70 border border-border cursor-pointer shadow-sm hover:scale-105 active:scale-95 transition-all">
                    <input
                      type="checkbox"
                      checked={isCompared}
                      onChange={() => toggleCompareSpa(spa.id)}
                      className="accent-primary w-3.5 h-3.5 rounded cursor-pointer"
                    />
                  </label>
                </div>

                {/* Favorite Button */}
                <button
                  onClick={() => toggleFavorite(spa.id)}
                  className="absolute top-3 right-3 z-10 w-7 h-7 bg-white/80 dark:bg-black/60 rounded-full flex items-center justify-center text-foreground hover:scale-110 active:scale-95 transition-all shadow-sm"
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
                </button>

                {/* Thumbnail */}
                <Link href={`/spas/${spa.id}`} className="w-24 h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                  <img
                    src={spa.cover_image}
                    alt={spa.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                {/* Info */}
                <div className="flex-1 flex flex-col justify-between min-w-0 pr-6">
                  <div>
                    <h3 className="font-bold text-sm text-foreground truncate group-hover:text-primary transition-colors">
                      {spa.name}
                    </h3>
                    
                    {/* Category badges */}
                    <div className="flex gap-1 mt-1">
                      {spaCategories.length > 0 ? (
                        spaCategories.map((cName) => (
                          <span key={cName} className="text-[9px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md font-medium">
                            {cName}
                          </span>
                        ))
                      ) : (
                        <span className="text-[9px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md font-medium">
                          Servicios
                        </span>
                      )}
                    </div>

                    <p className="text-[10px] text-muted-foreground mt-1.5 flex items-center gap-0.5 truncate">
                      <MapPin className="w-3 h-3 text-muted-foreground/80 flex-shrink-0" />
                      {spa.address}
                    </p>
                  </div>

                  {/* Rating / Pricing footer */}
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/40">
                    <div className="flex items-center gap-0.5 text-[11px] text-amber-500 font-bold">
                      <Star className="w-3 h-3 fill-current" />
                      {spa.rating}
                    </div>

                    <div>
                      <span className="text-[9px] text-muted-foreground font-light mr-1">Desde</span>
                      <span className="text-xs font-extrabold text-foreground font-outfit">${minPrice}</span>
                    </div>
                  </div>
                </div>

                {/* Arrow right link indicator */}
                <Link href={`/spas/${spa.id}`} className="absolute bottom-3 right-3 text-muted-foreground hover:text-primary transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })
        )}
      </main>

      {/* Floating comparison action bar */}
      {comparedSpas.length > 0 && (
        <div className="fixed bottom-20 left-0 right-0 mx-auto max-w-md px-4 z-40 animate-in slide-in-from-bottom-5">
          <div className="bg-card/90 backdrop-blur border border-primary/20 p-3.5 rounded-2xl shadow-xl flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-foreground flex items-center gap-1">
                <ArrowRightLeft className="w-3.5 h-3.5 text-primary" /> Comparar Spas
              </span>
              <span className="text-[10px] text-muted-foreground">
                {comparedSpas.length} {comparedSpas.length === 1 ? 'spa seleccionado' : 'spas seleccionados'} (máx 3)
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={clearComparison}
                className="px-3 py-1.5 bg-muted hover:bg-muted/80 text-foreground font-semibold rounded-lg text-xs transition-colors"
              >
                Limpiar
              </button>
              {comparedSpas.length >= 2 && (
                <button
                  onClick={() => router.push('/comparador')}
                  className="px-4 py-1.5 bg-primary text-primary-foreground font-semibold rounded-lg text-xs hover:bg-primary/95 transition-all shadow-md"
                >
                  Comparar ahora
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom navbar */}
      <BottomNav />
    </div>
  );
}
