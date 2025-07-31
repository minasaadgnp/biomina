import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
 
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/admin') {
    return NextResponse.rewrite(new URL('/admin/dashboard', request.url))
  }

  // Redirect /dashboard to /admin/dashboard for backwards compatibility
  if (pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url))
  }

  if (pathname === '/student') {
    return NextResponse.rewrite(new URL('/student/dashboard', request.url))
  }
}
 
export const config = {
  matcher: ['/admin', '/dashboard/:path*', '/student'],
}
