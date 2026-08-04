'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Star, MapPin, Clock, ArrowRight, ShieldCheck, HeartCrack } from 'lucide-react';
import { useStore } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

export default function ComparadorPage() {
  const router = useRouter();
  const { comparedSpas, spas, services, categories, toggleCompareSpa, clearComparison } = useStore();

  const selectedSpas = spas.filter((s) => comparedSpas.includes(s.id));

  return (
    <div className="flex flex-col min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="px-5 pt-6 pb-4 bg-card border-b border-border/40 flex items-center gap-3">
        <button
          onClick={() => router.push('/spas')}
          className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-lg font-bold font-outfit text-foreground">Comparador de Spas</h2>
          <span className="text-[10px] text-muted-foreground block -mt-0.5">Compara servicios, precios y calificaciones</span>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 p-5 flex flex-col">
        {selectedSpas.length === 0 ? (
          <div className="my-auto text-center py-16 text-muted-foreground flex flex-col items-center justify-center">
            <HeartCrack className="w-12 h-12 text-muted-foreground/45 mb-3" />
            <h3 className="font-semibold text-sm">No has seleccionado spas</h3>
            <p className="text-xs mt-1.5 px-6 leading-relaxed">
              Ve al buscador de spas y selecciona las casillas correspondientes para agregarlos al comparador.
            </p>
            <button
              onClick={() => router.push('/spas')}
              className="mt-5 px-5 py-2 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-md"
            >
              Ir al Buscador
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Clear all action */}
            <div className="flex justify-end">
              <button
                onClick={clearComparison}
                className="text-xs text-primary font-semibold hover:underline"
              >
                Limpiar Comparación
              </button>
            </div>

            {/* Comparison Grid (Side by side) */}
            <div className="grid grid-cols-2 gap-3">
              {selectedSpas.map((spa, idx) => {
                const spaServices = services.filter((s) => s.spa_id === spa.id);
                const minPrice = spaServices.length > 0 ? Math.min(...spaServices.map((s) => Number(s.price))) : 30;
                const maxPrice = spaServices.length > 0 ? Math.max(...spaServices.map((s) => Number(s.price))) : 60;
                
                // Mock distance based on index
                const distance = idx === 0 ? '1.2 km' : idx === 1 ? '2.4 km' : '3.8 km';

                return (
                  <div
                    key={spa.id}
                    className="bg-card border border-border/80 rounded-2xl p-3 shadow-sm relative flex flex-col justify-between"
                  >
                    {/* Remove button */}
                    <button
                      onClick={() => toggleCompareSpa(spa.id)}
                      className="absolute top-2 right-2 text-[10px] bg-red-500/10 text-red-500 hover:bg-red-500/20 px-1.5 py-0.5 rounded-md font-semibold transition-colors"
                    >
                      Quitar
                    </button>

                    <div>
                      {/* Image */}
                      <div className="w-full h-24 rounded-xl overflow-hidden bg-muted mb-3">
                        <img
                          src={spa.cover_image}
                          alt={spa.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Name */}
                      <h3 className="font-bold text-xs text-foreground font-outfit truncate pr-8">{spa.name}</h3>
                      
                      {/* Rating */}
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span className="text-xs font-bold text-foreground">{spa.rating}</span>
                      </div>

                      {/* Detail list */}
                      <div className="mt-4 flex flex-col gap-2.5 text-[11px] text-muted-foreground border-t border-border/40 pt-3">
                        <div>
                          <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Rango Precios</span>
                          <span className="font-bold text-foreground font-outfit text-xs mt-0.5 block">
                            ${minPrice} - ${maxPrice}
                          </span>
                        </div>

                        <div>
                          <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Distancia</span>
                          <span className="font-semibold text-foreground flex items-center gap-0.5 mt-0.5">
                            <MapPin className="w-3 h-3 text-primary" /> {distance}
                          </span>
                        </div>

                        <div>
                          <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Horarios</span>
                          <span className="font-semibold text-foreground flex items-center gap-0.5 mt-0.5">
                            <Clock className="w-3 h-3 text-muted-foreground" /> 09:00 - 18:00
                          </span>
                        </div>

                        <div>
                          <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Categorías</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Array.from(
                              new Set(
                                spaServices.map(
                                  (s) => categories.find((c) => c.id === s.category_id)?.name
                                ).filter(Boolean)
                              )
                            ).slice(0, 3).map((cName) => (
                              <span key={cName} className="text-[8px] bg-muted text-muted-foreground px-1 py-0.5 rounded font-medium">
                                {cName}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => router.push(`/spas/${spa.id}`)}
                      className="w-full mt-4 py-2 bg-primary text-primary-foreground font-semibold rounded-xl text-[10px] hover:bg-primary/95 transition-all shadow-sm flex items-center justify-center gap-1"
                    >
                      Reservar <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
