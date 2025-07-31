import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
 
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === '/admin') {
    return NextResponse.rewrite(new URL('/admin/dashboard', request.url))
  }

  // Redirect /dashboard to /admin/dashboard for backwards compatibility
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }
}
 
export const config = {
  matcher: ['/admin', '/dashboard/:path*'],
}
