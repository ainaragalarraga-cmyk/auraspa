'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Heart, Check, ExternalLink, Loader2 } from 'lucide-react';
import BottomNav from '@/components/BottomNav';

const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23fbcfe8"/><stop offset="100%" stop-color="%23e0e7ff"/></linearGradient></defs><rect width="300" height="400" fill="url(%23g)"/><g fill="%23ffffff" opacity="0.6"><path d="M150 160a30 30 0 1 0 0-60 30 30 0 0 0 0 60zm0 20c-40 0-120 20-120 60v30h240v-30c0-40-80-60-120-60z"/></g></svg>`;

interface PinterestItem {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  saves: number;
  board_name: string;
  board_url: string;
}

function TrendsContent() {
  const router = useRouter();
  const [filter, setFilter] = useState<'All' | 'Cabello' | 'Uñas' | 'Maquillaje' | 'Faciales' | 'Masajes'>('All');
  const [savedTrends, setSavedTrends] = useState<string[]>(['pt-1', 'pt-3']);
  const [trendsData, setTrendsData] = useState<PinterestItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTrends() {
      try {
        const response = await fetch('/api/trends');
        const resJson = await response.json();
        if (resJson.success && resJson.data) {
          setTrendsData(resJson.data);
        }
      } catch (err) {
        console.error('Failed to fetch Pinterest boards inspiration:', err);
      } finally {
        setLoading(false);
      }
    }
    loadTrends();
  }, []);

  const handleToggleSaveTrend = (id: string) => {
    const isSaved = savedTrends.includes(id);
    if (isSaved) {
      setSavedTrends(savedTrends.filter((item) => item !== id));
    } else {
      setSavedTrends([...savedTrends, id]);
    }
  };

  const filteredTrends = trendsData.filter((item) => {
    if (filter === 'All') return true;
    // Handle 'Spa' category mapped internally if needed, or keep to requested filters
    return item.category === filter;
  });

  return (
    <div className="flex flex-col min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="px-5 pt-6 pb-4 bg-card border-b border-border/40">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold font-outfit text-foreground flex items-center gap-1.5">
              Tendencias <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            </h2>
            <span className="text-[10px] text-muted-foreground block -mt-0.5">Inspiración real desde tableros de Pinterest</span>
          </div>
          <span className="text-[9px] bg-primary/10 text-primary py-1 px-2.5 rounded-full font-bold uppercase tracking-wider">
            Pinterest Board Live
          </span>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar">
          {(['All', 'Cabello', 'Uñas', 'Maquillaje', 'Faciales', 'Masajes'] as const).map((catName) => (
            <button
              key={catName}
              onClick={() => setFilter(catName)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                filter === catName
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted text-muted-foreground border-border'
              }`}
            >
              {catName === 'All' ? 'Todo' : catName}
            </button>
          ))}
        </div>
      </header>

      {/* Masonry Pinterest Body */}
      <main className="flex-1 p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <span className="text-xs">Extrayendo ideas de Pinterest...</span>
          </div>
        ) : filteredTrends.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground text-xs font-medium">
            No hay tendencias en esta categoría.
          </div>
        ) : (
          <div className="masonry-grid">
            {filteredTrends.map((item, index) => {
              const isSaved = savedTrends.includes(item.id);
              // Alternate item heights for Pinterest effect
              const masonryHeightClass = 
                index % 3 === 0 
                  ? 'masonry-item-tall' 
                  : index % 3 === 1 
                    ? 'masonry-item-short' 
                    : 'masonry-item';

              return (
                <div
                  key={item.id}
                  className={`relative bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm flex flex-col group transition-all duration-300 hover:shadow-md ${masonryHeightClass}`}
                >
                  {/* Image */}
                  <div className="w-full flex-1 relative min-h-0 bg-muted">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src = fallbackSvg;
                      }}
                    />
                    
                    {/* Category Badge overlay */}
                    <span className="absolute top-2 left-2 text-[8px] font-extrabold text-white bg-black/55 px-2 py-0.5 rounded-full backdrop-blur-sm uppercase tracking-wider">
                      {item.category}
                    </span>

                    {/* Favorite Save Button overlay */}
                    <button
                      onClick={() => handleToggleSaveTrend(item.id)}
                      className="absolute top-2 right-2 w-7 h-7 bg-white/80 dark:bg-black/60 rounded-full flex items-center justify-center text-foreground hover:scale-110 active:scale-95 transition-all shadow-sm z-10"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
                    </button>

                    {/* Saves counter overlay (bottom-left) */}
                    <div className="absolute bottom-2 left-2 bg-black/50 text-white text-[8px] font-bold py-0.5 px-1.5 rounded backdrop-blur-sm flex items-center gap-0.5">
                      <Check className="w-2.5 h-2.5 text-primary" />
                      {item.saves + (isSaved ? 1 : 0)} guardados
                    </div>
                  </div>

                  {/* Footer description & board link */}
                  <div className="p-2.5 flex-shrink-0 bg-card border-t border-border/20 flex flex-col gap-1">
                    <p className="text-[11px] font-bold text-foreground leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[9.5px] text-muted-foreground line-clamp-3 leading-snug mt-0.5">
                      {item.description}
                    </p>
                    
                    <div className="flex justify-between items-center border-t border-border/20 pt-1.5 mt-0.5">
                      <span className="text-[8px] text-muted-foreground truncate max-w-[80px] font-medium">
                        📌 {item.board_name}
                      </span>
                      <a
                        href={item.board_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[8px] text-primary font-bold flex items-center gap-0.5 hover:underline"
                      >
                        Ver pin <ExternalLink className="w-2 h-2" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default function TrendsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    }>
      <TrendsContent />
    </Suspense>
  );
}
