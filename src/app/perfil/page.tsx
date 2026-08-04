'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Heart, 
  Star, 
  ChevronRight, 
  MapPin, 
  Trash2, 
  Clock, 
  AlertCircle,
  LogOut
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

function PerfilContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { 
    user, 
    updateProfile, 
    logout,
    appointments, 
    spas, 
    services, 
    employees, 
    favorites, 
    reviews, 
    updateAppointmentStatus,
    changeUserPassword,
    subscribeToPremium,
    unsubscribeFromPremium
  } = useStore();

  const [activeTab, setActiveTab] = useState<'details' | 'reservas' | 'favoritos' | 'opiniones' | 'pagos' | 'premium'>('details');

  // Camera states
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  // Sync tab from URL if present (e.g. ?tab=reservas)
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['details', 'reservas', 'favoritos', 'opiniones', 'pagos', 'premium'].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, [searchParams]);

  // Form states
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [phoneInput, setPhoneInput] = useState(user?.phone || '');
  const [avatarInput, setAvatarInput] = useState(user?.avatar_url || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Premium Subscription form states
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [useSavedCardForPremium, setUseSavedCardForPremium] = useState(true);
  const [premiumCardHolder, setPremiumCardHolder] = useState('');
  const [premiumCardNumber, setPremiumCardNumber] = useState('');
  const [premiumCardExpiry, setPremiumCardExpiry] = useState('');
  const [premiumCardCvv, setPremiumCardCvv] = useState('');
  const [selectedPremiumSavedCardIndex, setSelectedPremiumSavedCardIndex] = useState(0);
  const [premiumCardErrors, setPremiumCardErrors] = useState<{ holder?: string; number?: string; expiry?: string; cvv?: string }>({});

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setCameraStream(stream);
      setIsCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(e => console.error("Error playing video:", e));
        }
      }, 300);
    } catch (err) {
      console.error('Error accessing camera, fallback to native capture:', err);
      setIsCameraActive(false);
      document.getElementById('camera-fallback-input')?.click();
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setAvatarInput(dataUrl);
        updateProfile({ avatar_url: dataUrl });
        stopCamera();
        setShowPhotoModal(false);
      }
    }
  };

  const handleCameraFallbackChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarInput(reader.result as string);
        updateProfile({ avatar_url: reader.result as string });
        setShowPhotoModal(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePremiumCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setPremiumCardNumber(formattedValue);
    if (premiumCardErrors.number) setPremiumCardErrors(prev => ({ ...prev, number: undefined }));
  };

  const handlePremiumCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (value.length > 2) value = `${value.slice(0, 2)}/${value.slice(2)}`;
    setPremiumCardExpiry(value);
    if (premiumCardErrors.expiry) setPremiumCardErrors(prev => ({ ...prev, expiry: undefined }));
  };

  const handlePremiumCardCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPremiumCardCvv(value);
    if (premiumCardErrors.cvv) setPremiumCardErrors(prev => ({ ...prev, cvv: undefined }));
  };

  const handlePremiumSubscribeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPremiumCardErrors({});

    const hasCards = user?.saved_cards && user.saved_cards.length > 0;

    if (user?.saved_cards && user.saved_cards.length > 0 && useSavedCardForPremium) {
      const savedCard = user.saved_cards[selectedPremiumSavedCardIndex];
      subscribeToPremium(savedCard);
      setShowSubscribeModal(false);
      return;
    }

    // Validate manual card form
    const errors: typeof premiumCardErrors = {};
    if (!premiumCardHolder.trim()) {
      errors.holder = 'Requerido';
    } else if (premiumCardHolder.trim().length < 3) {
      errors.holder = 'Nombre muy corto';
    }

    const cleanNum = premiumCardNumber.replace(/\s+/g, '');
    if (!cleanNum) {
      errors.number = 'Requerido';
    } else if (cleanNum.length < 16) {
      errors.number = 'Debe tener 16 dígitos';
    }

    if (!premiumCardExpiry) {
      errors.expiry = 'Requerido';
    } else if (!/^\d{2}\/\d{2}$/.test(premiumCardExpiry)) {
      errors.expiry = 'Formato MM/AA';
    }

    if (!premiumCardCvv) {
      errors.cvv = 'Requerido';
    } else if (premiumCardCvv.length < 3) {
      errors.cvv = '3-4 dígitos';
    }

    if (Object.keys(errors).length > 0) {
      setPremiumCardErrors(errors);
      return;
    }

    const cardToSave = {
      name: premiumCardHolder,
      number: cleanNum,
      expiry: premiumCardExpiry,
      cvv: premiumCardCvv
    };

    subscribeToPremium(cardToSave);
    
    // Clean fields
    setPremiumCardHolder('');
    setPremiumCardNumber('');
    setPremiumCardExpiry('');
    setPremiumCardCvv('');
    setShowSubscribeModal(false);
  };

  // Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen debe ser menor a 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarInput(reader.result as string);
        updateProfile({ avatar_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setPasswordError('');
    setPasswordSuccess(false);

    if (user.password && user.password !== currentPassword) {
      setPasswordError('La contraseña actual es incorrecta.');
      return;
    }

    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError('La nueva contraseña debe tener al menos 8 caracteres, una letra y un número.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError('Las contraseñas nuevas no coinciden.');
      return;
    }

    const success = await changeUserPassword(currentPassword, newPassword);
    if (success) {
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setTimeout(() => setPasswordSuccess(false), 3000);
    } else {
      setPasswordError('Ocurrió un error al actualizar la contraseña.');
    }
  };

  const handleDeleteCard = (cardNumber: string) => {
    if (!user) return;
    if (confirm('¿Deseas eliminar esta tarjeta guardada?')) {
      const remainingCards = (user.saved_cards || []).filter(c => c.number !== cardNumber);
      updateProfile({ saved_cards: remainingCards });
    }
  };

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      setNameInput(user.name);
      setPhoneInput(user.phone || '');
      setAvatarInput(user.avatar_url || '');
    }
  }, [user, router]);

  if (!user) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: nameInput,
      phone: phoneInput,
      avatar_url: avatarInput,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleCancelBooking = (aptId: string) => {
    if (confirm('¿Estás segura de que deseas cancelar esta reserva?')) {
      updateAppointmentStatus(aptId, 'cancelled');
    }
  };

  const handleLogout = () => {
    // Clear cookies
    document.cookie = 'spaconnect-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
    document.cookie = 'spaconnect-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
    logout();
    router.push('/');
  };

  // Filter lists
  const clientAppointments = appointments.filter(a => a.user_id === user.id);
  const clientFavorites = spas.filter(s => favorites.includes(s.id));
  const clientReviews = reviews.filter(r => r.user_id === user.id);

  return (
    <div className="flex flex-col min-h-screen pb-20 bg-background">
      {/* Profile Header Block */}
      <header className="px-5 pt-7 pb-5 bg-card border-b border-border/40 text-center relative">
        <div className="absolute top-5 right-5">
          <button
            onClick={handleLogout}
            className="w-8 h-8 rounded-full bg-muted hover:bg-red-500/10 hover:text-red-500 flex items-center justify-center transition-all text-muted-foreground"
            title="Cerrar Sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div 
          className="relative w-20 h-20 rounded-full mx-auto overflow-hidden bg-primary/10 border-2 border-primary/20 shadow-sm group cursor-pointer" 
          title="Haga clic para cambiar la foto de perfil"
          onClick={() => setShowPhotoModal(true)}
        >
          {avatarInput ? (
            <img src={avatarInput} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/20 text-primary font-bold text-2xl uppercase">
              {user.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'A'}
            </div>
          )}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[9px] font-bold">
            Cambiar
          </div>
        </div>

        <h2 className="text-lg font-bold font-outfit mt-3 text-foreground">{user.name}</h2>
        {user.is_premium ? (
          <span className="text-[10px] uppercase bg-amber-500/20 text-amber-600 dark:text-amber-400 py-0.5 px-2.5 rounded-full font-bold mt-1 inline-block">
            ★ Aura Premium
          </span>
        ) : (
          <span className="text-[10px] uppercase bg-primary/10 text-primary py-0.5 px-2.5 rounded-full font-semibold mt-1 inline-block">
            Cliente Estándar
          </span>
        )}
      </header>

      {/* Profile navigation Tabs */}
      <div className="flex overflow-x-auto no-scrollbar border-b border-border bg-card">
        {[
          { id: 'details', label: 'Mis Datos' },
          { id: 'reservas', label: 'Reservas' },
          { id: 'premium', label: 'Aura Premium' },
          { id: 'pagos', label: 'Métodos de Pago' },
          { id: 'favoritos', label: 'Favoritos' },
          { id: 'opiniones', label: 'Mis Reseñas' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 min-w-[100px] py-3 text-xs font-semibold text-center transition-all ${
              activeTab === tab.id
                ? 'text-primary border-b-2 border-primary font-bold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <main className="p-5 flex-1">
        {/* 1. MIS DATOS TAB */}
        {activeTab === 'details' && (
          <div className="flex flex-col gap-6">
            {/* Edit Info Form */}
            <form onSubmit={handleSaveProfile} className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Información de Perfil</h3>

              {savedSuccess && (
                <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl text-center font-semibold">
                  Perfil actualizado con éxito
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Nombre Completo</label>
                <div className="relative">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                    required
                  />
                  <User className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Correo (no editable)</label>
                <div className="relative">
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full pl-9 pr-3 py-2 bg-muted border border-border/60 rounded-xl text-xs outline-none text-muted-foreground cursor-not-allowed"
                  />
                  <Mail className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Teléfono celular</label>
                <div className="relative">
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                  />
                  <Phone className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-sm mt-2 cursor-pointer"
              >
                Guardar Cambios
              </button>
            </form>

            {/* Change Password Form */}
            <form onSubmit={handlePasswordChangeSubmit} className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Cambiar Contraseña</h3>

              {passwordSuccess && (
                <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl text-center font-semibold">
                  Contraseña actualizada con éxito
                </div>
              )}

              {passwordError && (
                <div className="p-2.5 bg-red-500/10 text-red-500 text-xs rounded-xl text-center font-semibold">
                  {passwordError}
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Contraseña Actual</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Nueva Contraseña</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                  required
                />
                <span className="text-[8px] text-muted-foreground mt-0.5">Mínimo 8 caracteres, al menos una letra y un número.</span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Confirmar Nueva Contraseña</label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-sm mt-2 cursor-pointer"
              >
                Actualizar Contraseña
              </button>
            </form>
          </div>
        )}

        {/* 2. RESERVAS TAB */}
        {activeTab === 'reservas' && (
          <div className="flex flex-col gap-3">
            {clientAppointments.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="w-10 h-10 text-muted-foreground/45 mx-auto mb-2" />
                <p className="text-xs">Aún no tienes citas agendadas.</p>
                <button onClick={() => router.push('/spas')} className="mt-3 text-xs text-primary font-bold hover:underline">
                  Buscar Spas
                </button>
              </div>
            ) : (
              clientAppointments.map((apt) => {
                const spa = spas.find(s => s.id === apt.spa_id);
                const srv = services.find(s => s.id === apt.service_id);
                const emp = employees.find(e => e.id === apt.employee_id);

                let statusColor = 'bg-yellow-500/10 text-yellow-600';
                let statusLabel = 'Pendiente';

                if (apt.status === 'approved') {
                  statusColor = 'bg-emerald-500/10 text-emerald-600';
                  statusLabel = 'Aprobada';
                } else if (apt.status === 'rejected') {
                  statusColor = 'bg-red-500/10 text-red-500';
                  statusLabel = 'Rechazada';
                } else if (apt.status === 'cancelled') {
                  statusColor = 'bg-gray-500/10 text-gray-500';
                  statusLabel = 'Cancelada';
                }

                return (
                  <div key={apt.id} className="bg-card border border-border/60 p-4 rounded-2xl shadow-sm flex flex-col gap-3 relative">
                    <span className={`absolute top-4 right-4 text-[9px] font-bold px-2 py-0.5 rounded-full ${statusColor}`}>
                      {statusLabel}
                    </span>

                    <div>
                      <h4 className="font-bold text-xs text-foreground font-outfit">{spa?.name}</h4>
                      <p className="text-[11px] text-muted-foreground font-medium mt-0.5">{srv?.name}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground border-t border-border/40 pt-2.5">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground/80" /> {apt.date}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-muted-foreground/80" /> {apt.time}
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-muted-foreground/80" /> Prof: {emp?.name || 'Cualquiera'}
                      </div>
                      <div className="flex items-center gap-1 font-semibold text-foreground">
                        <span>💰</span>
                        <span>
                          ${apt.price_paid !== undefined ? Number(apt.price_paid).toFixed(2) : (srv ? srv.price : 0).toFixed(2)}
                        </span>
                        <span className="text-[8px] bg-muted px-1.5 py-0.5 rounded uppercase font-medium ml-1">
                          {apt.payment_method === 'card' ? 'Tarjeta' : 'Local'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    {(apt.status === 'pending' || apt.status === 'approved') && (
                      <div className="border-t border-border/40 pt-2 flex justify-end">
                        <button
                          onClick={() => handleCancelBooking(apt.id)}
                          className="flex items-center gap-1 text-[10px] text-red-500 hover:text-red-600 font-bold"
                        >
                          <Trash2 className="w-3 h-3" /> Cancelar Cita
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* 3. FAVORITOS TAB */}
        {activeTab === 'favoritos' && (
          <div className="flex flex-col gap-3">
            {clientFavorites.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Heart className="w-10 h-10 text-muted-foreground/45 mx-auto mb-2" />
                <p className="text-xs">Todavía no tienes favoritos.</p>
              </div>
            ) : (
              clientFavorites.map((spa) => (
                <div
                  key={spa.id}
                  onClick={() => router.push(`/spas/${spa.id}`)}
                  className="bg-card border border-border/60 hover:border-primary/20 p-3 rounded-xl shadow-sm flex items-center gap-3 transition-colors cursor-pointer group"
                >
                  <img src={spa.cover_image} alt={spa.name} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-foreground group-hover:text-primary transition-colors truncate">{spa.name}</h4>
                    <p className="text-[10px] text-muted-foreground truncate mt-0.5 flex items-center gap-0.5">
                      <MapPin className="w-3 h-3 text-muted-foreground/80" /> {spa.address}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold mt-1">
                      <Star className="w-3 h-3 fill-current" /> {spa.rating}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              ))
            )}
          </div>
        )}

        {/* 4. OPINIONES TAB */}
        {activeTab === 'opiniones' && (
          <div className="flex flex-col gap-3">
            {clientReviews.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">Aún no has escrito opiniones.</p>
            ) : (
              clientReviews.map((rev) => {
                const spa = spas.find(s => s.id === rev.spa_id);
                return (
                  <div key={rev.id} className="bg-card border border-border/60 p-3.5 rounded-xl shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-xs text-foreground">{spa?.name || 'Spa'}</h4>
                        <span className="text-[9px] text-muted-foreground">{rev.date}</span>
                      </div>
                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3 h-3 ${idx < rev.rating ? 'fill-current' : 'text-border/40'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed italic">"{rev.comment}"</p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* 5. METODOS DE PAGO TAB */}
        {activeTab === 'pagos' && (
          <div className="flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="flex justify-between items-center bg-card border border-border/80 p-4 rounded-2xl shadow-sm">
              <div>
                <h3 className="font-bold text-xs text-foreground">Métodos de Pago Guardados</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">Gestiona tus tarjetas para reservas rápidas.</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
               {!user.saved_cards || user.saved_cards.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-8 bg-card border border-border/60 rounded-2xl">
                  No tienes métodos de pago guardados. Se agregarán automáticamente cuando elijas guardar tu tarjeta en el flujo de reserva.
                </p>
              ) : (
                user.saved_cards.map((card, idx) => (
                  <div key={idx} className="bg-card border border-border/60 p-4 rounded-2xl shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">💳</span>
                      <div>
                        <h4 className="font-bold text-xs text-foreground font-outfit">Visa terminada en •••• {card.number.slice(-4)}</h4>
                        <span className="text-[9px] text-muted-foreground block mt-0.5">Vence: {card.expiry} | Titular: {card.name}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteCard(card.number)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all cursor-pointer"
                      title="Eliminar Tarjeta"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 6. PREMIUM TAB */}
        {activeTab === 'premium' && (
          <div className="flex flex-col gap-5 animate-in fade-in duration-200">
            <div className="bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 dark:from-amber-600 dark:via-amber-500 dark:to-yellow-500 text-amber-950 p-5 rounded-3xl shadow-lg relative overflow-hidden">
              {/* Background sparkles */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/20 rounded-full blur-2xl -mt-5 -mr-5" />
              <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-black/10 rounded-full blur-2xl" />

              <span className="text-[10px] bg-amber-950/20 text-amber-950 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Membresía Premium
              </span>
              <h3 className="font-extrabold text-2xl font-outfit mt-2">Aura Spa Premium</h3>
              <p className="text-xs font-medium text-amber-950/80 mt-1.5 max-w-[220px]">
                Eleva tu bienestar con el pase VIP definitivo para todos tus spas.
              </p>

              {user.is_premium ? (
                <div className="mt-5 bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/25">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span>Estado: Activo</span>
                    <span>$9.99/mes</span>
                  </div>
                  <p className="text-[10px] mt-1 text-amber-950/90 font-medium">
                    Siguiente renovación: {user.premium_until || 'Próximo mes'}
                  </p>
                  <button 
                    onClick={() => {
                      if (confirm('¿Deseas cancelar tu suscripción a Aura Spa Premium? Perderás todos tus beneficios.')) {
                        unsubscribeFromPremium();
                      }
                    }}
                    className="w-full mt-3.5 py-2 bg-amber-950 text-white font-bold rounded-xl text-xs hover:bg-amber-950/90 transition-all cursor-pointer text-center"
                  >
                    Cancelar Suscripción
                  </button>
                </div>
              ) : (
                <div className="mt-5 bg-amber-950 text-white rounded-2xl p-4 border border-amber-900/30 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-amber-300 font-semibold uppercase tracking-wider block">Suscripción Mensual</span>
                    <span className="text-base font-extrabold font-outfit">$9.99/mes</span>
                  </div>
                  <button 
                    onClick={() => setShowSubscribeModal(true)}
                    className="py-2.5 px-5 bg-white text-amber-950 hover:bg-amber-50 font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer"
                  >
                    Suscribirme
                  </button>
                </div>
              )}
            </div>

            <div className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm flex flex-col gap-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground border-b border-border/40 pb-2">
                Beneficios Exclusivos Premium
              </h4>
              
              <div className="flex flex-col gap-3.5 mt-1">
                {[
                  { icon: '🎁', title: 'Descuentos Exclusivos', desc: 'Ahorra 10% adicional en todos los servicios seleccionados.' },
                  { icon: '⚡', title: 'Reservas Prioritarias', desc: 'Acceso a profesionales estrella y cancelaciones de última hora.' },
                  { icon: '🔥', title: 'Promociones Especiales', desc: 'Cupones de hasta 50% de descuento todos los meses.' },
                  { icon: '📅', title: 'Acceso Anticipado', desc: 'Reserva antes que nadie en fechas de alta demanda.' }
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-start text-xs">
                    <span className="text-xl leading-none">{item.icon}</span>
                    <div>
                      <h5 className="font-bold text-foreground">{item.title}</h5>
                      <p className="text-[10.5px] text-muted-foreground mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 7. PHOTO CUSTOMIZATION MODAL */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-card border border-border/80 rounded-3xl p-6 shadow-2xl w-full max-w-sm text-center animate-in zoom-in-95 duration-200 relative">
            <h3 className="font-extrabold text-base font-outfit text-foreground mb-4">
              Actualizar Foto de Perfil
            </h3>

            {isCameraActive ? (
              <div className="flex flex-col items-center gap-4">
                <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black relative border border-border">
                  <video 
                    ref={videoRef} 
                    className="w-full h-full object-cover scale-x-[-1]"
                    playsInline 
                    muted 
                  />
                  <div className="absolute top-2 left-2 text-[9px] bg-red-500 text-white py-0.5 px-2 rounded-full font-bold uppercase tracking-wider animate-pulse">
                    Live
                  </div>
                </div>
                
                <div className="flex gap-3 w-full">
                  <button
                    onClick={capturePhoto}
                    className="flex-1 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-md cursor-pointer"
                  >
                    Capturar Foto
                  </button>
                  <button
                    onClick={stopCamera}
                    className="py-2.5 px-4 bg-muted hover:bg-muted/80 text-foreground font-bold rounded-xl text-xs transition-all cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button
                  onClick={startCamera}
                  className="w-full py-3 bg-muted hover:bg-primary/10 hover:text-primary border border-dashed border-border/80 hover:border-primary/40 text-foreground font-semibold rounded-2xl text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  📷 Tomar Foto con la Cámara
                </button>
                
                <button
                  onClick={() => document.getElementById('gallery-input')?.click()}
                  className="w-full py-3 bg-muted hover:bg-primary/10 hover:text-primary border border-dashed border-border/80 hover:border-primary/40 text-foreground font-semibold rounded-2xl text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  🖼️ Subir desde la Galería
                </button>
                
                <button
                  onClick={() => setShowPhotoModal(false)}
                  className="w-full py-2.5 bg-muted/40 hover:bg-muted/60 text-muted-foreground font-medium rounded-xl text-xs transition-all cursor-pointer mt-2"
                >
                  Cancelar
                </button>
              </div>
            )}

            {/* Hidden Input Files */}
            <input 
              type="file" 
              id="gallery-input" 
              accept="image/*" 
              className="hidden" 
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setAvatarInput(reader.result as string);
                    updateProfile({ avatar_url: reader.result as string });
                    setShowPhotoModal(false);
                  };
                  reader.readAsDataURL(file);
                }
              }} 
            />
            <input 
              type="file" 
              id="camera-fallback-input" 
              accept="image/*" 
              capture="user" 
              className="hidden" 
              onChange={handleCameraFallbackChange} 
            />
          </div>
        </div>
      )}

      {showSubscribeModal && (
        <div className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-card border border-border/80 rounded-3xl p-6 shadow-2xl w-full max-w-sm text-center animate-in zoom-in-95 duration-200 relative">
            <h3 className="font-extrabold text-base font-outfit text-foreground mb-1">
              Suscripción a Aura Premium
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Disfruta de 10% de descuento y reservas prioritarias por $9.99/mes.
            </p>

            <form onSubmit={handlePremiumSubscribeSubmit} className="text-left flex flex-col gap-4">
              {user.saved_cards && user.saved_cards.length > 0 && useSavedCardForPremium ? (
                <div className="flex flex-col gap-3">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase">Selecciona Tarjeta Guardada</label>
                  <div className="flex flex-col gap-2">
                    {user.saved_cards.map((card, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setSelectedPremiumSavedCardIndex(idx)}
                        className={`w-full p-3 rounded-xl border text-left text-xs flex justify-between items-center transition-all ${
                          selectedPremiumSavedCardIndex === idx
                            ? 'bg-primary/10 border-primary text-foreground font-semibold shadow-sm'
                            : 'bg-background border-border text-muted-foreground hover:bg-muted/40'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 font-outfit font-medium">
                          💳 Visa terminada en •••• {card.number.slice(-4)}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-medium">{card.expiry}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setUseSavedCardForPremium(false)}
                    className="text-xs text-primary font-bold hover:underline mt-1 self-start cursor-pointer"
                  >
                    Usar otra tarjeta
                  </button>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-md mt-2 cursor-pointer text-center"
                  >
                    Confirmar Pago ($9.99)
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {user.saved_cards && user.saved_cards.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setUseSavedCardForPremium(true)}
                      className="text-xs text-primary font-bold hover:underline mb-2 self-start animate-in fade-in cursor-pointer"
                    >
                      ← Volver a tarjetas guardadas
                    </button>
                  )}

                  {/* Titular */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold text-foreground">Titular de la Tarjeta</label>
                      {premiumCardErrors.holder && (
                        <span className="text-[9px] text-red-500 font-semibold">{premiumCardErrors.holder}</span>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="Nombre del titular"
                      value={premiumCardHolder}
                      onChange={(e) => {
                        setPremiumCardHolder(e.target.value);
                        if (premiumCardErrors.holder) setPremiumCardErrors(prev => ({ ...prev, holder: undefined }));
                      }}
                      className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                    />
                  </div>

                  {/* Número */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold text-foreground">Número de Tarjeta</label>
                      {premiumCardErrors.number && (
                        <span className="text-[9px] text-red-500 font-semibold">{premiumCardErrors.number}</span>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="0000 0000 0000 0000"
                      value={premiumCardNumber}
                      onChange={handlePremiumCardNumberChange}
                      className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all font-outfit tracking-wider text-center"
                    />
                  </div>

                  {/* Vencimiento y CVV */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-foreground">Expiración</label>
                        {premiumCardErrors.expiry && (
                          <span className="text-[9px] text-red-500 font-semibold">{premiumCardErrors.expiry}</span>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="MM/AA"
                        value={premiumCardExpiry}
                        onChange={handlePremiumCardExpiryChange}
                        className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all font-outfit text-center"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-foreground">CVV</label>
                        {premiumCardErrors.cvv && (
                          <span className="text-[9px] text-red-500 font-semibold">{premiumCardErrors.cvv}</span>
                        )}
                      </div>
                      <input
                        type="password"
                        placeholder="•••"
                        value={premiumCardCvv}
                        onChange={handlePremiumCardCvvChange}
                        className="w-full px-3 py-2 bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all font-outfit text-center"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-md mt-2 cursor-pointer text-center font-outfit font-medium"
                  >
                    Confirmar Pago ($9.99)
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowSubscribeModal(false);
                  setPremiumCardErrors({});
                }}
                className="w-full py-2 bg-muted hover:bg-muted/80 text-foreground font-semibold rounded-xl text-xs transition-all cursor-pointer text-center"
              >
                Cancelar
              </button>
            </form>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

export default function PerfilPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    }>
      <PerfilContent />
    </Suspense>
  );
}
