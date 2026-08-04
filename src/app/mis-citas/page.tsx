'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  User, 
  Plus, 
  Trash2, 
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useStore, Appointment } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

function MisCitasContent() {
  const router = useRouter();
  const { user, appointments, spas, services, employees, updateAppointmentStatus } = useStore();

  // Selected day for the detail view (default to system day June 8, 2026)
  const [selectedDateStr, setSelectedDateStr] = useState('2026-06-09');
  const [citasList, setCitasList] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch appointments from API on mount
  useEffect(() => {
    async function loadCitas() {
      try {
        const res = await fetch('/api/citas');
        const resData = await res.json();
        if (resData.success && resData.data) {
          // Sync with local state
          setCitasList(resData.data);
        }
      } catch (err) {
        console.error('Failed to load appointments from API:', err);
      } finally {
        setLoading(false);
      }
    }
    
    if (user) {
      loadCitas();
    }
  }, [user, appointments]); // reload if appointments store array changes

  if (!user) return null;

  // Filter appointments for the logged-in client
  const clientCitas = citasList.filter(c => c.user_id === user.id);

  // June 2026 Calendar Details
  // June 1, 2026 is a Monday (1)
  // Total days: 30
  const daysInJune = 30;
  const startDayOffset = 0; // Monday start has 0 offset index

  const calendarDays = Array.from({ length: daysInJune }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `2026-06-${dayNum < 10 ? '0' + dayNum : dayNum}`;
    const dayAppointments = clientCitas.filter(c => c.date === dateStr && c.status !== 'cancelled');
    return {
      dayNum,
      dateStr,
      hasCitas: dayAppointments.length > 0,
      citas: dayAppointments
    };
  });

  const selectedDayCitas = clientCitas.filter(
    c => c.date === selectedDateStr && c.status !== 'cancelled'
  );

  const handleCancel = async (id: string) => {
    if (confirm('¿Estás segura de que deseas cancelar esta reserva?')) {
      updateAppointmentStatus(id, 'cancelled');
      // Update local API sync state
      setCitasList(prev => prev.map(c => c.id === id ? { ...c, status: 'cancelled' } : c));
    }
  };

  return (
    <div className="flex flex-col min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="px-5 pt-6 pb-4 bg-card border-b border-border/40 flex items-center gap-3">
        <button
          onClick={() => router.push('/')}
          className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-muted/85 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-lg font-bold font-outfit text-foreground">Mi Agenda</h2>
          <span className="text-[10px] text-muted-foreground block -mt-0.5">Gestiona tus reservas y horarios</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="p-5 flex-1 flex flex-col gap-4">
        {/* Monthly Calendar Card */}
        <div className="bg-card border border-border/80 rounded-3xl p-4 shadow-sm">
          {/* Calendar Month Header */}
          <div className="flex items-center justify-between mb-4 px-1">
            <span className="text-sm font-bold font-outfit text-foreground flex items-center gap-1.5">
              <CalendarIcon className="w-4 h-4 text-primary" /> Junio 2026
            </span>
            <div className="flex gap-1">
              <button disabled className="p-1 text-muted-foreground/40 cursor-not-allowed"><ChevronLeft className="w-4 h-4" /></button>
              <button disabled className="p-1 text-muted-foreground/40 cursor-not-allowed"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>

          {/* Weekdays */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-muted-foreground mb-2">
            {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map(d => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          {/* June Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const isSelected = selectedDateStr === day.dateStr;
              const hasActiveCita = day.hasCitas;
              
              return (
                <button
                  key={day.dayNum}
                  onClick={() => setSelectedDateStr(day.dateStr)}
                  className={`h-10 rounded-xl relative flex flex-col items-center justify-center text-xs font-semibold font-outfit transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-primary-foreground font-bold shadow-md scale-105'
                      : 'bg-background hover:bg-muted text-foreground'
                  }`}
                >
                  <span>{day.dayNum}</span>
                  {/* Appointment Indicator Dot */}
                  {hasActiveCita && (
                    <span className={`w-1.5 h-1.5 rounded-full absolute bottom-1 ${
                      isSelected ? 'bg-white' : 'bg-primary'
                    }`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Bookings Detail */}
        <div className="flex-1 flex flex-col gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mt-2">
            Citas del día {selectedDateStr.split('-')[2]} de Junio
          </h3>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            </div>
          ) : selectedDayCitas.length === 0 ? (
            <div className="bg-card border border-border/60 p-6 rounded-2xl text-center shadow-sm flex flex-col items-center justify-center my-auto">
              <CalendarIcon className="w-8 h-8 text-muted-foreground/45 mb-2.5" />
              <p className="text-xs text-muted-foreground max-w-[200px] leading-relaxed">
                No tienes citas agendadas para esta fecha.
              </p>
              <button
                onClick={() => router.push('/spas')}
                className="mt-4 px-4 py-2 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-md flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Agendar una nueva cita
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {selectedDayCitas.map((cita) => {
                const spa = spas.find(s => s.id === cita.spa_id);
                const srv = services.find(s => s.id === cita.service_id);
                const emp = employees.find(e => e.id === cita.employee_id);

                let statusColor = 'bg-yellow-500/10 text-yellow-600';
                let statusLabel = 'Pendiente';

                if (cita.status === 'approved') {
                  statusColor = 'bg-emerald-500/10 text-emerald-600';
                  statusLabel = 'Aprobada';
                } else if (cita.status === 'rejected') {
                  statusColor = 'bg-red-500/10 text-red-500';
                  statusLabel = 'Rechazada';
                }

                return (
                  <div
                    key={cita.id}
                    className="bg-card border border-border/80 p-4 rounded-2xl shadow-sm relative flex flex-col gap-3"
                  >
                    {/* Status Badge */}
                    <span className={`absolute top-4 right-4 text-[8px] font-bold px-2 py-0.5 rounded-full ${statusColor}`}>
                      {statusLabel}
                    </span>

                    <div>
                      <h4 className="font-bold text-xs text-foreground font-outfit pr-12">{spa?.name}</h4>
                      <p className="text-[11px] text-muted-foreground font-semibold mt-0.5">{srv?.name}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground border-t border-border/30 pt-2.5">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {cita.time}</span>
                      <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {emp?.name}</span>
                      <span className="flex items-center gap-1 col-span-2"><MapPin className="w-3.5 h-3.5" /> {spa?.address}</span>
                    </div>

                    {/* Cancel action */}
                    {(cita.status === 'pending' || cita.status === 'approved') && (
                      <div className="border-t border-border/30 pt-2 flex justify-end">
                        <button
                          onClick={() => handleCancel(cita.id)}
                          className="text-[9px] text-red-500 hover:text-red-600 font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Cancelar Cita
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

export default function MisCitasPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    }>
      <MisCitasContent />
    </Suspense>
  );
}
