'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Clock, 
  User, 
  Smile, 
  Scissors,
  ClipboardList,
  Camera,
  Upload,
  Settings,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  Home,
  Award,
  Star,
  MapPin,
  Phone,
  Info,
  LogOut,
  Edit,
  Activity,
  Video
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import BottomNav from '@/components/BottomNav';

export default function SpaDashboardPage() {
  const router = useRouter();
  const { 
    user, 
    spas, 
    services, 
    categories, 
    employees, 
    appointments, 
    reviews,
    registeredUsers,
    addSpaService, 
    updateSpaService,
    deleteSpaService, 
    updateAppointmentStatus,
    updateSpaProfile,
    changeUserPassword,
    logout
  } = useStore();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'servicios' | 'reservas' | 'perfil' | 'configuracion'>('dashboard');

  // Service form states (Add/Edit modals)
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [isEditServiceOpen, setIsEditServiceOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  const [serviceName, setServiceName] = useState('');
  const [serviceDesc, setServiceDesc] = useState('');
  const [servicePrice, setServicePrice] = useState(25.0);
  const [serviceDuration, setServiceDuration] = useState(45);
  const [serviceCatId, setServiceCatId] = useState('');
  const [serviceImage, setServiceImage] = useState<string>('');

  // Business profile form states
  const [profileName, setProfileName] = useState('');
  const [profileDesc, setProfileDesc] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCover, setProfileCover] = useState('');
  const [profileCats, setProfileCats] = useState<string[]>([]);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Password configuration states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Webcam states
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraTarget, setCameraTarget] = useState<'service' | 'profile' | null>(null);

  // Booking filters
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'approved' | 'history'>('all');

  // Redirect if not logged in or incorrect role
  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'spa' && user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);

  // Resolve spa owned by this user
  const spa = spas.find(s => s.owner_id === user?.id);

  // Pre-populate business profile fields when spa resolves
  useEffect(() => {
    if (spa) {
      setProfileName(spa.name || '');
      setProfileDesc(spa.description || '');
      setProfileAddress(spa.address || '');
      setProfileCity(spa.city || 'Samborondón');
      setProfilePhone(spa.phone || '');
      setProfileCover(spa.cover_image || '');
      setProfileCats(spa.categories || []);
    }
  }, [spa]);

  useEffect(() => {
    if (spa && categories.length > 0 && !serviceCatId) {
      setServiceCatId(categories[0].id);
    }
  }, [spa, categories, serviceCatId]);

  if (!user) return null;

  if (!spa) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 bg-background">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Scissors className="w-8 h-8 text-primary" />
        </div>
        <h3 className="font-bold text-lg text-foreground font-outfit">Aún no registras tu negocio</h3>
        <p className="text-xs text-muted-foreground mt-2 max-w-xs leading-normal">
          Regístrate o comunícate con soporte técnico para activar tu establecimiento en la plataforma.
        </p>
        <button onClick={() => router.push('/')} className="mt-5 px-5 py-2.5 bg-primary text-white rounded-full text-xs font-semibold hover:bg-primary/95 transition-all shadow-md cursor-pointer">
          Volver a Inicio
        </button>
      </div>
    );
  }

  // Lists for this specific spa
  const spaServices = services.filter(s => s.spa_id === spa.id);
  const spaAppointments = appointments.filter(a => a.spa_id === spa.id);
  const spaReviews = reviews.filter(r => r.spa_id === spa.id);

  // Stats Calculations
  const approvedBookings = spaAppointments.filter(a => a.status === 'approved');
  const pendingBookings = spaAppointments.filter(a => a.status === 'pending');
  
  const totalEarnings = approvedBookings.reduce((sum, apt) => {
    // If appointment has price_paid, use it, else resolve from service
    if (apt.price_paid !== undefined) return sum + Number(apt.price_paid);
    const srvPrice = services.find(s => s.id === apt.service_id)?.price || 0;
    return sum + Number(srvPrice);
  }, 0);

  // Webcam stream handlers
  const startCamera = async (target: 'service' | 'profile') => {
    setCameraError('');
    setCameraTarget(target);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 400, height: 400, facingMode: 'user' } 
      });
      streamRef.current = stream;
      setCameraActive(true);
      
      // Delay slightly to ensure video element is mounted in DOM
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 150);
    } catch (err) {
      console.error('Webcam permission error:', err);
      setCameraError('No se pudo acceder a la cámara. Asegúrate de dar los permisos correspondientes.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setCameraTarget(null);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 400;
      canvas.height = video.videoHeight || 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg');
        if (cameraTarget === 'service') {
          setServiceImage(base64);
        } else if (cameraTarget === 'profile') {
          setProfileCover(base64);
        }
        stopCamera();
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'service' | 'profile') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen debe pesar menos de 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (target === 'service') {
          setServiceImage(base64);
        } else if (target === 'profile') {
          setProfileCover(base64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit handlers
  const handleAddServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceName.trim() || !serviceCatId) return;

    const catName = categories.find(c => c.id === serviceCatId)?.name || 'Otros';

    addSpaService(spa.id, {
      name: serviceName,
      description: serviceDesc,
      price: Number(servicePrice),
      duration: Number(serviceDuration),
      category_id: serviceCatId,
      image_url: serviceImage || 'https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?q=80&w=300',
      category: catName
    });

    // Reset Form & Close Modal
    setServiceName('');
    setServiceDesc('');
    setServicePrice(25.0);
    setServiceDuration(45);
    setServiceImage('');
    setIsAddServiceOpen(false);
  };

  const handleEditServiceClick = (srv: any) => {
    setEditingServiceId(srv.id);
    setServiceName(srv.name);
    setServiceDesc(srv.description);
    setServicePrice(srv.price);
    setServiceDuration(srv.duration);
    setServiceCatId(srv.category_id || categories[0]?.id || '');
    setServiceImage(srv.image_url || '');
    setIsEditServiceOpen(true);
  };

  const handleEditServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingServiceId || !serviceName.trim()) return;

    const catName = categories.find(c => c.id === serviceCatId)?.name || 'Otros';

    updateSpaService(editingServiceId, {
      name: serviceName,
      description: serviceDesc,
      price: Number(servicePrice),
      duration: Number(serviceDuration),
      category_id: serviceCatId,
      image_url: serviceImage,
      category: catName
    });

    // Reset & Close
    setEditingServiceId(null);
    setServiceName('');
    setServiceDesc('');
    setServicePrice(25.0);
    setServiceDuration(45);
    setServiceImage('');
    setIsEditServiceOpen(false);
  };

  const handleUpdateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;

    updateSpaProfile(spa.id, {
      name: profileName,
      description: profileDesc,
      address: profileAddress,
      city: profileCity,
      phone: profilePhone,
      cover_image: profileCover,
      categories: profileCats
    });

    setProfileSuccessMsg('¡Perfil actualizado con éxito!');
    setTimeout(() => setProfileSuccessMsg(''), 3000);
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmNewPassword) {
      setPasswordError('Las nuevas contraseñas no coinciden.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }

    const success = await changeUserPassword(currentPassword, newPassword);
    if (success) {
      setPasswordSuccess('Contraseña cambiada de forma segura.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } else {
      setPasswordError('La contraseña actual es incorrecta.');
    }
  };

  // Filter appointments list
  const getFilteredAppointments = () => {
    switch (bookingFilter) {
      case 'pending':
        return spaAppointments.filter(a => a.status === 'pending');
      case 'approved':
        return spaAppointments.filter(a => a.status === 'approved');
      case 'history':
        return spaAppointments.filter(a => a.status === 'rejected' || a.status === 'cancelled');
      default:
        return spaAppointments;
    }
  };

  return (
    <div className="flex flex-col min-h-screen pb-24 bg-background text-foreground">
      {/* Top Banner (Premium Partner Design) */}
      <header className="px-6 pt-8 pb-6 bg-gradient-to-br from-primary/10 via-card to-background border-b border-border/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
        
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full border border-primary/20 bg-muted overflow-hidden flex-shrink-0 shadow-sm">
            <img 
              src={spa.cover_image || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=200'} 
              alt={spa.name} 
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <span className="text-[9px] bg-primary/15 text-primary px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider inline-block">
              Establecimiento Verificado
            </span>
            <h2 className="text-xl font-extrabold font-outfit text-foreground mt-1">{spa.name}</h2>
            <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" /> {spa.city}, Ecuador
            </span>
          </div>
        </div>

        {/* Global tab shortcuts */}
        <div className="grid grid-cols-4 gap-2.5 mt-6">
          <div className="bg-card/75 border border-border/60 p-3 rounded-2xl flex flex-col justify-between shadow-sm">
            <span className="text-[9px] font-bold text-muted-foreground uppercase">Ingresos</span>
            <span className="text-base font-extrabold text-foreground font-outfit mt-1">${totalEarnings.toFixed(2)}</span>
          </div>
          <div className="bg-card/75 border border-border/60 p-3 rounded-2xl flex flex-col justify-between shadow-sm">
            <span className="text-[9px] font-bold text-muted-foreground uppercase">Reservas</span>
            <span className="text-base font-extrabold text-foreground font-outfit mt-1">{spaAppointments.length}</span>
          </div>
          <div className="bg-card/75 border border-border/60 p-3 rounded-2xl flex flex-col justify-between shadow-sm">
            <span className="text-[9px] font-bold text-muted-foreground uppercase">Rating</span>
            <span className="text-base font-extrabold text-amber-500 font-outfit mt-1 flex items-center gap-0.5">
              ⭐ {spa.rating || '5.0'}
            </span>
          </div>
          <div className="bg-card/75 border border-border/60 p-3 rounded-2xl flex flex-col justify-between shadow-sm">
            <span className="text-[9px] font-bold text-muted-foreground uppercase">Pendientes</span>
            <span className={`text-base font-extrabold font-outfit mt-1 ${pendingBookings.length > 0 ? 'text-primary animate-pulse' : 'text-foreground'}`}>
              {pendingBookings.length}
            </span>
          </div>
        </div>
      </header>

      {/* Tabs navigation */}
      <nav className="flex overflow-x-auto border-b border-border bg-card sticky top-0 z-20 no-scrollbar">
        {[
          { id: 'dashboard', label: 'Resumen', icon: Activity },
          { id: 'servicios', label: 'Servicios', icon: Scissors },
          { id: 'reservas', label: 'Reservas', icon: Calendar },
          { id: 'perfil', label: 'Perfil', icon: User },
          { id: 'configuracion', label: 'Ajustes', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[85px] py-3 text-xs font-bold text-center flex flex-col items-center gap-1 border-b-2 transition-all cursor-pointer ${
                isActive
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Container */}
      <main className="p-5 flex-1 max-w-lg mx-auto w-full">
        
        {/* 1. DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-col gap-5">
            {/* SVG Performance Chart */}
            <div className="bg-card border border-border/60 p-4.5 rounded-3xl shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Desempeño del Establecimiento</h4>
                  <p className="text-sm font-bold text-foreground mt-0.5">Reservas por Día</p>
                </div>
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>

              {/* SVG Area chart */}
              <div className="w-full flex justify-center py-2 bg-muted/20 rounded-2xl p-2 border border-border/40">
                <svg className="w-full max-w-[340px]" height="120" viewBox="0 0 340 120">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF4B8B" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#FF4B8B" stopOpacity="0.0"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="20" y1="20" x2="320" y2="20" stroke="currentColor" strokeOpacity="0.05" strokeDasharray="3,3" />
                  <line x1="20" y1="55" x2="320" y2="55" stroke="currentColor" strokeOpacity="0.05" strokeDasharray="3,3" />
                  <line x1="20" y1="90" x2="320" y2="90" stroke="currentColor" strokeOpacity="0.1" />

                  {/* Calculations */}
                  {(() => {
                    const daysOfWeek = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
                    const dailyCounts = [0, 0, 0, 0, 0, 0, 0];
                    
                    // Count appointments per day of week
                    spaAppointments.forEach(apt => {
                      const d = new Date(apt.date + 'T12:00:00');
                      let dayIndex = d.getDay() - 1; // 0=Mon, 1=Tue...
                      if (dayIndex === -1) dayIndex = 6; // Sun
                      if (dayIndex >= 0 && dayIndex < 7) {
                        dailyCounts[dayIndex] += 1;
                      }
                    });

                    // Avoid flat empty charts
                    const maxVal = Math.max(...dailyCounts, 3);
                    const points = dailyCounts.map((count, i) => {
                      const x = 25 + i * 48;
                      const y = 90 - (count / maxVal) * 65;
                      return { x, y, count };
                    });

                    const pathD = points.reduce((acc, p, i) => {
                      if (i === 0) return `M ${p.x} ${p.y}`;
                      const prev = points[i - 1];
                      const cpX1 = prev.x + 24;
                      const cpY1 = prev.y;
                      const cpX2 = p.x - 24;
                      const cpY2 = p.y;
                      return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
                    }, '');

                    const areaD = `${pathD} L ${points[6].x} 90 L ${points[0].x} 90 Z`;

                    return (
                      <>
                        {/* Area */}
                        <path d={areaD} fill="url(#chartGrad)" />
                        
                        {/* Line */}
                        <path d={pathD} fill="none" stroke="#FF4B8B" strokeWidth="2.5" />
                        
                        {/* Dots */}
                        {points.map((p, i) => (
                          <g key={i} className="group/dot cursor-pointer">
                            <circle 
                              cx={p.x} 
                              cy={p.y} 
                              r="3.5" 
                              className="fill-primary stroke-background stroke-[2px] hover:r-5 transition-all" 
                            />
                            <text 
                              x={p.x} 
                              y={p.y - 8} 
                              textAnchor="middle" 
                              fontSize="8" 
                              fontWeight="bold" 
                              className="fill-foreground opacity-60 hover:opacity-100 transition-opacity"
                            >
                              {p.count}
                            </text>
                            <text 
                              x={p.x} 
                              y="108" 
                              textAnchor="middle" 
                              fontSize="8.5" 
                              fontWeight="semibold" 
                              className="fill-muted-foreground"
                            >
                              {daysOfWeek[i]}
                            </text>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>

            {/* Quick Actions / Today's Overview */}
            <div className="bg-card border border-border/60 p-4.5 rounded-3xl shadow-sm">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Solicitudes Pendientes</h4>
              {pendingBookings.length === 0 ? (
                <div className="text-center py-6 text-xs text-muted-foreground flex flex-col items-center gap-1">
                  <span>✨</span>
                  <p>¡Buen trabajo! No tienes solicitudes pendientes de aprobación.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {pendingBookings.slice(0, 3).map((apt) => {
                    const client = registeredUsers.find(u => u.id === apt.user_id) || { name: 'Cliente', phone: '' };
                    const srv = services.find(s => s.id === apt.service_id);
                    return (
                      <div key={apt.id} className="p-3 bg-muted/40 rounded-2xl flex items-center justify-between border border-border/30">
                        <div>
                          <span className="text-xs font-bold text-foreground block">{srv?.name || 'Servicio'}</span>
                          <span className="text-[10px] text-muted-foreground block mt-0.5">Por: {client.name} • {apt.date} a las {apt.time}</span>
                        </div>
                        <div className="flex gap-1.5">
                          <button 
                            onClick={() => updateAppointmentStatus(apt.id, 'rejected')}
                            className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => updateAppointmentStatus(apt.id, 'approved')}
                            className="w-7 h-7 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {pendingBookings.length > 3 && (
                    <button onClick={() => setActiveTab('reservas')} className="text-center text-xs font-semibold text-primary hover:underline mt-1">
                      Ver las otras {pendingBookings.length - 3} solicitudes
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Recent Reviews Summary */}
            <div className="bg-card border border-border/60 p-4.5 rounded-3xl shadow-sm">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Comentarios Recientes</h4>
              {spaReviews.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">Tu negocio aún no tiene comentarios guardados.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {spaReviews.slice(0, 2).map((rev) => (
                    <div key={rev.id} className="p-3 bg-muted/25 rounded-2xl border border-border/30">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-foreground">{rev.user_name}</span>
                        <div className="flex text-amber-500 text-[10px]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'fill-current' : 'text-border'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1 leading-normal italic">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. SERVICIOS TAB */}
        {activeTab === 'servicios' && (
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Catálogo de Servicios</h3>
              <button
                onClick={() => {
                  setServiceName('');
                  setServiceDesc('');
                  setServicePrice(25.0);
                  setServiceDuration(45);
                  setServiceImage('');
                  setIsAddServiceOpen(true);
                }}
                className="px-3 py-1.5 bg-primary text-primary-foreground font-semibold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-sm flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar Servicio
              </button>
            </div>

            {spaServices.length === 0 ? (
              <div className="bg-card border border-border/60 p-8 rounded-3xl text-center flex flex-col items-center gap-2">
                <span className="text-3xl">💇‍♀️</span>
                <h4 className="font-bold text-sm text-foreground">Tu catálogo está vacío</h4>
                <p className="text-xs text-muted-foreground max-w-xs">
                  Comienza a publicar los servicios que ofreces para que tus clientes puedan reservar citas.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {spaServices.map((srv) => (
                  <div key={srv.id} className="p-3 bg-card border border-border/60 rounded-2xl flex items-center justify-between shadow-sm hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-3 min-w-0 pr-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted flex-shrink-0 border border-border/40">
                        <img 
                          src={srv.image_url || 'https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?q=80&w=150'} 
                          alt={srv.name} 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-md font-semibold tracking-wide uppercase inline-block">
                          {categories.find(c => c.id === srv.category_id)?.name || 'General'}
                        </span>
                        <h4 className="font-bold text-xs text-foreground truncate mt-0.5">{srv.name}</h4>
                        <span className="text-[10px] text-muted-foreground font-medium block mt-0.5">
                          {srv.duration} min • ${srv.price.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleEditServiceClick(srv)}
                        className="w-8 h-8 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-colors cursor-pointer"
                        title="Editar"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteSpaService(srv.id)}
                        className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-colors cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. RESERVAS TAB */}
        {activeTab === 'reservas' && (
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Reservas Recibidas</h3>
              
              {/* Dropdown Filters */}
              <select 
                value={bookingFilter}
                onChange={(e) => setBookingFilter(e.target.value as any)}
                className="px-2.5 py-1.5 bg-card border border-border rounded-xl text-xs font-semibold outline-none cursor-pointer"
              >
                <option value="all">Todas</option>
                <option value="pending">Pendientes</option>
                <option value="approved">Aprobadas</option>
                <option value="history">Historial (Rechazadas/Canc.)</option>
              </select>
            </div>

            {getFilteredAppointments().length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10 bg-card border border-border/60 rounded-3xl">
                No se encontraron reservas con el filtro seleccionado.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {getFilteredAppointments().map((apt) => {
                  const srv = services.find(s => s.id === apt.service_id);
                  const emp = employees.find(e => e.id === apt.employee_id);
                  const client = registeredUsers.find(u => u.id === apt.user_id) || { 
                    name: 'Cliente No Registrado', 
                    email: 'correo@ejemplo.com', 
                    phone: '0990000000', 
                    avatar_url: '' 
                  };

                  return (
                    <div 
                      key={apt.id} 
                      className={`p-4 border rounded-2xl shadow-sm flex flex-col gap-3.5 transition-all bg-card ${
                        apt.status === 'pending'
                          ? 'border-primary/30 ring-1 ring-primary/10 shadow-primary/5'
                          : 'border-border/60'
                      }`}
                    >
                      {/* Header row */}
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-extrabold text-xs text-foreground font-outfit">{srv?.name || 'Servicio'}</h4>
                          <span className="text-[9px] text-muted-foreground block mt-0.5">Precio Final: ${(apt.price_paid || srv?.price || 0).toFixed(2)}</span>
                        </div>

                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          apt.status === 'approved' 
                            ? 'bg-emerald-500/10 text-emerald-600' 
                            : apt.status === 'rejected'
                              ? 'bg-red-500/10 text-red-500'
                              : apt.status === 'cancelled'
                                ? 'bg-gray-500/10 text-gray-500'
                                : 'bg-yellow-500/10 text-yellow-600 animate-pulse'
                        }`}>
                          {apt.status === 'approved' ? 'Aprobado' : apt.status === 'rejected' ? 'Rechazado' : apt.status === 'cancelled' ? 'Cancelado' : 'Pendiente'}
                        </span>
                      </div>

                      {/* Client Info segment */}
                      <div className="bg-muted/40 p-2.5 rounded-xl border border-border/30 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center flex-shrink-0 text-primary text-xs font-bold">
                          {client.avatar_url ? (
                            <img src={client.avatar_url} alt={client.name} className="w-full h-full object-cover" />
                          ) : (
                            client.name.split(' ').map(n => n[0]).join('').slice(0, 2)
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-bold text-foreground block truncate">{client.name}</span>
                          <span className="text-[9px] text-muted-foreground block mt-0.5">{client.email}</span>
                          {client.phone && (
                            <a 
                              href={`tel:${client.phone}`}
                              className="text-[9px] text-primary font-semibold flex items-center gap-0.5 mt-0.5 hover:underline"
                            >
                              <Phone className="w-2.5 h-2.5" /> {client.phone}
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Details row */}
                      <div className="grid grid-cols-3 gap-1 text-[9px] text-muted-foreground border-t border-border/20 pt-3">
                        <span className="flex items-center gap-1 font-medium"><Calendar className="w-3 h-3 text-muted-foreground/75" /> {apt.date}</span>
                        <span className="flex items-center gap-1 font-medium"><Clock className="w-3 h-3 text-muted-foreground/75" /> {apt.time}</span>
                        <span className="flex items-center gap-1 font-medium truncate"><User className="w-3 h-3 text-muted-foreground/75" /> {emp?.name || 'Cualquiera'}</span>
                      </div>

                      {/* Approval Actions */}
                      {apt.status === 'pending' && (
                        <div className="border-t border-border/20 pt-3 flex gap-2 justify-end">
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'rejected')}
                            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-[10px] font-bold flex items-center gap-0.5 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" /> Rechazar
                          </button>
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'approved')}
                            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-bold flex items-center gap-0.5 transition-all cursor-pointer shadow-sm"
                          >
                            <Check className="w-3 h-3 text-white" /> Aprobar
                          </button>
                        </div>
                      )}

                      {/* Cancel action for approved */}
                      {apt.status === 'approved' && (
                        <div className="border-t border-border/20 pt-3 flex justify-end">
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                            className="px-3 py-1.5 bg-gray-500/10 hover:bg-gray-500/20 text-gray-500 rounded-xl text-[10px] font-bold flex items-center gap-0.5 transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" /> Cancelar Reserva
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4. PERFIL TAB */}
        {activeTab === 'perfil' && (
          <form onSubmit={handleUpdateProfileSubmit} className="bg-card border border-border/80 p-5 rounded-3xl shadow-sm flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Perfil del Establecimiento</h3>
            
            {profileSuccessMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl p-3 text-center font-medium">
                {profileSuccessMsg}
              </div>
            )}

            {/* Profile Logo Upload/Capture Selector */}
            <div className="flex flex-col items-center gap-2 mb-2">
              <div className="relative w-24 h-24 rounded-full border-2 border-primary/20 bg-muted overflow-hidden flex items-center justify-center shadow-inner group">
                {profileCover ? (
                  <img src={profileCover} alt="Profile Logo" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-2 text-[9px] text-muted-foreground font-semibold flex flex-col items-center">
                    <Camera className="w-5 h-5 mb-0.5" />
                    <span>Sin Logo</span>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => startCamera('profile')}
                  className="px-2.5 py-1 bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Camera className="w-3 h-3" /> Usar Cámara
                </button>
                <label className="px-2.5 py-1 bg-muted hover:bg-muted/80 text-foreground text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer border border-border transition-all">
                  <Upload className="w-3 h-3" /> Subir Archivo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'profile')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Business Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Nombre del Negocio</label>
              <input
                type="text"
                placeholder="Nombre comercial"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
                required
              />
            </div>

            {/* City */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Ciudad</label>
              <select
                value={profileCity}
                onChange={(e) => setProfileCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-xs outline-none cursor-pointer"
              >
                <option value="Samborondón">Samborondón</option>
                <option value="Guayaquil">Guayaquil</option>
                <option value="Quito">Quito</option>
              </select>
            </div>

            {/* Address */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Dirección Física</label>
              <input
                type="text"
                placeholder="Calle, Sector, Centro Comercial..."
                value={profileAddress}
                onChange={(e) => setProfileAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Teléfono de Contacto</label>
              <input
                type="text"
                placeholder="Ej: 0991234567"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Descripción o Bio</label>
              <textarea
                placeholder="Cuéntale a tus clientes sobre tu negocio y tu experiencia..."
                value={profileDesc}
                onChange={(e) => setProfileDesc(e.target.value)}
                rows={3}
                className="w-full p-3 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Service Categories Checkbox selector */}
            <div className="flex flex-col gap-1.5 mt-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase">Categorías de Servicio Ofrecidas</label>
              <div className="grid grid-cols-2 gap-2 bg-background border border-border/60 p-3 rounded-2xl max-h-36 overflow-y-auto no-scrollbar">
                {['Cabello', 'Uñas', 'Maquillaje', 'Faciales', 'Masajes', 'Barbería', 'Depilación', 'Spa', 'Otros'].map((catName) => {
                  const isChecked = profileCats.includes(catName);
                  return (
                    <label key={catName} className="flex items-center gap-2 text-xs text-foreground cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setProfileCats([...profileCats, catName]);
                          } else {
                            setProfileCats(profileCats.filter(c => c !== catName));
                          }
                        }}
                        className="accent-primary w-3.5 h-3.5 rounded border-border"
                      />
                      {catName}
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-full hover:bg-primary/95 transition-all shadow-md mt-2 cursor-pointer"
            >
              Guardar Cambios del Perfil
            </button>
          </form>
        )}

        {/* 5. CONFIGURACION TAB */}
        {activeTab === 'configuracion' && (
          <div className="flex flex-col gap-5">
            {/* Account Settings */}
            <form onSubmit={handleChangePasswordSubmit} className="bg-card border border-border/80 p-5 rounded-3xl shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> Seguridad de Cuenta</h3>
              
              {passwordError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl p-3 text-center font-medium">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl p-3 text-center font-medium">
                  {passwordSuccess}
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Contraseña Actual</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Tu contraseña actual"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Nueva Contraseña</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Mínimo 8 caracteres"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase">Confirmar Nueva Contraseña</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Repetir nueva contraseña"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
                  required
                />
              </div>

              <div className="flex justify-between items-center text-xs">
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="text-muted-foreground hover:text-foreground font-semibold cursor-pointer"
                >
                  {showPass ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-full hover:bg-primary/95 transition-all shadow-md mt-1 cursor-pointer"
              >
                Actualizar Contraseña
              </button>
            </form>

            {/* Logout panel */}
            <div className="bg-card border border-border/80 p-5 rounded-3xl shadow-sm text-center flex flex-col items-center gap-3">
              <span className="text-2xl">🚪</span>
              <h4 className="font-bold text-sm text-foreground">Cerrar Sesión</h4>
              <p className="text-xs text-muted-foreground max-w-xs leading-normal">
                Al salir tendrás que re-ingresar tus credenciales de Spa o Cliente de pruebas para ingresar de nuevo.
              </p>
              <button
                onClick={() => {
                  logout();
                  document.cookie = "spaconnect-session=; path=/; max-age=0";
                  document.cookie = "spaconnect-role=; path=/; max-age=0";
                  router.push('/login');
                }}
                className="px-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-full text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Cerrar Sesión Partner
              </button>
            </div>
          </div>
        )}
      </main>

      {/* WEBCAM DIALOG OVERLAY (Reusable webcam overlay) */}
      {cameraActive && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-card border border-border p-5 rounded-3xl w-full max-w-sm flex flex-col gap-4 shadow-xl text-center">
            <h4 className="text-sm font-bold text-foreground font-outfit">Tomar Foto con Cámara</h4>
            
            {cameraError ? (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl font-medium">
                {cameraError}
              </div>
            ) : (
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-black border border-border flex items-center justify-center">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover scale-x-[-1]" 
                />
                <div className="absolute inset-0 border border-primary/20 pointer-events-none rounded-2xl" />
              </div>
            )}

            <div className="flex gap-2 justify-center">
              <button
                onClick={stopCamera}
                className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground font-bold rounded-full text-xs transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              {!cameraError && (
                <button
                  onClick={capturePhoto}
                  className="px-5 py-2 bg-primary text-primary-foreground font-bold rounded-full text-xs hover:bg-primary/95 transition-all shadow-md flex items-center gap-1 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" /> Capturar Foto
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD SERVICE MODAL */}
      {isAddServiceOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 flex items-center justify-center p-6 overflow-y-auto animate-in fade-in">
          <form onSubmit={handleAddServiceSubmit} className="bg-card border border-border p-5 rounded-3xl w-full max-w-sm flex flex-col gap-4 shadow-xl max-h-[85vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center border-b border-border/40 pb-2">
              <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1 font-outfit">
                <Plus className="w-4 h-4 text-primary" /> Agregar Nuevo Servicio
              </h4>
              <button 
                type="button" 
                onClick={() => setIsAddServiceOpen(false)}
                className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Service image picker */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-muted border border-border flex items-center justify-center shadow-inner relative group">
                {serviceImage ? (
                  <img src={serviceImage} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-2 text-[9.5px] text-muted-foreground font-semibold flex flex-col items-center">
                    <Scissors className="w-5 h-5 mb-0.5" />
                    <span>Sin Imagen</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startCamera('service')}
                  className="px-2.5 py-1 bg-primary/10 hover:bg-primary/20 text-primary text-[9px] font-bold rounded-lg flex items-center gap-0.5 cursor-pointer"
                >
                  <Camera className="w-3 h-3" /> Cámara
                </button>
                <label className="px-2.5 py-1 bg-muted hover:bg-muted/80 text-foreground text-[9px] font-bold rounded-lg flex items-center gap-0.5 cursor-pointer border border-border">
                  <Upload className="w-3 h-3" /> Subir
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'service')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Service Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase">Nombre Servicio</label>
              <input
                type="text"
                placeholder="Ej: Manicura Rusa"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
                required
              />
            </div>

            {/* Category Select */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase">Categoría</label>
              <select
                value={serviceCatId}
                onChange={(e) => setServiceCatId(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-xs outline-none cursor-pointer"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Price and Duration */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-muted-foreground uppercase">Precio ($)</label>
                <input
                  type="number"
                  step="0.5"
                  value={servicePrice}
                  onChange={(e) => setServicePrice(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none text-center"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-muted-foreground uppercase">Duración (min)</label>
                <input
                  type="number"
                  value={serviceDuration}
                  onChange={(e) => setServiceDuration(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none text-center"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase">Descripción</label>
              <textarea
                placeholder="Detalles sobre el servicio ofrecido..."
                value={serviceDesc}
                onChange={(e) => setServiceDesc(e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-sm mt-1 cursor-pointer"
            >
              Publicar Servicio
            </button>
          </form>
        </div>
      )}

      {/* EDIT SERVICE MODAL */}
      {isEditServiceOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 flex items-center justify-center p-6 overflow-y-auto animate-in fade-in">
          <form onSubmit={handleEditServiceSubmit} className="bg-card border border-border p-5 rounded-3xl w-full max-w-sm flex flex-col gap-4 shadow-xl max-h-[85vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center border-b border-border/40 pb-2">
              <h4 className="font-extrabold text-sm text-foreground flex items-center gap-1 font-outfit">
                <Edit className="w-4 h-4 text-primary" /> Editar Servicio
              </h4>
              <button 
                type="button" 
                onClick={() => {
                  setEditingServiceId(null);
                  setIsEditServiceOpen(false);
                }}
                className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Service image picker */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-muted border border-border flex items-center justify-center shadow-inner relative group">
                {serviceImage ? (
                  <img src={serviceImage} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-2 text-[9.5px] text-muted-foreground font-semibold flex flex-col items-center">
                    <Scissors className="w-5 h-5 mb-0.5" />
                    <span>Sin Imagen</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startCamera('service')}
                  className="px-2.5 py-1 bg-primary/10 hover:bg-primary/20 text-primary text-[9px] font-bold rounded-lg flex items-center gap-0.5 cursor-pointer"
                >
                  <Camera className="w-3 h-3" /> Cámara
                </button>
                <label className="px-2.5 py-1 bg-muted hover:bg-muted/80 text-foreground text-[9px] font-bold rounded-lg flex items-center gap-0.5 cursor-pointer border border-border">
                  <Upload className="w-3 h-3" /> Subir
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'service')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Service Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase">Nombre Servicio</label>
              <input
                type="text"
                placeholder="Ej: Manicura Rusa"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none"
                required
              />
            </div>

            {/* Category Select */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase">Categoría</label>
              <select
                value={serviceCatId}
                onChange={(e) => setServiceCatId(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-xs outline-none cursor-pointer"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Price and Duration */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-muted-foreground uppercase">Precio ($)</label>
                <input
                  type="number"
                  step="0.5"
                  value={servicePrice}
                  onChange={(e) => setServicePrice(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none text-center"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-muted-foreground uppercase">Duración (min)</label>
                <input
                  type="number"
                  value={serviceDuration}
                  onChange={(e) => setServiceDuration(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none text-center"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1">
              <label className="text-[9px] font-bold text-muted-foreground uppercase">Descripción</label>
              <textarea
                placeholder="Detalles sobre el servicio ofrecido..."
                value={serviceDesc}
                onChange={(e) => setServiceDesc(e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-background border border-border/80 focus:border-primary rounded-xl text-xs outline-none resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-sm mt-1 cursor-pointer"
            >
              Guardar Cambios
            </button>
          </form>
        </div>
      )}

      {/* Bottom navbar */}
      <BottomNav />
    </div>
  );
}
