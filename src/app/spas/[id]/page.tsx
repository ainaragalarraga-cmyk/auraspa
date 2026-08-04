'use client';

import React, { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  Clock, 
  User, 
  Calendar as CalendarIcon, 
  Check, 
  Heart,
  ChevronRight,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SpaDetailPage({ params }: PageProps) {
  // Resolve params promise in Next.js 15
  const resolvedParams = use(params);
  const spaId = resolvedParams.id;
  
  const router = useRouter();
  const { 
    spas, 
    services, 
    categories, 
    employees, 
    reviews, 
    favorites, 
    toggleFavorite,
    bookingState,
    setBookingSpa,
    setBookingService,
    setBookingEmployee,
    setBookingDate,
    setBookingTime,
    confirmBooking,
    addReview,
    user,
    activeDiscount: storeActiveDiscount,
    setPaymentMethod,
    setCardDetails
  } = useStore();

  const activeDiscount = user?.firstBookingDiscountAvailable ? 0.2 : (user?.is_premium ? 0.1 : 0.0);

  const spa = spas.find((s) => s.id === spaId);
  const spaServices = services.filter((s) => s.spa_id === spaId);
  const spaEmployees = employees.filter((e) => e.spa_id === spaId);
  const spaReviews = reviews.filter((r) => r.spa_id === spaId);

  const isFav = favorites.includes(spaId);

  // Local UI states
  const [activeTab, setActiveTab] = useState<'services' | 'about' | 'reviews'>('services');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [confirmedBookingDetails, setConfirmedBookingDetails] = useState<{
    serviceName: string;
    date: string;
    time: string;
    employeeName: string;
    paymentMethod: string;
    pricePaid: number;
    originalPrice: number;
    hasDiscount: boolean;
    discountRate: number;
  } | null>(null);
  
  // Review input states
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  // Booking Wizard Steps and Checkout states
  const [bookingStep, setBookingStep] = useState<1 | 2 | 3>(1);
  const [paymentMethodLocal, setPaymentMethodLocal] = useState<'card' | 'local' | null>(null);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [saveCardCheckbox, setSaveCardCheckbox] = useState(true);
  const [selectedSavedCardIndex, setSelectedSavedCardIndex] = useState<number>(-1);
  const [cardErrors, setCardErrors] = useState<{ holder?: string; number?: string; expiry?: string; cvv?: string }>({});

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formattedValue);
    if (cardErrors.number) setCardErrors(prev => ({ ...prev, number: undefined }));
  };

  const handleCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (value.length > 2) value = `${value.slice(0, 2)}/${value.slice(2)}`;
    setCardExpiry(value);
    if (cardErrors.expiry) setCardErrors(prev => ({ ...prev, expiry: undefined }));
  };

  const handleCardCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setCardCvv(value);
    if (cardErrors.cvv) setCardErrors(prev => ({ ...prev, cvv: undefined }));
  };

  const validateCardForm = () => {
    const errors: typeof cardErrors = {};
    if (selectedSavedCardIndex !== -1) {
      setCardErrors({});
      return true;
    }
    if (!cardHolder.trim()) {
      errors.holder = 'Requerido';
    } else if (cardHolder.trim().length < 3) {
      errors.holder = 'Nombre muy corto';
    }
    const cleanNumber = cardNumber.replace(/\s+/g, '');
    if (cleanNumber.length !== 16 || !/^\d+$/.test(cleanNumber)) {
      errors.number = 'Requiere 16 dígitos';
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
      errors.expiry = 'MM/YY';
    } else {
      const [m, y] = cardExpiry.split('/');
      const expMonth = parseInt(m, 10);
      const expYear = parseInt('20' + y, 10);
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();
      if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
        errors.expiry = 'Expirada';
      }
    }
    if (cardCvv.length !== 3 && cardCvv.length !== 4) {
      errors.cvv = 'Inválido';
    }
    setCardErrors(errors);
    return Object.keys(errors).length === 0;
  };

  if (!spa) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-6">
        <h3 className="font-bold text-lg">Spa no encontrado</h3>
        <button onClick={() => router.push('/spas')} className="mt-4 px-4 py-2 bg-primary text-white rounded-full">
          Volver al buscador
        </button>
      </div>
    );
  }

  const handleStartBooking = (serviceId: string) => {
    setBookingSpa(spaId);
    setBookingService(serviceId);
    setBookingEmployee(null);
    setBookingDate(null);
    setBookingTime(null);
    setBookingStep(1);
    setPaymentMethodLocal(null);
    setCardHolder('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setSaveCardCheckbox(true);
    setSelectedSavedCardIndex(user?.saved_cards && user.saved_cards.length > 0 ? 0 : -1);
    setCardErrors({});
    setWizardOpen(true);
  };

  const handleSelectEmployee = (empId: string) => {
    setBookingEmployee(empId);
  };

  const handleSelectDate = (dateStr: string) => {
    setBookingDate(dateStr);
  };

  const handleSelectTime = (timeStr: string) => {
    setBookingTime(timeStr);
  };

  const handleConfirm = async () => {
    if (paymentMethodLocal === 'card') {
      const cardToUse = selectedSavedCardIndex !== -1 
        ? user?.saved_cards?.[selectedSavedCardIndex]
        : { name: cardHolder, number: cardNumber.replace(/\s+/g, ''), expiry: cardExpiry, cvv: cardCvv };
      
      setPaymentMethod('card');
      if (cardToUse) {
        setCardDetails(cardToUse);
        if (saveCardCheckbox && selectedSavedCardIndex === -1) {
          useStore.getState().saveCardToProfile(cardToUse);
        }
      }
    } else {
      setPaymentMethod('local');
      setCardDetails(null);
    }

    // Capture booking details before confirmBooking resets the bookingState
    const isFirstBooking = !!user?.firstBookingDiscountAvailable;
    const isPremiumUser = !!user?.is_premium;
    const currentDiscount = isFirstBooking ? 0.2 : (isPremiumUser ? 0.1 : 0.0);

    const bookingDetails = {
      serviceName: selectedService?.name || '',
      date: bookingState.date || '',
      time: bookingState.time || '',
      employeeName: selectedEmp?.name || '',
      paymentMethod: paymentMethodLocal === 'local' ? 'Pago en efectivo' : 'Pago con tarjeta',
      pricePaid: selectedService ? selectedService.price * (1 - currentDiscount) : 0,
      originalPrice: selectedService?.price || 0,
      hasDiscount: currentDiscount > 0,
      discountRate: currentDiscount,
    };

    setConfirmedBookingDetails(bookingDetails);

    const success = await confirmBooking();
    if (success) {
      setWizardOpen(false);
      setShowSuccessModal(true);
    } else {
      alert('Error al procesar la reserva. Verifica que todos los campos del flujo de pago sean válidos.');
    }
  };

  const handleWriteReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    if (!newComment.trim()) return;
    addReview(spaId, newRating, newComment);
    setNewComment('');
    setNewRating(5);
  };

  // Generate 7 upcoming dates starting tomorrow for booking choices
  const getUpcomingDates = () => {
    const dates = [];
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = days[d.getDay()];
      const dayNum = d.getDate();
      dates.push({ dateStr, dayLabel, dayNum });
    }
    return dates;
  };

  // Available mock time slots
  const mockTimeSlots = [
    '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'
  ];

  const selectedService = services.find(s => s.id === bookingState.serviceId);
  const selectedEmp = employees.find(e => e.id === bookingState.employeeId);

  return (
    <div className="flex flex-col min-h-screen pb-20 bg-background relative">
      {/* 1. COVER HERO IMAGE */}
      <div className="relative h-56 bg-muted w-full">
        <img
          src={spa.cover_image}
          alt={spa.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        
        {/* Floating actions */}
        <div className="absolute top-5 left-5 right-5 flex justify-between items-center">
          <button
            onClick={() => router.push('/spas')}
            className="w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 flex items-center justify-center text-foreground hover:scale-105 transition-all shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleFavorite(spaId)}
            className="w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 flex items-center justify-center text-foreground hover:scale-105 transition-all shadow-md"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
          </button>
        </div>

        {/* Spa Floating Meta */}
        <div className="absolute bottom-4 left-5 right-5 text-white">
          <h2 className="text-xl font-bold font-outfit truncate">{spa.name}</h2>
          <div className="flex items-center gap-1.5 text-xs text-white/90 mt-1">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span className="truncate">{spa.address}</span>
          </div>
        </div>
      </div>

      {/* 2. SPA RATING OVERLAY CARD */}
      <div className="mx-5 -mt-6 bg-card border border-border/80 rounded-2xl p-4 shadow-md z-10 flex justify-between items-center">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Calificación</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-bold text-foreground">{spa.rating}</span>
            <span className="text-xs text-muted-foreground">({spaReviews.length} opiniones)</span>
          </div>
        </div>

        <div className="h-8 w-px bg-border/80" />

        <div className="text-right">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Ubicación</span>
          <span className="text-xs font-semibold text-foreground block mt-0.5">{spa.city}</span>
        </div>
      </div>

      {/* 3. TABS NAV */}
      <div className="flex border-b border-border/80 px-5 mt-5 bg-card">
        {[
          { id: 'services', label: 'Servicios' },
          { id: 'about', label: 'Info' },
          { id: 'reviews', label: 'Opiniones' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-3 text-xs font-semibold transition-all text-center ${
              activeTab === tab.id
                ? 'text-primary border-b-2 border-primary font-bold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 4. TAB CONTENTS */}
      <main className="px-5 mt-4 flex-1">
        {/* SERVICES TAB */}
        {activeTab === 'services' && (
          <div className="flex flex-col gap-5">
            {categories
              .filter(cat => spaServices.some(s => s.category_id === cat.id))
              .map((cat) => (
                <div key={cat.id}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-3 bg-primary rounded-full" />
                    {cat.name}
                  </h3>
                  
                  <div className="flex flex-col gap-3">
                    {spaServices
                      .filter(s => s.category_id === cat.id)
                      .map((srv) => (
                        <div
                          key={srv.id}
                          className="p-3 bg-card border border-border/60 hover:border-primary/20 rounded-xl shadow-sm flex items-center justify-between transition-all group"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0 pr-4">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted flex-shrink-0 border border-border/40">
                              <img 
                                src={srv.image_url || 'https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?q=80&w=150'} 
                                alt={srv.name} 
                                className="w-full h-full object-cover" 
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?q=80&w=150';
                                }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                                {srv.name}
                              </h4>
                              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                {srv.description}
                              </p>
                              <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-muted-foreground/80" /> {srv.duration} min
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0 flex items-center gap-3">
                            <span className="text-sm font-bold font-outfit text-foreground">${srv.price}</span>
                            <button
                              onClick={() => handleStartBooking(srv.id)}
                              className="px-3 py-1.5 bg-primary/10 text-primary font-semibold rounded-lg text-xs hover:bg-primary hover:text-white transition-all shadow-sm flex items-center gap-1"
                            >
                              Reservar
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* ABOUT/INFO TAB */}
        {activeTab === 'about' && (
          <div className="flex flex-col gap-4">
            <div className="bg-card border border-border/80 p-4 rounded-2xl shadow-sm">
              <h3 className="font-bold text-sm text-foreground mb-2">Sobre Nosotros</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{spa.description}</p>
            </div>

            <div className="bg-card border border-border/80 p-4 rounded-2xl shadow-sm">
              <h3 className="font-bold text-sm text-foreground mb-2">Horarios de Atención</h3>
              <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>Lunes a Sábado</span>
                  <span className="font-semibold text-foreground">09:00 AM - 06:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Domingo</span>
                  <span className="font-semibold text-primary">Cerrado</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REVIEWS TAB */}
        {activeTab === 'reviews' && (
          <div className="flex flex-col gap-4">
            {/* Write review card */}
            {user && (
              <form onSubmit={handleWriteReviewSubmit} className="bg-card border border-border/80 p-4 rounded-2xl shadow-sm flex flex-col gap-3">
                <h4 className="text-xs font-bold text-foreground">Déjanos tu opinión</h4>
                
                {/* Stars selector */}
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setNewRating(val)}
                      className="text-amber-400 hover:scale-110 transition-transform"
                    >
                      <Star className={`w-5 h-5 ${newRating >= val ? 'fill-current' : 'text-border'}`} />
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <textarea
                    placeholder="Cuéntanos tu experiencia..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                    className="w-full p-2.5 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="py-2 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-sm"
                >
                  Enviar Comentario
                </button>
              </form>
            )}

            {/* Reviews list */}
            <div className="flex flex-col gap-3">
              {spaReviews.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">Aún no hay opiniones de este spa. ¡Sé el primero en opinar!</p>
              ) : (
                spaReviews.map((rev) => (
                  <div key={rev.id} className="bg-card border border-border/60 p-3.5 rounded-xl shadow-sm">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center">
                          {rev.user_avatar ? (
                            <img src={rev.user_avatar} alt={rev.user_name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-4 h-4 text-primary" />
                          )}
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-foreground">{rev.user_name}</h5>
                          <span className="text-[9px] text-muted-foreground">{rev.date}</span>
                        </div>
                      </div>

                      {/* Stars */}
                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${idx < rev.rating ? 'fill-current' : 'text-border/40'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* 5. BOOKING WIZARD BOTTOM DRAWER */}
      {wizardOpen && (
        <div className="fixed inset-0 bg-black/50 z-[100] transition-opacity flex items-end justify-center">
          <div 
            className="w-full max-w-md bg-card border-t border-border rounded-t-3xl shadow-2xl p-5 pb-6 animate-in slide-in-from-bottom duration-300 z-[110] flex flex-col max-h-[90vh]"
          >
            {/* Header / Close handle */}
            <div className="flex justify-between items-center mb-3 flex-shrink-0">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-primary font-bold">Reserva Online</span>
                <h3 className="text-sm font-bold text-foreground truncate max-w-[260px]">
                  {selectedService?.name}
                </h3>
              </div>
              <button
                onClick={() => setWizardOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-semibold px-2.5 py-1 rounded-lg bg-muted cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            {/* Visual Progress Tracker */}
            <div className="flex justify-between items-center px-4 py-2 bg-muted/40 rounded-xl mb-4 text-[9px] font-bold uppercase tracking-wider text-muted-foreground flex-shrink-0">
              <span className={bookingStep >= 1 ? 'text-primary font-extrabold' : ''}>1. Detalles</span>
              <span className="text-muted-foreground/30">➔</span>
              <span className={bookingStep >= 2 ? 'text-primary font-extrabold' : ''}>2. Pago</span>
              <span className="text-muted-foreground/30">➔</span>
              <span className={bookingStep >= 3 ? 'text-primary font-extrabold' : ''}>3. Resumen</span>
            </div>

            {/* Scrollable selections container */}
            <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5 mb-4">
              {/* STEP 1: DETALLES (PROFESSIONAL, DATE, TIME) */}
              {bookingStep === 1 && (
                <div className="animate-in fade-in duration-200">
                  {/* Select Professional */}
                  <div className="mb-4">
                    <span className="text-xs font-bold text-foreground block mb-2">1. Selecciona Profesional</span>
                    <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                      {spaEmployees.map((emp) => {
                        const isSelected = bookingState.employeeId === emp.id;
                        return (
                          <button
                            key={emp.id}
                            onClick={() => handleSelectEmployee(emp.id)}
                            className={`flex-shrink-0 w-28 p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-primary/10 border-primary text-primary font-semibold shadow-sm'
                                : 'bg-background border-border text-foreground hover:bg-muted'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-full mx-auto mb-1.5 flex items-center justify-center text-xs font-bold ${
                              isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                            }`}>
                              {emp.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <h4 className="text-[10px] truncate font-medium">{emp.name}</h4>
                            <span className="text-[8px] text-muted-foreground block truncate mt-0.5">{emp.specialty}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Select Date */}
                  {bookingState.employeeId && (
                    <div className="mb-4 animate-in fade-in slide-in-from-top-2">
                      <span className="text-xs font-bold text-foreground block mb-2">2. Selecciona Fecha</span>
                      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {getUpcomingDates().map(({ dateStr, dayLabel, dayNum }) => {
                          const isSelected = bookingState.date === dateStr;
                          return (
                            <button
                              key={dateStr}
                              onClick={() => handleSelectDate(dateStr)}
                              className={`flex-shrink-0 w-12 py-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                                isSelected
                                  ? 'bg-primary/10 border-primary text-primary font-bold shadow-sm'
                                  : 'bg-background border-border text-foreground hover:bg-muted'
                              }`}
                            >
                              <span className="text-[9px] uppercase font-medium">{dayLabel}</span>
                              <span className="text-sm font-extrabold font-outfit mt-0.5">{dayNum}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Select Time */}
                  {bookingState.date && (
                    <div className="mb-2 animate-in fade-in slide-in-from-top-2">
                      <span className="text-xs font-bold text-foreground block mb-2">3. Selecciona Horario</span>
                      <div className="grid grid-cols-4 gap-2">
                        {mockTimeSlots.map((timeStr) => {
                          const isSelected = bookingState.time === timeStr;
                          return (
                            <button
                              key={timeStr}
                              onClick={() => handleSelectTime(timeStr)}
                              className={`py-2 rounded-lg border text-center text-xs font-medium font-outfit transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-primary text-primary-foreground border-primary shadow-md'
                                  : 'bg-background border-border text-foreground hover:bg-muted'
                              }`}
                            >
                              {timeStr}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: METODO DE PAGO */}
              {bookingStep === 2 && (
                <div className="animate-in fade-in duration-200 flex flex-col gap-4">
                  <span className="text-xs font-bold text-foreground block mb-1">Selecciona tu método de pago</span>
                  
                  {/* Selectors */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => setPaymentMethodLocal('local')}
                      className={`flex-1 p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        paymentMethodLocal === 'local'
                          ? 'bg-primary/10 border-primary text-primary font-bold shadow-sm'
                          : 'bg-background border-border text-foreground hover:bg-muted/40'
                      }`}
                    >
                      <span className="text-2xl">💵</span>
                      <span className="text-[11px]">Pagar en el local</span>
                    </button>
                    <button
                      onClick={() => {
                        setPaymentMethodLocal('card');
                        if (user?.saved_cards && user.saved_cards.length > 0 && selectedSavedCardIndex === -1) {
                          setSelectedSavedCardIndex(0);
                        }
                      }}
                      className={`flex-1 p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        paymentMethodLocal === 'card'
                          ? 'bg-primary/10 border-primary text-primary font-bold shadow-sm'
                          : 'bg-background border-border text-foreground hover:bg-muted/40'
                      }`}
                    >
                      <span className="text-2xl">💳</span>
                      <span className="text-[11px]">Tarjeta Crédito / Débito</span>
                    </button>
                  </div>

                  {/* Cash Notice */}
                  {paymentMethodLocal === 'local' && (
                    <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs rounded-2xl flex gap-2 items-start mt-2 animate-in slide-in-from-top-2">
                      <span>💡</span>
                      <p className="leading-normal">
                        <strong>Pago en el local:</strong> Confirmarás tu reserva ahora y realizarás el pago en el establecimiento el día de tu cita.
                      </p>
                    </div>
                  )}

                  {/* Card Form */}
                  {paymentMethodLocal === 'card' && (
                    <div className="flex flex-col gap-3 mt-2 animate-in slide-in-from-top-2">
                      {/* Saved Cards Selector (if available) */}
                      {user?.saved_cards && user.saved_cards.length > 0 && (
                        <div className="bg-muted/40 border border-border p-3 rounded-2xl flex flex-col gap-2">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase">Tarjeta Guardada</label>
                          <div className="flex flex-col gap-1.5">
                            {user.saved_cards.map((card, idx) => (
                              <button
                                type="button"
                                key={idx}
                                onClick={() => setSelectedSavedCardIndex(idx)}
                                className={`w-full p-2.5 rounded-xl border text-left text-xs flex justify-between items-center transition-all ${
                                  selectedSavedCardIndex === idx
                                    ? 'bg-background border-primary text-foreground font-semibold shadow-sm'
                                    : 'bg-background/60 border-border/80 text-muted-foreground hover:bg-background'
                                }`}
                              >
                                <span className="flex items-center gap-1.5">
                                  💳 Visa terminada en •••• {card.number.slice(-4)}
                                </span>
                                <span className="text-[10px] text-muted-foreground font-medium">{card.expiry}</span>
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => setSelectedSavedCardIndex(-1)}
                              className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                                selectedSavedCardIndex === -1
                                  ? 'bg-background border-primary text-foreground font-semibold shadow-sm'
                                  : 'bg-background/60 border-border/80 text-muted-foreground hover:bg-background'
                              }`}
                            >
                              ➕ Ingresar nueva tarjeta
                            </button>
                          </div>
                        </div>
                      )}

                      {/* New Card Details Form */}
                      {selectedSavedCardIndex === -1 && (
                        <div className="bg-card border border-border p-4 rounded-2xl flex flex-col gap-3.5 shadow-sm">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase">Datos de la Tarjeta</span>
                          
                          {/* Cardholder name */}
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between items-center">
                              <label className="text-[10px] font-bold text-foreground">Titular</label>
                              {cardErrors.holder && <span className="text-[9px] text-primary">{cardErrors.holder}</span>}
                            </div>
                            <input
                              type="text"
                              placeholder="Nombre del titular"
                              value={cardHolder}
                              onChange={(e) => {
                                setCardHolder(e.target.value);
                                if (cardErrors.holder) setCardErrors(prev => ({ ...prev, holder: undefined }));
                              }}
                              className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                            />
                          </div>

                          {/* Card number */}
                          <div className="flex flex-col gap-1">
                            <div className="flex justify-between items-center">
                              <label className="text-[10px] font-bold text-foreground">Número de Tarjeta</label>
                              {cardErrors.number && <span className="text-[9px] text-primary">{cardErrors.number}</span>}
                            </div>
                            <input
                              type="text"
                              placeholder="0000 0000 0000 0000"
                              value={cardNumber}
                              onChange={handleCardNumberChange}
                              className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all font-outfit tracking-widest text-center"
                            />
                          </div>

                          {/* Expiry and CVV Row */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1">
                              <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold text-foreground">Vencimiento</label>
                                {cardErrors.expiry && <span className="text-[9px] text-primary">{cardErrors.expiry}</span>}
                              </div>
                              <input
                                type="text"
                                placeholder="MM/YY"
                                value={cardExpiry}
                                onChange={handleCardExpiryChange}
                                className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all font-outfit text-center"
                              />
                            </div>

                            <div className="flex flex-col gap-1">
                              <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold text-foreground">CVV</label>
                                {cardErrors.cvv && <span className="text-[9px] text-primary">{cardErrors.cvv}</span>}
                              </div>
                              <input
                                type="password"
                                placeholder="•••"
                                value={cardCvv}
                                onChange={handleCardCvvChange}
                                className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all font-outfit text-center"
                              />
                            </div>
                          </div>

                          {/* Save Card Checkbox */}
                          <label className="flex items-center gap-2 mt-1 cursor-pointer select-none text-[11px] text-muted-foreground">
                            <input
                              type="checkbox"
                              checked={saveCardCheckbox}
                              onChange={(e) => setSaveCardCheckbox(e.target.checked)}
                              className="accent-primary w-3.5 h-3.5 rounded border-border"
                            />
                            Guardar esta tarjeta para futuras reservas
                          </label>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: RESUMEN DE RESERVA */}
              {bookingStep === 3 && (
                <div className="animate-in fade-in duration-200 flex flex-col gap-4">
                  <span className="text-xs font-bold text-foreground block mb-1">Revisa el resumen de tu reserva</span>
                  
                  <div className="bg-card border border-border p-4 rounded-2xl flex flex-col gap-3 shadow-sm">
                    {/* Spa and Service */}
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold">{spa?.name}</span>
                      <h4 className="font-bold text-sm text-foreground mt-0.5">{selectedService?.name}</h4>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground pt-2.5 border-t border-border/40">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Fecha</span>
                        <span className="font-semibold text-foreground">{bookingState.date}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Hora</span>
                        <span className="font-semibold text-foreground">{bookingState.time}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Profesional</span>
                        <span className="font-semibold text-foreground">✨ {selectedEmp?.name} ({selectedEmp?.specialty})</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[9px] uppercase tracking-wider text-muted-foreground block">Método de Pago</span>
                        <span className="font-semibold text-foreground">
                          {paymentMethodLocal === 'local' ? '💵 Pagar en el local (Efectivo)' : (
                            selectedSavedCardIndex !== -1 
                              ? `💳 Tarjeta de Crédito •••• ${user?.saved_cards?.[selectedSavedCardIndex]?.number?.slice(-4)}`
                              : `💳 Tarjeta de Crédito •••• ${cardNumber?.replace(/\s+/g, '')?.slice(-4)}`
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Pricing breakdown */}
                    <div className="mt-2 pt-3 border-t border-border/40 flex flex-col gap-1.5 text-xs">
                      {activeDiscount > 0 ? (
                        <>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Precio Regular</span>
                            <span className="line-through">${selectedService?.price?.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-primary font-medium">
                            <span>
                              {activeDiscount === 0.2 
                                ? 'Descuento de Bienvenida (20% OFF)' 
                                : 'Descuento Aura Premium (10% OFF)'}
                            </span>
                            <span>-${((selectedService?.price ?? 0) * activeDiscount).toFixed(2)}</span>
                          </div>
                        </>
                      ) : null}
                      <div className="flex justify-between items-center text-sm font-extrabold text-foreground pt-1.5 border-t border-border/20">
                        <span>Total a pagar</span>
                        <span className="text-base text-primary font-outfit">
                          ${((selectedService?.price ?? 0) * (1 - activeDiscount)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* WIZARD ACTIONS FOOTER */}
            <div className="border-t border-border pt-4 flex-shrink-0 flex items-center justify-between">
              {/* Back / Cancel Buttons */}
              {bookingStep === 1 ? (
                <div>
                  <span className="text-[9px] text-muted-foreground block -mb-0.5">Total</span>
                  <span className="text-base font-extrabold text-foreground font-outfit">
                    ${((selectedService?.price ?? 0) * (1 - activeDiscount)).toFixed(2)}
                  </span>
                </div>
              ) : (
                <button
                  onClick={() => setBookingStep((bookingStep - 1) as any)}
                  className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground font-semibold rounded-xl text-xs transition-all cursor-pointer"
                >
                  Atrás
                </button>
              )}

              {/* Next / Confirm Buttons */}
              {bookingStep === 1 ? (
                <button
                  onClick={() => setBookingStep(2)}
                  disabled={!bookingState.employeeId || !bookingState.date || !bookingState.time}
                  className={`px-5 py-3 rounded-xl text-xs font-semibold shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                    bookingState.employeeId && bookingState.date && bookingState.time
                      ? 'bg-primary text-primary-foreground hover:bg-primary/95 hover:scale-105 active:scale-95'
                      : 'bg-muted text-muted-foreground cursor-not-allowed'
                  }`}
                >
                  Continuar al Pago
                </button>
              ) : bookingStep === 2 ? (
                <button
                  onClick={() => {
                    if (paymentMethodLocal === 'card') {
                      if (validateCardForm()) setBookingStep(3);
                    } else if (paymentMethodLocal === 'local') {
                      setBookingStep(3);
                    } else {
                      alert('Selecciona un método de pago.');
                    }
                  }}
                  disabled={!paymentMethodLocal}
                  className={`px-5 py-3 rounded-xl text-xs font-semibold shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                    paymentMethodLocal
                      ? 'bg-primary text-primary-foreground hover:bg-primary/95 hover:scale-105 active:scale-95'
                      : 'bg-muted text-muted-foreground cursor-not-allowed'
                  }`}
                >
                  Ver Resumen
                </button>
              ) : (
                <button
                  onClick={handleConfirm}
                  className="px-6 py-3 bg-primary text-primary-foreground hover:bg-primary/95 font-semibold rounded-xl text-xs shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  Confirmar Reserva <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showSuccessModal && confirmedBookingDetails && (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-250">
          <div className="bg-card border border-border/80 rounded-3xl p-6 shadow-2xl w-full max-w-xs text-center animate-in zoom-in-95 duration-250 relative overflow-hidden">
            {/* Confetti decoration */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-primary via-rose-300 to-indigo-300" />
            
            <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-3 animate-bounce">
              <Check className="w-8 h-8 font-bold" />
            </div>

            <h3 className="font-extrabold text-xl font-outfit text-foreground leading-tight">
              ¡Listo!
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">
              Tu reserva ha sido realizada con éxito.
            </p>
            
            {/* Service Summary Receipt */}
            <div className="my-4 p-3.5 bg-muted/60 rounded-2xl text-left text-xs flex flex-col gap-1.5 border border-border/40 relative">
              <div className="font-bold text-foreground text-[12.5px] border-b border-border/30 pb-1.5 mb-1 flex justify-between items-center">
                <span>RESUMEN DE RESERVA</span>
                <span className="text-[8px] bg-primary/10 text-primary py-0.5 px-1.5 rounded uppercase font-semibold">Pendiente</span>
              </div>
              
              <div className="font-semibold text-foreground text-[12px]">{confirmedBookingDetails.serviceName}</div>
              
              <div className="text-muted-foreground flex flex-col gap-0.5">
                <span><strong>Fecha:</strong> {confirmedBookingDetails.date}</span>
                <span><strong>Hora:</strong> {confirmedBookingDetails.time}</span>
                <span><strong>Profesional:</strong> {confirmedBookingDetails.employeeName}</span>
                <span><strong>Pago:</strong> {confirmedBookingDetails.paymentMethod}</span>
              </div>
              
              <div className="border-t border-border/20 pt-2 mt-1 flex justify-between items-center font-extrabold text-[12px] text-foreground">
                <span>Total pagado:</span>
                <div className="text-right">
                  {confirmedBookingDetails.hasDiscount && (
                    <span className="text-[9px] text-primary block font-medium -mt-1">
                      ({confirmedBookingDetails.discountRate === 0.2 ? '20%' : '10%'} OFF aplicado)
                    </span>
                  )}
                  <span className="text-primary font-outfit text-sm">
                    ${confirmedBookingDetails.pricePaid.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full mt-4">
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  router.push('/perfil?tab=reservas');
                }}
                className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-md cursor-pointer text-center"
              >
                Ver mis reservas
              </button>
              <button
                onClick={() => {
                  setShowSuccessModal(false);
                  router.push('/');
                }}
                className="w-full py-2.5 bg-card hover:bg-muted text-foreground border border-border font-semibold rounded-xl text-xs transition-all cursor-pointer text-center"
              >
                Volver al inicio
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
