/**
 * @file Next.js middleware for security and rate limiting
 * @description Applies security headers, rate limiting, and request validation
 * @requires next/server for middleware functionality
 */

import { NextRequest, NextResponse } from 'next/server';
import { rateLimitMiddleware, securityHeadersMiddleware } from './src/server/middleware/security.middleware';

/**
 * Main middleware function
 * Applies security measures to all requests
 */
export function middleware(request: NextRequest) {
  // Apply rate limiting
  const rateLimitResponse = rateLimitMiddleware(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }
  
  // Continue with the request
  const response = NextResponse.next();
  
  // Apply security headers
  return securityHeadersMiddleware(response);
}

/**
 * Configure which paths the middleware should run on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

