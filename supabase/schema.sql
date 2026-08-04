-- SpaConnect Supabase Schema
-- Create tables, set up Row Level Security (RLS) policies, and insert mock data.

-- 1. USERS TABLE (Linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'spa', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read-only access to user profiles"
    ON public.users FOR SELECT USING (true);

CREATE POLICY "Allow users to update their own profiles"
    ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Allow users to insert their own profile"
    ON public.users FOR INSERT WITH CHECK (auth.uid() = id);


-- 2. SPAS / BUSINESSES TABLE
CREATE TABLE IF NOT EXISTS public.spas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Samborondón',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    rating DOUBLE PRECISION DEFAULT 0.0,
    cover_image TEXT,
    phone TEXT, -- added for business
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for spas
ALTER TABLE public.spas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to spas"
    ON public.spas FOR SELECT USING (true);

CREATE POLICY "Allow owners to insert their own spa"
    ON public.spas FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Allow owners to update their own spa"
    ON public.spas FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Allow owners to delete their own spa"
    ON public.spas FOR DELETE USING (auth.uid() = owner_id);

-- 2.b BUSINESSES TABLE (alias view or matching table for businesses)
CREATE TABLE IF NOT EXISTS public.businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL,
    description TEXT,
    city TEXT NOT NULL DEFAULT 'Samborondón',
    address TEXT NOT NULL,
    phone TEXT,
    profile_image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to businesses"
    ON public.businesses FOR SELECT USING (true);

CREATE POLICY "Allow owners to manage their own business"
    ON public.businesses FOR ALL USING (auth.uid() = owner_id);

-- 2.c BUSINESS CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.business_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.business_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to business_categories"
    ON public.business_categories FOR SELECT USING (true);

CREATE POLICY "Allow owners to manage their own business_categories"
    ON public.business_categories FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.businesses 
            WHERE businesses.id = business_categories.business_id AND businesses.owner_id = auth.uid()
        )
    );


-- 3. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to categories"
    ON public.categories FOR SELECT USING (true);

CREATE POLICY "Allow admins to modify categories"
    ON public.categories FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE users.id = auth.uid() AND users.role = 'admin'
        )
    );


-- 4. SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spa_id UUID REFERENCES public.spas(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT, -- added text-based category
    price DECIMAL(10, 2) NOT NULL,
    duration INTEGER NOT NULL, -- duration in minutes
    image_url TEXT, -- added reference image url
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for services
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to services"
    ON public.services FOR SELECT USING (true);

CREATE POLICY "Allow owners to manage their services"
    ON public.services FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.spas 
            WHERE spas.id = services.spa_id AND spas.owner_id = auth.uid()
        ) OR EXISTS (
            SELECT 1 FROM public.businesses
            WHERE businesses.id = services.business_id AND businesses.owner_id = auth.uid()
        )
    );


-- 5. EMPLOYEES TABLE
CREATE TABLE IF NOT EXISTS public.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spa_id UUID NOT NULL REFERENCES public.spas(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    specialty TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for employees
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to employees"
    ON public.employees FOR SELECT USING (true);

CREATE POLICY "Allow owners to manage their employees"
    ON public.employees FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.spas 
            WHERE spas.id = employees.spa_id AND spas.owner_id = auth.uid()
        )
    );


-- 6. AVAILABILITY TABLE
CREATE TABLE IF NOT EXISTS public.availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0 = Sunday, 1 = Monday, etc.
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for availability
ALTER TABLE public.availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to availability"
    ON public.availability FOR SELECT USING (true);

CREATE POLICY "Allow owners to manage availability"
    ON public.availability FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.employees
            JOIN public.spas ON spas.id = employees.spa_id
            WHERE employees.id = availability.employee_id AND spas.owner_id = auth.uid()
        )
    );


-- 7. APPOINTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    spa_id UUID NOT NULL REFERENCES public.spas(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for appointments
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to manage their own appointments"
    ON public.appointments FOR ALL USING (
        auth.uid() = user_id OR 
        EXISTS (
            SELECT 1 FROM public.spas 
            WHERE spas.id = appointments.spa_id AND spas.owner_id = auth.uid()
        )
    );


-- 8. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    spa_id UUID NOT NULL REFERENCES public.spas(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for reviews
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to reviews"
    ON public.reviews FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to write reviews"
    ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to delete or update their own reviews"
    ON public.reviews FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own reviews"
    ON public.reviews FOR DELETE USING (auth.uid() = user_id);


-- 9. FAVORITES TABLE
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    spa_id UUID NOT NULL REFERENCES public.spas(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, spa_id)
);

-- Enable RLS for favorites
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to manage their own favorites"
    ON public.favorites FOR ALL USING (auth.uid() = user_id);


-- 10. MOCK DATA SEEDING (FOR REFERENCE / LOCAL RUNS)
-- Insert Categories
INSERT INTO public.categories (name) VALUES 
('Uñas'), 
('Cabello'), 
('Masajes'), 
('Maquillaje'), 
('Cejas'), 
('Pestañas'), 
('Faciales')
ON CONFLICT DO NOTHING;


-- 11. CITAS AURA TABLE
CREATE TABLE IF NOT EXISTS public.citas_aura (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    spa_id UUID NOT NULL REFERENCES public.spas(id) ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES public.employees(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    price_paid DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL DEFAULT 'local',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for citas_aura
ALTER TABLE public.citas_aura ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to manage their own citas_aura"
    ON public.citas_aura FOR ALL USING (
        auth.uid() = user_id OR 
        EXISTS (
            SELECT 1 FROM public.spas 
            WHERE spas.id = citas_aura.spa_id AND spas.owner_id = auth.uid()
        )
    );
