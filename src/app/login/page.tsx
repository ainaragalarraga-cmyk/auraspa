'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { Sparkles, Mail, User, Phone, ArrowLeft, Loader2, ShieldCheck, Heart } from 'lucide-react';
import { useStore } from '@/store/useStore';

// Zod schemas for form validation
const loginSchema = zod.object({
  email: zod.string().email('Ingresa un correo electrónico válido'),
  password: zod.string().min(1, 'La contraseña es requerida'),
});

const registerSchema = zod.object({
  name: zod.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
  email: zod.string().email('Ingresa un correo electrónico válido'),
  phone: zod.string().min(8, 'Ingresa un teléfono válido de al menos 8 dígitos'),
  role: zod.enum(['client', 'spa']),
  businessName: zod.string().optional(),
  password: zod.string()
    .min(8, 'Mínimo 8 caracteres')
    .regex(/[A-Za-z]/, 'Debe contener al menos una letra')
    .regex(/\d/, 'Debe contener al menos un número'),
  confirmPassword: zod.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
}).refine((data) => {
  if (data.role === 'spa' && (!data.businessName || !data.businessName.trim())) {
    return false;
  }
  return true;
}, {
  message: 'Por favor ingresa el nombre de tu establecimiento.',
  path: ['businessName'],
});

