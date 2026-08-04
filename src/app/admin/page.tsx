'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  Users, 
  Store, 
  MessageSquare, 
  Trash2, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle,
  Activity,
  Award,
  Star
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

export default function AdminPage() {
  const router = useRouter();
  const { user, spas, reviews, appointments } = useStore();
  const [activeTab, setActiveTab] = useState<'stats' | 'spas' | 'reseñas'>('stats');

  // Verify role
  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);

  if (!user || user.role !== 'admin') return null;

  // Moderation state
  const [reviewsList, setReviewsList] = useState(reviews);
  const [spasVerified, setSpasVerified] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setReviewsList(reviews);
  }, [reviews]);

  useEffect(() => {
    const initial: Record<string, boolean> = {};
    spas.forEach(s => {
      initial[s.id] = true;
    });
    setSpasVerified(initial);
  }, [spas]);

  const handleDeleteReview = (id: string) => {
    if (confirm('¿Deseas eliminar este comentario?')) {
      setReviewsList(reviewsList.filter(r => r.id !== id));
    }
  };

  const handleToggleVerifySpa = (id: string) => {
    setSpasVerified(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Stats
  const totalBookings = appointments.length;
  const platformRevenue = totalBookings * 2.50; // Mock platform fee of $2.50 per booking
  const totalSpasCount = spas.length;

  return (
    <div className="flex flex-col min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="px-5 pt-7 pb-5 bg-card border-b border-border/40">
        <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
          Panel de Control Administrador
        </span>
        <h2 className="text-xl font-bold font-outfit mt-1.5 text-foreground flex items-center gap-1.5">
          SpaConnect Admin <ShieldCheck className="w-5 h-5 text-primary" />
        </h2>
        <span className="text-[11px] text-muted-foreground block -mt-0.5">Control de calidad y métricas de plataforma</span>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-border bg-card">
        {[
          { id: 'stats', label: 'Estadísticas' },
          { id: 'spas', label: 'Verificar Spas' },
          { id: 'reseñas', label: 'Moderar Opiniones' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-3 text-xs font-semibold text-center transition-all ${
              activeTab === tab.id
                ? 'text-primary border-b-2 border-primary font-bold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Body */}
      <main className="p-5 flex-1">
        {/* STATS TAB */}
        {activeTab === 'stats' && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Rendimiento Global
            </h3>

            {/* Admin Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card border border-border/60 p-4 rounded-2xl shadow-sm">
                <Users className="w-5 h-5 text-primary mb-2" />
                <span className="text-[9px] uppercase font-bold text-muted-foreground">Usuarios Totales</span>
                <span className="text-lg font-extrabold text-foreground font-outfit mt-1 block">8</span>
              </div>

              <div className="bg-card border border-border/60 p-4 rounded-2xl shadow-sm">
                <Store className="w-5 h-5 text-indigo-500 mb-2" />
                <span className="text-[9px] uppercase font-bold text-muted-foreground">Spas Registrados</span>
                <span className="text-lg font-extrabold text-foreground font-outfit mt-1 block">{totalSpasCount}</span>
              </div>

              <div className="bg-card border border-border/60 p-4 rounded-2xl shadow-sm">
                <Activity className="w-5 h-5 text-emerald-500 mb-2" />
                <span className="text-[9px] uppercase font-bold text-muted-foreground">Reservas Totales</span>
                <span className="text-lg font-extrabold text-foreground font-outfit mt-1 block">{totalBookings}</span>
              </div>

              <div className="bg-card border border-border/60 p-4 rounded-2xl shadow-sm">
                <TrendingUp className="w-5 h-5 text-amber-500 mb-2" />
                <span className="text-[9px] uppercase font-bold text-muted-foreground">Comisiones App</span>
                <span className="text-lg font-extrabold text-foreground font-outfit mt-1 block">${platformRevenue.toFixed(2)}</span>
              </div>
            </div>

            {/* Performance analysis notice */}
            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 mt-2 flex gap-3 items-start">
              <Award className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-foreground">Comisión del 10% Activa</h4>
                <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                  Las transacciones realizadas a través del monedero digital cobran una tasa del 10% sobre la reserva del spa.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VERIFY SPAS TAB */}
        {activeTab === 'spas' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Verificación de Spas Partner
            </h3>

            {spas.map((spa) => {
              const isVerified = spasVerified[spa.id];
              return (
                <div key={spa.id} className="bg-card border border-border/60 p-3.5 rounded-2xl shadow-sm flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs text-foreground truncate">{spa.name}</h4>
                    <span className="text-[10px] text-muted-foreground mt-0.5 block truncate">{spa.address}</span>
                  </div>

                  <button
                    onClick={() => handleToggleVerifySpa(spa.id)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold shadow-sm transition-all flex items-center gap-1 ${
                      isVerified
                        ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                        : 'bg-muted hover:bg-muted/80 text-foreground'
                    }`}
                  >
                    {isVerified ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" /> Verificado
                      </>
                    ) : (
                      'Verificar'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* MODERATE REVIEWS TAB */}
        {activeTab === 'reseñas' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
              Moderación de Reseñas de Clientes
            </h3>

            {reviewsList.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">No hay opiniones por moderar.</p>
            ) : (
              reviewsList.map((rev) => {
                const spa = spas.find(s => s.id === rev.spa_id);
                return (
                  <div key={rev.id} className="bg-card border border-border/60 p-3.5 rounded-xl shadow-sm flex flex-col gap-2 relative">
                    <div className="flex justify-between items-start pr-8">
                      <div>
                        <h4 className="font-bold text-xs text-foreground">{rev.user_name}</h4>
                        <span className="text-[9px] text-muted-foreground">En {spa?.name || 'Spa'} • {rev.date}</span>
                      </div>

                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${idx < rev.rating ? 'fill-current' : 'text-border/40'}`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground italic leading-relaxed">"{rev.comment}"</p>

                    <button
                      onClick={() => handleDeleteReview(rev.id)}
                      className="absolute bottom-3 right-3 w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-colors"
                      title="Eliminar Reseña"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
