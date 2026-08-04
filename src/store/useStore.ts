import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

// TypeScript Definitions matching Supabase Schema
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: 'client' | 'spa' | 'admin';
  password?: string;
  saved_cards?: Array<{ name: string; number: string; expiry: string; cvv: string }>;
  is_premium?: boolean;
  premium_until?: string;
  firstBookingDiscountAvailable?: boolean;
  favorites?: string[];
  notifications?: Notification[];
  business_name?: string;
}

export interface Spa {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  rating: number;
  cover_image: string;
  phone?: string;
  categories?: string[];
  created_at?: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Service {
  id: string;
  spa_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  image_url?: string;
  category?: string;
}

export interface Employee {
  id: string;
  spa_id: string;
  name: string;
  specialty: string;
}

export interface Availability {
  id: string;
  employee_id: string;
  day_of_week: number; // 0 = Sun, 1 = Mon ...
  start_time: string; // "09:00"
  end_time: string; // "18:00"
}

export interface Appointment {
  id: string;
  user_id: string;
  spa_id: string;
  service_id: string;
  employee_id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  price_paid?: number;
  payment_method?: string;
}

export interface Review {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  spa_id: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  spa_id: string;
}

export interface Trend {
  id: string;
  title: string;
  image: string;
  category: string;
  saves: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

interface BookingState {
  spaId: string | null;
  serviceId: string | null;
  employeeId: string | null;
  date: string | null;
  time: string | null;
}

interface AppState {
  // Authentication
  user: User | null;
  registeredUsers: User[];
  isAuthenticating: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    phone: string,
    role: 'client' | 'spa' | 'admin',
    password?: string,
    avatarUrl?: string,
    businessName?: string,
    businessDesc?: string,
    city?: string,
    address?: string,
    businessCategories?: string[]
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginWithApple: () => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: Partial<User>) => void;
  changeUserPassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  saveCardToProfile: (card: { name: string; number: string; expiry: string; cvv: string }) => void;
  subscribeToPremium: (card?: { name: string; number: string; expiry: string; cvv: string }) => void;
  unsubscribeFromPremium: () => void;
  updateSpaProfile: (spaId: string, updates: Partial<Spa>) => void;

