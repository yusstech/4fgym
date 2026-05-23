import { auth } from '@/auth';
import { NextResponse } from 'next/server';

/**
 * Protect /account/* — unauthenticated requests get bounced to /login
 * with a callbackUrl back to the original path.
 */
export default auth((req) => {
  if (!req.auth) {
    const url = new URL('/login', req.url);
    url.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
});

export const config = {
  matcher: ['/account/:path*'],
};
