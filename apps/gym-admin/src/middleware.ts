import { auth } from '@/auth';
import { NextResponse } from 'next/server';

/**
 * Protect everything except /login and the auth API. An unauthenticated
 * request to any other path bounces to /login with callbackUrl preserved.
 */
export default auth((req) => {
  const path = req.nextUrl.pathname;
  const isPublic = path === '/login' || path.startsWith('/api/auth');
  if (isPublic) return NextResponse.next();
  if (!req.auth) {
    const url = new URL('/login', req.url);
    url.searchParams.set('callbackUrl', path);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
});

export const config = {
  // Match all routes except Next internals and static files.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