  // Search, Filters & Cities
  selectedCity: string;
  searchQuery: string;
  selectedCategory: string | null;
  priceFilter: number | null;
  ratingFilter: number | null;
  setSelectedCity: (city: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  setPriceFilter: (price: number | null) => void;
  setRatingFilter: (rating: number | null) => void;

  // Spa Comparison
  comparedSpas: string[]; // Spa IDs
  toggleCompareSpa: (spaId: string) => void;
  clearComparison: () => void;

  // Favorites
  favorites: string[]; // Spa IDs
  toggleFavorite: (spaId: string) => void;

  // Booking Flow
  bookingState: BookingState;
  setBookingSpa: (spaId: string | null) => void;
  setBookingService: (serviceId: string | null) => void;
  setBookingEmployee: (employeeId: string | null) => void;
  setBookingDate: (date: string | null) => void;
  setBookingTime: (time: string | null) => void;
  confirmBooking: () => Promise<boolean>;

  // Notifications
  notifications: Notification[];
  addNotification: (title: string, message: string) => void;
  markAllNotificationsAsRead: () => void;

  // Global UI
  darkMode: boolean;
  toggleDarkMode: () => void;

  // Mock Database State (CRUD in Mock Mode)
  spas: Spa[];
  categories: Category[];
  services: Service[];
  employees: Employee[];
  availability: Availability[];
  appointments: Appointment[];
  reviews: Review[];
  trends: Trend[];

  // Partner Dashboard CRUD
  addSpaService: (spaId: string, service: Omit<Service, 'id' | 'spa_id'>) => void;
  updateSpaService: (serviceId: string, service: Partial<Service>) => void;
  deleteSpaService: (serviceId: string) => void;
  updateAppointmentStatus: (appointmentId: string, status: Appointment['status']) => void;
  addEmployee: (spaId: string, name: string, specialty: string) => void;
  addReview: (spaId: string, rating: number, comment: string) => void;

  // Checkout & Promotion states
  activeDiscount: number; // 0.0 or 0.2
  paymentMethod: 'card' | 'local' | null;
  cardDetails: { name: string; number: string; expiry: string; cvv: string } | null;
  setPaymentMethod: (method: 'card' | 'local' | null) => void;
  setCardDetails: (details: { name: string; number: string; expiry: string; cvv: string } | null) => void;
  applyPromoCode: (active: boolean) => void;
}

// Initial Mock Seed Data
const mockCategories: Category[] = [
  { id: 'cat-1', name: 'Uñas' },
  { id: 'cat-2', name: 'Cabello' },
  { id: 'cat-3', name: 'Masajes' },
  { id: 'cat-4', name: 'Maquillaje' },
  { id: 'cat-5', name: 'Cejas' },
  { id: 'cat-6', name: 'Pestañas' },
  { id: 'cat-7', name: 'Faciales' },
];

const mockSpas: Spa[] = [
  {
    id: 'spa-1',
    owner_id: 'owner-1',
    name: 'Aura Spa',
    description: 'Centro premium de bienestar y spa en el corazón de Samborondón. Disfruta de una experiencia relajante con tratamientos de primer nivel.',
    address: 'Av. Samborondón Km 2.5',
    city: 'Samborondón',
    latitude: -2.1408,
    longitude: -79.8642,
    rating: 4.9,
    cover_image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800',
  },
  {
    id: 'spa-2',
    owner_id: 'owner-2',
    name: 'Alma Spa',
    description: 'Tratamientos de uñas y cuidado facial de lujo. Diseños exclusivos y marcas seleccionadas para realzar tu belleza natural.',
    address: 'Plaza Lagos, Samborondón',
    city: 'Samborondón',
    latitude: -2.1245,
    longitude: -79.8512,
    rating: 4.8,
    cover_image: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?q=80&w=800',
  },
  {
    id: 'spa-3',
    owner_id: 'owner-3',
    name: 'Zenith Spa',
    description: 'El escape perfecto para masajes terapéuticos, relajación y diseño de cejas. Reconéctate con tu paz interior.',
    address: 'Samborondón Business Center',
    city: 'Samborondón',
    latitude: -2.1385,
    longitude: -79.8601,
    rating: 4.7,
    cover_image: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?q=80&w=800',
  },
  {
    id: 'spa-4',
    owner_id: 'owner-4',
    name: 'Luna Spa',
    description: 'Especialistas en cejas, pestañas y maquillaje premium para eventos y novias. Miradas que impactan.',
    address: 'Centro Comercial Las Terrazas',
    city: 'Samborondón',
    latitude: -2.1121,
    longitude: -79.8711,
    rating: 4.6,
    cover_image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=800',
  },
  {
    id: 'spa-5',
    owner_id: 'owner-5',
    name: 'Lol Spa',
    description: 'Diversión, frescura y belleza: manicura de diseño, coloración capilar y tendencias modernas.',
    address: 'Vía a la Costa, Guayaquil',
    city: 'Guayaquil',
    latitude: -2.1741,
    longitude: -79.9723,
    rating: 4.5,
    cover_image: 'https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?q=80&w=800',
  },
  {
    id: 'spa-6',
    owner_id: 'owner-6',
    name: 'Wow Spa',
    description: 'Tratamientos capilares orgánicos, masajes corporales profundos y spa de pies rejuvenecedor.',
    address: 'Samborondón Km 9.5',
    city: 'Samborondón',
    latitude: -2.0621,
    longitude: -79.8423,
    rating: 4.4,
    cover_image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800',
  },
];

const mockServices: Service[] = [
  // Aura Spa Services
  { id: 'srv-1', spa_id: 'spa-1', category_id: 'cat-3', name: 'Masaje Relajante con Piedras Calientes', description: 'Masaje de cuerpo entero para liberar tensiones usando piedras volcánicas calientes y aceites esenciales.', price: 50.00, duration: 60 },
  { id: 'srv-2', spa_id: 'spa-1', category_id: 'cat-7', name: 'Limpieza Facial Profunda', description: 'Exfoliación, vapor de ozono, extracción de impurezas y mascarilla hidratante.', price: 35.00, duration: 45 },
  { id: 'srv-3', spa_id: 'spa-1', category_id: 'cat-1', name: 'Manicura Spa', description: 'Cuidado completo de uñas, exfoliación, masaje de manos y esmaltado semipermanente.', price: 25.00, duration: 45 },
  // Alma Spa Services
  { id: 'srv-4', spa_id: 'spa-2', category_id: 'cat-1', name: 'Uñas Acrílicas de Diseño', description: 'Esculpido de uñas acrílicas con decoraciones personalizadas y nail art de tendencia.', price: 42.00, duration: 90 },
  { id: 'srv-5', spa_id: 'spa-2', category_id: 'cat-1', name: 'Pedicura Jelly Spa', description: 'Pedicura relajante con tina de gelatina, sales minerales, masaje exfoliante e hidratación.', price: 35.00, duration: 50 },
  { id: 'srv-6', spa_id: 'spa-2', category_id: 'cat-7', name: 'Tratamiento Glow Antiage', description: 'Peeling suave y aplicación de sérum concentrado de vitamina C con aparatología.', price: 55.00, duration: 40 },
  // Zenith Spa Services
  { id: 'srv-7', spa_id: 'spa-3', category_id: 'cat-3', name: 'Masaje Descontracturante', description: 'Masaje con presión fuerte enfocado en cuello, espalda y hombros para liberar contracturas musculares.', price: 45.00, duration: 50 },
  { id: 'srv-8', spa_id: 'spa-3', category_id: 'cat-5', name: 'Diseño y Perfilado de Cejas con Henna', description: 'Diseño personalizado según tu rostro, depilación con hilo y sombreado con henna natural.', price: 20.00, duration: 30 },
  // Luna Spa Services
  { id: 'srv-9', spa_id: 'spa-4', category_id: 'cat-6', name: 'Lifting de Pestañas + Tinte', description: 'Elevación de tus pestañas naturales desde la raíz con aplicación de queratina y tinte oscuro.', price: 30.00, duration: 60 },
  { id: 'srv-10', spa_id: 'spa-4', category_id: 'cat-4', name: 'Maquillaje Social Premium', description: 'Maquillaje profesional de alta duración para eventos sociales. Incluye pestañas postizas.', price: 60.00, duration: 75 },
  // Lol Spa Services
  { id: 'srv-11', spa_id: 'spa-5', category_id: 'cat-1', name: 'Manicura Express', description: 'Limado de uñas, cuidado de cutículas y esmaltado tradicional rápido.', price: 15.00, duration: 20 },
  { id: 'srv-12', spa_id: 'spa-5', category_id: 'cat-2', name: 'Lavado + Ondas/Lacio de Tendencia', description: 'Lavado con shampoo orgánico y peinado con ondas sueltas o alisado brillante.', price: 25.00, duration: 40 },
  // Wow Spa Services
  { id: 'srv-13', spa_id: 'spa-6', category_id: 'cat-3', name: 'Masaje de Pies Cansados', description: 'Reflexología podal y baño de pies con sales relajantes.', price: 22.00, duration: 30 },
  { id: 'srv-14', spa_id: 'spa-6', category_id: 'cat-2', name: 'Corte de Cabello + Tratamiento Hidratante', description: 'Asesoramiento de imagen, corte personalizado y mascarilla nutritiva.', price: 38.00, duration: 60 },
];

const mockEmployees: Employee[] = [
  // Aura Spa Employees
  { id: 'emp-1', spa_id: 'spa-1', name: 'María Paula', specialty: 'Masajista y Cosmiatra' },
  { id: 'emp-2', spa_id: 'spa-1', name: 'Ana Sofía', specialty: 'Estilista de Uñas' },
  // Alma Spa Employees
  { id: 'emp-3', spa_id: 'spa-2', name: 'Carla Ruiz', specialty: 'Master Nail Artist' },
  { id: 'emp-4', spa_id: 'spa-2', name: 'Domenica V.', specialty: 'Esteticista' },
  // Zenith Spa Employees
  { id: 'emp-5', spa_id: 'spa-3', name: 'Carlos Ortega', specialty: 'Terapeuta de Masajes' },
  { id: 'emp-6', spa_id: 'spa-3', name: 'Estefanía M.', specialty: 'Brow Artist' },
  // Luna Spa Employees
  { id: 'emp-7', spa_id: 'spa-4', name: 'Daniela Alarcón', specialty: 'Lash & Brow Specialist' },
  { id: 'emp-8', spa_id: 'spa-4', name: 'Valeria C.', specialty: 'Makeup Artist' },
  // Lol Spa Employees
  { id: 'emp-9', spa_id: 'spa-5', name: 'Camila Reyes', specialty: 'Estilista General' },
  // Wow Spa Employees
  { id: 'emp-10', spa_id: 'spa-6', name: 'Natalia Pino', specialty: 'Terapeuta y Estilista' },
];

const mockAvailability: Availability[] = [
  // 9:00 AM to 6:00 PM (18:00) availability for everyone from Monday (1) to Saturday (6)
  ...mockEmployees.flatMap((emp) =>
    [1, 2, 3, 4, 5, 6].map((day) => ({
      id: `av-${emp.id}-${day}`,
      employee_id: emp.id,
      day_of_week: day,
      start_time: '09:00',
      end_time: '18:00',
    }))
  ),
];

const mockReviews: Review[] = [
  { id: 'rev-1', user_id: 'client-1', user_name: 'Isabella Gómez', user_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150', spa_id: 'spa-1', rating: 5, comment: '¡Excelente atención! El masaje relajante fue de otro mundo y la ambientación del spa te transporta por completo. Definitivamente volveré.', date: '2026-05-28' },
  { id: 'rev-2', user_id: 'client-2', user_name: 'Valentina Noboa', user_avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150', spa_id: 'spa-1', rating: 4, comment: 'Muy buena limpieza facial profunda, el personal es muy amable y profesional. Solo hubo un retraso de 5 minutos al iniciar.', date: '2026-05-30' },
  { id: 'rev-3', user_id: 'client-3', user_name: 'Gabriela Ponce', user_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150', spa_id: 'spa-2', rating: 5, comment: 'Las mejores uñas acrílicas de Samborondón. Carla tiene un pulso increíble y sus diseños a mano alzada son verdaderas obras de arte.', date: '2026-06-02' },
  { id: 'rev-4', user_id: 'client-4', user_name: 'Natalia Castro', user_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150', spa_id: 'spa-3', rating: 5, comment: 'El perfilado de cejas con henna me quedó espectacular. La depilación con hilo fue rápida y casi indolora. ¡Súper recomendado!', date: '2026-06-03' },
];

const mockAppointments: Appointment[] = [
  { id: 'apt-1', user_id: 'client-default', spa_id: 'spa-1', service_id: 'srv-1', employee_id: 'emp-1', date: '2026-06-09', time: '10:00', status: 'approved' },
  { id: 'apt-2', user_id: 'client-default', spa_id: 'spa-2', service_id: 'srv-4', employee_id: 'emp-3', date: '2026-06-12', time: '15:00', status: 'pending' },
];

const mockTrends: Trend[] = [
  { id: 'trend-1', title: 'Uñas Coquette en tonos rosa pastel y mini perlas en relieve', image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=800', category: 'Uñas', saves: 342 },
  { id: 'trend-2', title: 'Corte Shag Desfilado con flequillo cortina y textura natural', image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=800', category: 'Cabello', saves: 219 },
  { id: 'trend-3', title: 'Laminated Brows y Glazed Lips en tonos nude brillantes', image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=800', category: 'Maquillaje', saves: 512 },
  { id: 'trend-4', title: 'Manicura francesa metálica cromada en oro y plata', image: 'https://images.unsplash.com/photo-1632345031435-8797b2d58045?q=80&w=800', category: 'Uñas', saves: 188 },
  { id: 'trend-5', title: 'Delineado flotante gráfico en tonos pastel y neón', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=800', category: 'Maquillaje', saves: 98 },
  { id: 'trend-6', title: 'Corte Bob Glossy Ultra Liso con acabado espejo', image: 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?q=80&w=800', category: 'Cabello', saves: 421 },
];

const mockNotifications: Notification[] = [
  { id: 'not-1', title: 'Reserva Aprobada', message: 'Tu cita para Masaje con Piedras Calientes en Aura Spa ha sido aprobada para el 9 de Junio a las 10:00.', date: '2026-06-01', read: false },
  { id: 'not-2', title: 'Nueva Tendencia', message: 'Descubre las tendencias de Uñas Coquette que están arrasando esta semana.', date: '2026-06-03', read: true },
];

const isClient = typeof window !== 'undefined';

const getSavedUser = (): User | null => {
  if (!isClient) return null;
  const saved = localStorage.getItem('spaconnect_active_user');
  return saved ? JSON.parse(saved) : null;
};

const getSavedRegisteredUsers = (): User[] => {
  if (!isClient) return [];
  const saved = localStorage.getItem('spaconnect_registered_users');
  if (saved) return JSON.parse(saved);

  // Seed default admin ONLY so they can test the admin view
  const defaultUsers: User[] = [
    {
      id: 'admin-default',
      name: 'Administrador Aura',
      email: 'admin@aura.com',
      phone: '0977654321',
      avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150',
      role: 'admin',
      password: 'Password123',
      saved_cards: [],
      is_premium: false,
      firstBookingDiscountAvailable: true,
      favorites: [],
      notifications: [],
    }
  ];
  localStorage.setItem('spaconnect_registered_users', JSON.stringify(defaultUsers));
  return defaultUsers;
};

const getSavedSpas = (): Spa[] => {
  if (!isClient) return [];
  const saved = localStorage.getItem('spaconnect_spas');
  return saved ? JSON.parse(saved) : [];
};

const getSavedServices = (): Service[] => {
  if (!isClient) return [];
  const saved = localStorage.getItem('spaconnect_services');
  return saved ? JSON.parse(saved) : [];
};

const getSavedAppointments = (): Appointment[] => {
  if (!isClient) return [];
  const saved = localStorage.getItem('spaconnect_appointments');
  return saved ? JSON.parse(saved) : [];
};

const getSavedEmployees = (): Employee[] => {
  if (!isClient) return [];
  const saved = localStorage.getItem('spaconnect_employees');
  return saved ? JSON.parse(saved) : [];
};

// Sync active user notifications and favorites
const initialUser = getSavedUser();

export const useStore = create<AppState>((set, get) => ({
  // Authentication State
  user: initialUser,
  registeredUsers: isClient ? getSavedRegisteredUsers() : [],
  isAuthenticating: false,

  login: async (email, password) => {
    set({ isAuthenticating: true });

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        set({ isAuthenticating: false });
        return { success: false, error: error.message };
      }

      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError || !profile) {
        const newProfile: User = {
          id: data.user.id,
          name: email.split('@')[0],
          email: email,
          role: email.includes('admin') ? 'admin' : (email.includes('spa') ? 'spa' : 'client'),
          firstBookingDiscountAvailable: true,
        };
        await supabase.from('users').insert([newProfile]);
        
        set({ 
          user: newProfile,
          isAuthenticating: false,
          favorites: [],
          notifications: []
        });
        if (isClient) {
          localStorage.setItem('spaconnect_active_user', JSON.stringify(newProfile));
          document.cookie = `spaconnect-session=sb-session-token; path=/; max-age=86400`;
          document.cookie = `spaconnect-role=${newProfile.role}; path=/; max-age=86400`;
        }
        return { success: true };
      }

      const mappedUser: User = {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        avatar_url: profile.avatar_url,
        role: profile.role,
        is_premium: false,
        firstBookingDiscountAvailable: true,
        favorites: [],
        notifications: [],
      };

      set({ 
        user: mappedUser, 
        isAuthenticating: false,
        favorites: [],
        notifications: []
      });

      if (isClient) {
        localStorage.setItem('spaconnect_active_user', JSON.stringify(mappedUser));
        document.cookie = `spaconnect-session=sb-session-token; path=/; max-age=86400`;
        document.cookie = `spaconnect-role=${mappedUser.role}; path=/; max-age=86400`;
      }
      return { success: true };
    }

    await new Promise((resolve) => setTimeout(resolve, 800));

    const registeredUsers = getSavedRegisteredUsers();
    const foundUser = registeredUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!foundUser) {
      set({ isAuthenticating: false });
      return { success: false, error: 'Usuario no registrado' };
    }

    if (foundUser.password !== password) {
      set({ isAuthenticating: false });
      return { success: false, error: 'Contraseña incorrecta' };
    }

    set({ 
      user: foundUser, 
      isAuthenticating: false,
      favorites: foundUser.favorites || [],
      notifications: foundUser.notifications || []
    });

    if (isClient) {
      localStorage.setItem('spaconnect_active_user', JSON.stringify(foundUser));
      document.cookie = `spaconnect-session=mock-token; path=/; max-age=86400`;
      document.cookie = `spaconnect-role=${foundUser.role}; path=/; max-age=86400`;
    }
    return { success: true };
  },

  register: async (
    name,
    email,
    phone,
    role,
    password,
    avatarUrl,
    businessName,
    businessDesc,
    city,
    address,
    businessCategories
  ) => {
    set({ isAuthenticating: true });

    if (supabase) {
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password: password || 'Password123' 
      });
      if (error) {
        set({ isAuthenticating: false });
        return { success: false, error: error.message };
      }

      if (!data.user) {
        set({ isAuthenticating: false });
        return { success: false, error: 'No se pudo crear el usuario.' };
      }

      const newProfile = {
        id: data.user.id,
        name,
        email,
        phone: phone || '',
        avatar_url: avatarUrl || '',
        role,
      };

      const { error: profileError } = await supabase.from('users').insert([newProfile]);
      if (profileError) {
        console.error('Error creating profile row:', profileError);
      }

      if (role === 'spa' && businessName) {
        const newSpa = {
          owner_id: data.user.id,
          name: businessName,
          description: businessDesc || '',
          city: city || 'Samborondón',
          address: address || '',
          rating: 5.0,
          cover_image: avatarUrl || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800',
          phone: phone || '',
        };
        await supabase.from('spas').insert([newSpa]);

        const newBiz = {
          owner_id: data.user.id,
          business_name: businessName,
          description: businessDesc || '',
          city: city || 'Samborondón',
          address: address || '',
          phone: phone || '',
          profile_image: avatarUrl || '',
        };
        const { data: createdBiz } = await supabase.from('businesses').insert([newBiz]).select();
        
        if (createdBiz && createdBiz[0] && businessCategories && businessCategories.length > 0) {
          const catRows = businessCategories.map(cat => ({
            business_id: createdBiz[0].id,
            category: cat
          }));
          await supabase.from('business_categories').insert(catRows);
        }
      }

      const mappedUser: User = {
        id: data.user.id,
        name,
        email,
        phone,
        avatar_url: avatarUrl,
        role,
        is_premium: false,
        firstBookingDiscountAvailable: true,
        favorites: [],
        notifications: [],
        business_name: role === 'spa' ? businessName : undefined,
      };

      set({
        user: mappedUser,
        isAuthenticating: false,
        favorites: [],
        notifications: [],
      });

      if (isClient) {
        localStorage.setItem('spaconnect_active_user', JSON.stringify(mappedUser));
        document.cookie = `spaconnect-session=sb-session-token; path=/; max-age=86400`;
        document.cookie = `spaconnect-role=${mappedUser.role}; path=/; max-age=86400`;
      }

      return { success: true };
    }

    await new Promise((resolve) => setTimeout(resolve, 800));

    const registeredUsers = getSavedRegisteredUsers();
    const emailExists = registeredUsers.some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (emailExists) {
      set({ isAuthenticating: false });
      return { success: false, error: 'El correo ya está registrado' };
    }

    const finalAvatar = avatarUrl || '';

    const newUser: User = {
      id: Math.random().toString(36).substring(7),
      name,
      email,
      phone,
      avatar_url: finalAvatar,
      role,
      password: password || 'Password123',
      saved_cards: [],
      is_premium: false,
      firstBookingDiscountAvailable: true,
      favorites: [],
      notifications: [],
      business_name: role === 'spa' ? businessName : undefined,
    };

    const updatedUsers = [...registeredUsers, newUser];
    if (isClient) {
      localStorage.setItem('spaconnect_registered_users', JSON.stringify(updatedUsers));
      localStorage.setItem('spaconnect_active_user', JSON.stringify(newUser));
      document.cookie = `spaconnect-session=mock-token; path=/; max-age=86400`;
      document.cookie = `spaconnect-role=${newUser.role}; path=/; max-age=86400`;
    }

    if (role === 'spa' && businessName) {
      const newSpa: Spa = {
        id: `spa-${Math.random().toString(36).substring(7)}`,
        owner_id: newUser.id,
        name: businessName,
        description: businessDesc || '',
        city: city || 'Samborondón',
        address: address || '',
        latitude: -2.1408 + (Math.random() - 0.5) * 0.05,
        longitude: -79.8642 + (Math.random() - 0.5) * 0.05,
        rating: 5.0,
        cover_image: finalAvatar || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=800',
        phone,
        categories: businessCategories || [],
        created_at: new Date().toISOString(),
      };

      set((state) => {
        const updatedSpas = [...state.spas, newSpa];
        if (isClient) {
          localStorage.setItem('spaconnect_spas', JSON.stringify(updatedSpas));
        }
        return {
          user: newUser,
          registeredUsers: updatedUsers,
          isAuthenticating: false,
          favorites: [],
          notifications: [],
          spas: updatedSpas,
        };
      });
    } else {
      set({ 
        user: newUser, 
        registeredUsers: updatedUsers,
        isAuthenticating: false,
        favorites: [],
        notifications: []
      });
    }
    return { success: true };
  },

  logout: () => {
    if (isClient) {
      localStorage.removeItem('spaconnect_active_user');
      document.cookie = "spaconnect-session=; path=/; max-age=0";
      document.cookie = "spaconnect-role=; path=/; max-age=0";
    }
    set({ 
      user: null,
      activeDiscount: 0.0,
      paymentMethod: null,
      cardDetails: null,
      favorites: [],
      notifications: [],
    });
  },

  loginWithGoogle: async () => {
    set({ isAuthenticating: true });
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });
      set({ isAuthenticating: false });
      if (error) return { success: false, error: error.message };
      return { success: true };
    } else {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const mockGoogleUser: User = {
        id: 'google-' + Math.random().toString(36).substring(7),
        name: 'Gael Guerrero',
        email: 'gael.guerrero@gmail.com',
        phone: '0990001122',
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150',
        role: 'client',
        is_premium: false,
        firstBookingDiscountAvailable: true,
        favorites: [],
        notifications: [],
      };
      
      const registeredUsers = getSavedRegisteredUsers();
      const existsIndex = registeredUsers.findIndex(u => u.email.toLowerCase() === mockGoogleUser.email.toLowerCase());
      let activeUser = mockGoogleUser;
      if (existsIndex === -1) {
        registeredUsers.push(mockGoogleUser);
        localStorage.setItem('spaconnect_registered_users', JSON.stringify(registeredUsers));
      } else {
        activeUser = registeredUsers[existsIndex];
      }
      
      localStorage.setItem('spaconnect_active_user', JSON.stringify(activeUser));
      document.cookie = `spaconnect-session=mock-google-token; path=/; max-age=86400`;
      document.cookie = `spaconnect-role=client; path=/; max-age=86400`;
      
      set({
        user: activeUser,
        isAuthenticating: false,
        favorites: activeUser.favorites || [],
        notifications: activeUser.notifications || []
      });
      return { success: true };
    }
  },

  loginWithApple: async () => {
    set({ isAuthenticating: true });
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });
      set({ isAuthenticating: false });
      if (error) return { success: false, error: error.message };
      return { success: true };
    } else {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const mockAppleUser: User = {
        id: 'apple-' + Math.random().toString(36).substring(7),
        name: 'Alex Apple',
        email: 'alex.apple@icloud.com',
        phone: '0993334455',
        avatar_url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=150',
        role: 'client',
        is_premium: false,
        firstBookingDiscountAvailable: true,
        favorites: [],
        notifications: [],
      };
      
      const registeredUsers = getSavedRegisteredUsers();
      const existsIndex = registeredUsers.findIndex(u => u.email.toLowerCase() === mockAppleUser.email.toLowerCase());
      let activeUser = mockAppleUser;
      if (existsIndex === -1) {
        registeredUsers.push(mockAppleUser);
        localStorage.setItem('spaconnect_registered_users', JSON.stringify(registeredUsers));
      } else {
        activeUser = registeredUsers[existsIndex];
      }
      
      localStorage.setItem('spaconnect_active_user', JSON.stringify(activeUser));
      document.cookie = `spaconnect-session=mock-apple-token; path=/; max-age=86400`;
      document.cookie = `spaconnect-role=client; path=/; max-age=86400`;
      
      set({
        user: activeUser,
        isAuthenticating: false,
        favorites: activeUser.favorites || [],
        notifications: activeUser.notifications || []
      });
      return { success: true };
    }
  },

