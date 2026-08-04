import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Check for Supabase session cookies or a mock cookie for user role verification
  const sessionToken = request.cookies.get('sb-access-token') || request.cookies.get('spaconnect-session');
  const userRole = request.cookies.get('spaconnect-role')?.value; // 'client' | 'spa' | 'admin'

  // Protect Spa Dashboard (/dashboard)
  if (path.startsWith('/dashboard')) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL('/login?redirect=dashboard', request.url));
    }
    if (userRole && userRole !== 'spa' && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // Protect Admin Dashboard (/admin)
  if (path.startsWith('/admin')) {
    if (!sessionToken || userRole !== 'admin') {
      return NextResponse.redirect(new URL('/login?redirect=admin', request.url));
    }
  }

  // Protect Profile (/perfil)
  if (path.startsWith('/perfil')) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL('/login?redirect=perfil', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/perfil/:path*',
  ],
};