type LoginFormValues = zod.infer<typeof loginSchema>;
type RegisterFormValues = zod.infer<typeof registerSchema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, user, isAuthenticating } = useStore();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [successMsg, setSuccessMsg] = useState('');

  // Automatically redirect if already authenticated
  useEffect(() => {
    if (user) {
      if (user.role === 'spa') router.push('/dashboard');
      else if (user.role === 'admin') router.push('/admin');
      else router.push('/');
    }
  }, [user, router]);

  const [loginError, setLoginError] = useState('');

  // Login form hook
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Register form hook
  const {
    register: registerSignUp,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
    watch: watchRegister,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'client',
      businessName: '',
      password: '',
      confirmPassword: '',
    },
  });

  const [avatarBase64, setAvatarBase64] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const signUpRole = watchRegister('role');

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen debe ser menor a 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const passwordValue = watchRegister('password') || '';
  const passConditions = {
    length: passwordValue.length >= 8,
    letter: /[A-Za-z]/.test(passwordValue),
    number: /\d/.test(passwordValue),
  };

  const onLogin = async (data: LoginFormValues) => {
    setLoginError('');
    const res = await login(data.email, data.password);
    if (res.success) {
      const activeUser = useStore.getState().user;
      if (activeUser) {
        document.cookie = `spaconnect-session=sb-session-token; path=/; max-age=86400`;
        document.cookie = `spaconnect-role=${activeUser.role}; path=/; max-age=86400`;
        
        if (activeUser.role === 'spa') router.push('/dashboard');
        else if (activeUser.role === 'admin') router.push('/admin');
        else router.push('/');
      }
    } else {
      setLoginError(res.error || 'Credenciales incorrectas');
    }
  };

  const onRegister = async (data: RegisterFormValues) => {
    setSuccessMsg('');
    const res = await register(
      data.name,
      data.email,
      data.phone,
      data.role,
      data.password,
      avatarBase64,
      data.businessName,
      '', // businessDesc
      'Samborondón', // city
      '', // address
      selectedCategories // businessCategories
    );
    if (res.success) {
      setSuccessMsg('¡Cuenta creada con éxito! Redirigiendo...');

        // Aviso de bienvenida vía n8n (no bloquea el flujo si falla)
      fetch('https://valentinatenesaca.app.n8n.cloud/webhook/nuevo-registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: data.name, correo: data.email }),
      }).catch((err) => console.error('Error avisando a n8n:', err));

      setTimeout(() => {
        if (data.role === 'spa') router.push('/dashboard');
        else router.push('/');
      }, 1500);
    } else {
      alert(res.error || 'Error al registrar la cuenta');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background px-6 py-8 justify-between relative overflow-hidden">
      {/* Back button */}
      <div className="absolute top-6 left-6 z-10">
        <button
          onClick={() => router.push('/')}
          className="w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Hero Header logo */}
      <div className="flex flex-col items-center mt-12 text-center">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
          <Sparkles className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-2xl font-extrabold tracking-wider font-outfit text-foreground uppercase">
          SpaConnect
        </h2>
        <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase -mt-0.5">
          Beauty Booking App
        </p>
      </div>

      {/* Main card */}
      <div className="my-auto w-full max-w-sm mx-auto bg-card border border-border/80 rounded-3xl p-6 shadow-md z-10 mt-8">
        {/* Toggle Mode headers */}
        <div className="flex border-b border-border mb-6">
          <button
            onClick={() => { setMode('login'); setSuccessMsg(''); }}
            className={`flex-1 pb-3 text-sm font-semibold transition-all ${
              mode === 'login' 
                ? 'text-primary border-b-2 border-primary font-bold' 
                : 'text-muted-foreground'
            }`}
          >
            Iniciar sesión
          </button>
          <button
            onClick={() => { setMode('register'); setSuccessMsg(''); }}
            className={`flex-1 pb-3 text-sm font-semibold transition-all ${
              mode === 'register' 
                ? 'text-primary border-b-2 border-primary font-bold' 
                : 'text-muted-foreground'
            }`}
          >
            Crear cuenta
          </button>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl p-3 mb-4 text-center">
            {successMsg}
          </div>
        )}

        {loginError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl p-3 mb-4 text-center font-medium">
            {loginError}
          </div>
        )}

        {/* 1. LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit(onLogin)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Correo electrónico</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  {...registerLogin('email')}
                  className="w-full pl-9 pr-3 py-2.5 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm outline-none transition-all"
                />
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
              </div>
              {loginErrors.email && (
                <span className="text-[10px] text-primary">{loginErrors.email.message}</span>
              )}
            </div>

            {/* Password input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Contraseña</label>
              <input
                type="password"
                placeholder="Ingresa tu contraseña"
                {...registerLogin('password')}
                className="w-full px-3.5 py-2.5 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm outline-none transition-all"
              />
              {loginErrors.password && (
                <span className="text-[10px] text-primary">{loginErrors.password.message}</span>
              )}
            </div>


            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-full shadow-md hover:bg-primary/95 transition-all mt-2 flex items-center justify-center gap-2"
            >
              {isAuthenticating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Ingresando...
                </>
              ) : (
                'Ingresar'
              )}
            </button>
          </form>
        )}

        {/* 2. REGISTER FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit(onRegister)} className="flex flex-col gap-3.5 max-h-[60vh] overflow-y-auto pr-1 no-scrollbar">
            
            {/* 1. Tipo de Cuenta (At the top) */}
            <div className="flex flex-col gap-1.5 border-b border-border/40 pb-3">
              <label className="text-xs font-semibold text-muted-foreground">Tipo de Cuenta</label>
              <div className="flex gap-3">
                <label className="flex-1 flex items-center justify-center gap-1.5 p-2 bg-background border border-border hover:bg-muted/30 rounded-xl cursor-pointer text-xs font-semibold select-none">
                  <input
                    type="radio"
                    value="client"
                    checked={signUpRole === 'client'}
                    {...registerSignUp('role')}
                    className="accent-primary"
                  />
                  Soy Cliente
                </label>
                <label className="flex-1 flex items-center justify-center gap-1.5 p-2 bg-background border border-border hover:bg-muted/30 rounded-xl cursor-pointer text-xs font-semibold select-none">
                  <input
                    type="radio"
                    value="spa"
                    checked={signUpRole === 'spa'}
                    {...registerSignUp('role')}
                    className="accent-primary"
                  />
                  Soy Spa
                </label>
              </div>
              {registerErrors.role && (
                <span className="text-[10px] text-primary">{registerErrors.role.message}</span>
              )}
            </div>

            {/* 2. Nombre del establecimiento (dynamic with smooth transition) */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
              signUpRole === 'spa' ? 'max-h-24 opacity-100 mb-0.5' : 'max-h-0 opacity-0 pointer-events-none'
            }`}>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-muted-foreground">Nombre del establecimiento</label>
                  {registerErrors.businessName && (
                    <span className="text-[10px] text-primary font-medium">{registerErrors.businessName.message}</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Ej: Aura Spa, Beauty Studio..."
                  {...registerSignUp('businessName')}
                  className="w-full px-3.5 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                />
              </div>
            </div>

            {/* Avatar Upload with Circular Preview */}
            <div className="flex flex-col items-center gap-2 mb-2">
              <div className="relative w-20 h-20 rounded-full border-2 border-primary/20 bg-muted overflow-hidden flex items-center justify-center shadow-inner group">
                {avatarBase64 ? (
                  <img src={avatarBase64} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center flex flex-col items-center justify-center p-2 text-[9px] text-muted-foreground font-semibold">
                    <span>📷</span>
                    <span>{signUpRole === 'spa' ? 'Subir Logo' : 'Subir foto'}</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              <span className="text-[9px] text-muted-foreground">
                {signUpRole === 'spa' ? 'Logo o foto de tu negocio' : 'Opcional: Selecciona una foto para tu perfil'}
              </span>
            </div>

            {/* Nombre completo / Propietario (adaptable) */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-muted-foreground">
                {signUpRole === 'spa' ? 'Nombre completo del propietario' : 'Nombre completo'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder={signUpRole === 'spa' ? 'Tu nombre (Propietario)' : 'Tu nombre'}
                  {...registerSignUp('name')}
                  className="w-full pl-9 pr-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                />
                <User className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
              </div>
              {registerErrors.name && (
                <span className="text-[10px] text-primary">{registerErrors.name.message}</span>
              )}
            </div>

            {/* Correo electrónico */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-muted-foreground">Correo electrónico</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  {...registerSignUp('email')}
                  className="w-full pl-9 pr-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                />
                <Mail className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
              </div>
              {registerErrors.email && (
                <span className="text-[10px] text-primary">{registerErrors.email.message}</span>
              )}
            </div>

            {/* Teléfono celular */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-muted-foreground">Teléfono celular</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="0991234567"
                  {...registerSignUp('phone')}
                  className="w-full pl-9 pr-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
                />
                <Phone className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-2.5" />
              </div>
              {registerErrors.phone && (
                <span className="text-[10px] text-primary">{registerErrors.phone.message}</span>
              )}
            </div>

            {/* Servicios Ofrecidos (dynamic checkboxes) */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
              signUpRole === 'spa' ? 'max-h-56 opacity-100 mb-0.5' : 'max-h-0 opacity-0 pointer-events-none'
            }`}>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground block">¿Qué servicios ofrece tu negocio?</label>
                <div className="grid grid-cols-2 gap-2 bg-muted/40 border border-border/60 p-3 rounded-2xl max-h-36 overflow-y-auto no-scrollbar">
                  {['Cabello', 'Uñas', 'Maquillaje', 'Faciales', 'Masajes', 'Barbería', 'Depilación', 'Spa', 'Otros'].map((catName) => (
                    <label key={catName} className="flex items-center gap-2 text-xs text-foreground cursor-pointer select-none">
                      <input
                        type="checkbox"
                        value={catName}
                        checked={selectedCategories.includes(catName)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCategories([...selectedCategories, catName]);
                          } else {
                            setSelectedCategories(selectedCategories.filter(c => c !== catName));
                          }
                        }}
                        className="accent-primary w-3.5 h-3.5 rounded border-border"
                      />
                      {catName}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Password input */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-muted-foreground">Contraseña</label>
              <input
                type="password"
                placeholder="Crear contraseña"
                {...registerSignUp('password')}
                className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
              />
              {registerErrors.password && (
                <span className="text-[10px] text-primary">{registerErrors.password.message}</span>
              )}
              
              {/* Password strength checklist */}
              <div className="mt-1 bg-muted/40 p-2.5 rounded-xl border border-border/50 text-[9px] flex flex-col gap-1">
                <span className="font-bold text-muted-foreground uppercase tracking-wider text-[8px]">Seguridad de contraseña:</span>
                <div className="flex items-center gap-1.5">
                  <span className={passConditions.length ? "text-emerald-500" : "text-muted-foreground"}>
                    {passConditions.length ? "✔" : "○"} Mínimo 8 caracteres
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={passConditions.letter ? "text-emerald-500" : "text-muted-foreground"}>
                    {passConditions.letter ? "✔" : "○"} Al menos una letra (A-Z)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={passConditions.number ? "text-emerald-500" : "text-muted-foreground"}>
                    {passConditions.number ? "✔" : "○"} Al menos un número (0-9)
                  </span>
                </div>
              </div>
            </div>

            {/* Confirm password */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-muted-foreground">Confirmar contraseña</label>
              <input
                type="password"
                placeholder="Repetir contraseña"
                {...registerSignUp('confirmPassword')}
                className="w-full px-3 py-2 bg-background border border-border/80 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-xs outline-none transition-all"
              />
              {registerErrors.confirmPassword && (
                <span className="text-[10px] text-primary">{registerErrors.confirmPassword.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-full shadow-md hover:bg-primary/95 transition-all mt-2 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isAuthenticating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Registrando...
                </>
              ) : (
                'Registrarse'
              )}
            </button>
          </form>
        )}

        {/* Social Sign-in Divider */}
        <div className="flex items-center my-4">
          <div className="flex-grow border-t border-border/80"></div>
          <span className="px-3 text-xs text-muted-foreground uppercase tracking-wider">o continúa con</span>
          <div className="flex-grow border-t border-border/80"></div>
        </div>

        {/* Social Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => useStore.getState().loginWithGoogle().then(res => {
              if (res.success) {
                const activeUser = useStore.getState().user;
                if (activeUser) {
                  if (activeUser.role === 'spa') router.push('/dashboard');
                  else if (activeUser.role === 'admin') router.push('/admin');
                  else router.push('/');
                }
              }
            })}
            className="flex-1 py-2.5 bg-card hover:bg-muted border border-border rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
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
            onClick={() => useStore.getState().loginWithApple().then(res => {
              if (res.success) {
                const activeUser = useStore.getState().user;
                if (activeUser) {
                  if (activeUser.role === 'spa') router.push('/dashboard');
                  else if (activeUser.role === 'admin') router.push('/admin');
                  else router.push('/');
                }
              }
            })}
            className="flex-1 py-2.5 bg-card hover:bg-muted border border-border rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <svg className="w-4 h-4 fill-foreground" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.23.67-2.95 1.49-.65.73-1.22 1.87-1.07 2.99 1.12.09 2.27-.55 3.03-1.42z"/>
            </svg>
            Apple
          </button>
        </div>
      </div>

      {/* Bottom info */}
      <div className="text-center text-[10px] text-muted-foreground mt-4">
        Al continuar aceptas nuestros Términos y Condiciones.
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