  updateProfile: (updates) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updates };

    const registeredUsers = getSavedRegisteredUsers();
    const updatedUsers = registeredUsers.map((u) =>
      u.id === currentUser.id ? updatedUser : u
    );

    if (isClient) {
      localStorage.setItem('spaconnect_active_user', JSON.stringify(updatedUser));
      localStorage.setItem('spaconnect_registered_users', JSON.stringify(updatedUsers));
    }

    set({ 
      user: updatedUser,
      registeredUsers: updatedUsers,
      favorites: updatedUser.favorites || [],
      notifications: updatedUser.notifications || []
    });
  },

  updateSpaProfile: (spaId, updates) => {
    set((state) => {
      const updatedSpas = state.spas.map((spa) =>
        spa.id === spaId ? { ...spa, ...updates } : spa
      );
      if (isClient) {
        localStorage.setItem('spaconnect_spas', JSON.stringify(updatedSpas));
      }
      return { spas: updatedSpas };
    });
  },

  changeUserPassword: async (oldPassword, newPassword) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const currentUser = get().user;
    if (!currentUser) return false;

    if (currentUser.password !== oldPassword) return false;

    const updatedUser = { ...currentUser, password: newPassword };
    const registeredUsers = getSavedRegisteredUsers();
    const updatedUsers = registeredUsers.map((u) =>
      u.id === currentUser.id ? updatedUser : u
    );

    if (isClient) {
      localStorage.setItem('spaconnect_active_user', JSON.stringify(updatedUser));
      localStorage.setItem('spaconnect_registered_users', JSON.stringify(updatedUsers));
    }

    set({ 
      user: updatedUser,
      registeredUsers: updatedUsers
    });
    return true;
  },

  saveCardToProfile: (card) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const saved = currentUser.saved_cards || [];
    if (saved.some(c => c.number === card.number)) return;
    
    const updatedUser = {
      ...currentUser,
      saved_cards: [...saved, card]
    };

    const registeredUsers = getSavedRegisteredUsers();
    const updatedUsers = registeredUsers.map((u) =>
      u.id === currentUser.id ? updatedUser : u
    );

    if (isClient) {
      localStorage.setItem('spaconnect_active_user', JSON.stringify(updatedUser));
      localStorage.setItem('spaconnect_registered_users', JSON.stringify(updatedUsers));
    }

    set({ 
      user: updatedUser,
      registeredUsers: updatedUsers
    });
  },

  subscribeToPremium: (card) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const renewalDate = new Date();
    renewalDate.setDate(renewalDate.getDate() + 30);
    const renewalDateString = renewalDate.toISOString().split('T')[0];

    const updates: Partial<User> = {
      is_premium: true,
      premium_until: renewalDateString,
    };

    if (card) {
      const saved = currentUser.saved_cards || [];
      if (!saved.some(c => c.number === card.number)) {
        updates.saved_cards = [...saved, card];
      }
    }

    get().updateProfile(updates);
  },

  unsubscribeFromPremium: () => {
    get().updateProfile({
      is_premium: false,
      premium_until: undefined,
    });
  },

  // Search & Filters
  selectedCity: 'Samborondón',
  searchQuery: '',
  selectedCategory: null,
  priceFilter: null,
  ratingFilter: null,

  setSelectedCity: (city) => set({ selectedCity: city }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setPriceFilter: (price) => set({ priceFilter: price }),
  setRatingFilter: (rating) => set({ ratingFilter: rating }),

  // Spa Comparison
  comparedSpas: [],
  toggleCompareSpa: (spaId) => {
    set((state) => {
      const exists = state.comparedSpas.includes(spaId);
      if (exists) {
        return { comparedSpas: state.comparedSpas.filter((id) => id !== spaId) };
      } else {
        // Limit to 3 spas for clean visual comparison
        if (state.comparedSpas.length >= 3) {
          alert('Puedes comparar un máximo de 3 spas a la vez.');
          return {};
        }
        return { comparedSpas: [...state.comparedSpas, spaId] };
      }
    });
  },
  clearComparison: () => set({ comparedSpas: [] }),

  // Favorites
  favorites: initialUser ? (initialUser.favorites || []) : [],
  toggleFavorite: (spaId) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const userFavs = currentUser.favorites || [];
    const exists = userFavs.includes(spaId);
    const updatedFavs = exists
      ? userFavs.filter((id) => id !== spaId)
      : [...userFavs, spaId];
    
    get().updateProfile({ favorites: updatedFavs });
  },

  // Booking Flow
  bookingState: {
    spaId: null,
    serviceId: null,
    employeeId: null,
    date: null,
    time: null,
  },
  setBookingSpa: (spaId) =>
    set((state) => ({
      bookingState: { ...state.bookingState, spaId, serviceId: null, employeeId: null, date: null, time: null },
    })),
  setBookingService: (serviceId) =>
    set((state) => ({
      bookingState: { ...state.bookingState, serviceId, employeeId: null, date: null, time: null },
    })),
  setBookingEmployee: (employeeId) =>
    set((state) => ({
      bookingState: { ...state.bookingState, employeeId, date: null, time: null },
    })),
  setBookingDate: (date) =>
    set((state) => ({
      bookingState: { ...state.bookingState, date, time: null },
    })),
  setBookingTime: (time) =>
    set((state) => ({
      bookingState: { ...state.bookingState, time },
    })),

  // Checkout & Promotion states
  activeDiscount: 0.0,
  paymentMethod: null,
  cardDetails: null,
  setPaymentMethod: (method) => set({ paymentMethod: method }),
  setCardDetails: (details) => set({ cardDetails: details }),
  applyPromoCode: (active) => set({ activeDiscount: active ? 0.2 : 0.0 }),

  confirmBooking: async () => {
    const { spaId, serviceId, employeeId, date, time } = get().bookingState;
    const { user, paymentMethod } = get();

    if (!user || !spaId || !serviceId || !employeeId || !date || !time) {
      return false;
    }

    const service = get().services.find(s => s.id === serviceId);
    const originalPrice = service ? service.price : 0;
    
    // Automatic 20% discount on first booking, or 10% for premium users (prioritizing the first booking)
    const isFirstBooking = !!user.firstBookingDiscountAvailable;
    const isPremiumUser = !!user.is_premium;
    const activeDiscountValue = isFirstBooking ? 0.2 : (isPremiumUser ? 0.1 : 0.0);
    const pricePaid = originalPrice * (1 - activeDiscountValue);

    try {
      const response = await fetch('/api/citas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          spa_id: spaId,
          service_id: serviceId,
          employee_id: employeeId,
          date,
          time,
          price_paid: pricePaid,
          payment_method: paymentMethod || 'local',
        }),
      });

      const resData = await response.json();

      if (resData.success && resData.data) {
        const createdCita: Appointment = resData.data;
        const spaName = get().spas.find(s => s.id === spaId)?.name || 'Spa';

        set((state) => {
          const updatedApts = [createdCita, ...state.appointments];
          if (isClient) {
            localStorage.setItem('spaconnect_appointments', JSON.stringify(updatedApts));
          }
          return {
            appointments: updatedApts,
            bookingState: { spaId: null, serviceId: null, employeeId: null, date: null, time: null },
            // Reset checkout states after successful booking
            paymentMethod: null,
            cardDetails: null,
          };
        });

        // Mark discount as used
        if (isFirstBooking) {
          get().updateProfile({ firstBookingDiscountAvailable: false });
        }

        // Trigger notification
        get().addNotification(
          'Reserva Registrada',
          `Tu cita en ${spaName} para el ${date} a las ${time} ha sido registrada. Pendiente de aprobación.`
        );

        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to confirm booking via API:', err);
      return false;
    }
  },

  // Notifications
  notifications: initialUser ? (initialUser.notifications || []) : [],
  addNotification: (title, message) => {
    const currentUser = get().user;
    if (!currentUser) return;

    const newNotif: Notification = {
      id: `not-${Math.random().toString(36).substring(7)}`,
      title,
      message,
      date: new Date().toISOString().split('T')[0],
      read: false,
    };
    
    const updatedNotifs = [newNotif, ...(currentUser.notifications || [])];
    get().updateProfile({ notifications: updatedNotifs });
  },
  markAllNotificationsAsRead: () => {
    const currentUser = get().user;
    if (!currentUser) return;

    const updatedNotifs = (currentUser.notifications || []).map((n) => ({ ...n, read: true }));
    get().updateProfile({ notifications: updatedNotifs });
  },

  // Global UI
  darkMode: false,
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

  // Database lists
  spas: isClient ? getSavedSpas() : [],
  categories: mockCategories,
  services: isClient ? getSavedServices() : [],
  employees: isClient ? getSavedEmployees() : [],
  availability: [],
  appointments: isClient ? getSavedAppointments() : [],
  reviews: isClient ? (() => {
    const saved = localStorage.getItem('spaconnect_reviews');
    return saved ? JSON.parse(saved) : [];
  })() : [],
  trends: mockTrends,

  // Partner features
  addSpaService: (spaId, service) => {
    const categoryId = get().categories.find(c => c.name.toLowerCase() === service.category?.toLowerCase())?.id || get().categories[0]?.id || '';
    const newService: Service = {
      ...service,
      id: `srv-${Math.random().toString(36).substring(7)}`,
      spa_id: spaId,
      category_id: categoryId,
    };
    set((state) => {
      const updatedServices = [...state.services, newService];
      if (isClient) {
        localStorage.setItem('spaconnect_services', JSON.stringify(updatedServices));
      }
      return { services: updatedServices };
    });
  },

  updateSpaService: (serviceId, updatedFields) => {
    set((state) => {
      let categoryId = undefined;
      if (updatedFields.category) {
        categoryId = state.categories.find(c => c.name.toLowerCase() === updatedFields.category?.toLowerCase())?.id;
      }
      const updatedServices = state.services.map((srv) =>
        srv.id === serviceId
          ? { 
              ...srv, 
              ...updatedFields, 
              ...(categoryId ? { category_id: categoryId } : {}) 
            } 
          : srv
      );
      if (isClient) {
        localStorage.setItem('spaconnect_services', JSON.stringify(updatedServices));
      }
      return { services: updatedServices };
    });
  },

  deleteSpaService: (serviceId) => {
    set((state) => {
      const updatedServices = state.services.filter((srv) => srv.id !== serviceId);
      if (isClient) {
        localStorage.setItem('spaconnect_services', JSON.stringify(updatedServices));
      }
      return { services: updatedServices };
    });
  },

  updateAppointmentStatus: (appointmentId, status) => {
    set((state) => {
      const appts = state.appointments.map((apt) => {
        if (apt.id === appointmentId) {
          const updated = { ...apt, status };
          // If status is updated, notify client
          const spaName = state.spas.find(s => s.id === apt.spa_id)?.name || 'Spa';
          const statusText = status === 'approved' ? 'aprobada' : status === 'rejected' ? 'rechazada' : 'cancelada';
          
          // Add notification
          const newNotif: Notification = {
            id: `not-${Math.random().toString(36).substring(7)}`,
            title: `Reserva ${status === 'approved' ? 'Aprobada' : 'Actualizada'}`,
            message: `Tu cita en ${spaName} para el ${apt.date} ha sido ${statusText}.`,
            date: new Date().toISOString().split('T')[0],
            read: false,
          };
          
          return { ...apt, status };
        }
        return apt;
      });

      if (isClient) {
        localStorage.setItem('spaconnect_appointments', JSON.stringify(appts));
      }

      return { appointments: appts };
    });
  },

  addEmployee: (spaId, name, specialty) => {
    const newEmp: Employee = {
      id: `emp-${Math.random().toString(36).substring(7)}`,
      spa_id: spaId,
      name,
      specialty,
    };
    set((state) => {
      const updatedEmployees = [...state.employees, newEmp];
      if (isClient) {
        localStorage.setItem('spaconnect_employees', JSON.stringify(updatedEmployees));
      }
      return { employees: updatedEmployees };
    });
  },

  addReview: (spaId, rating, comment) => {
    const { user } = get();
    if (!user) return;

    const newReview: Review = {
      id: `rev-${Math.random().toString(36).substring(7)}`,
      user_id: user.id,
      user_name: user.name,
      user_avatar: user.avatar_url,
      spa_id: spaId,
      rating,
      comment,
      date: new Date().toISOString().split('T')[0],
    };

    set((state) => {
      const updatedReviews = [newReview, ...state.reviews];
      // Update Spa rating average
      const spaReviews = updatedReviews.filter((r) => r.spa_id === spaId);
      const avgRating = parseFloat(
        (spaReviews.reduce((sum, r) => sum + r.rating, 0) / spaReviews.length).toFixed(1)
      );

      const updatedSpas = state.spas.map((s) =>
        s.id === spaId ? { ...s, rating: avgRating } : s
      );

      return { reviews: updatedReviews, spas: updatedSpas };
    });
  },
}));
