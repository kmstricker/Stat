/**
 * @file Security middleware for the Stat application
 * @description Provides rate limiting, input sanitization, and security headers
 * @requires Node.js built-in modules for security utilities
 */

import { NextRequest, NextResponse } from 'next/server';

/**
 * Rate limiting store - in production, use Redis or a proper rate limiting service
 */
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Rate limiting configuration
 */
const RATE_LIMITS = {
  // API endpoints
  api: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100, // 100 requests per window
  },
  // AI-intensive endpoints (upload, analysis, paper generation)
  aiIntensive: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 20, // 20 AI operations per hour
  },
  // Authentication endpoints
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 login attempts per window
  },
};

/**
 * Get client IP address from request
 */
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  
  if (realIP) {
    return realIP;
  }
  
  return 'unknown';
}

/**
 * Clean up expired rate limit entries
 */
function cleanupRateLimit(): void {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Check rate limit for a given key and limit configuration
 */
function checkRateLimit(
  key: string, 
  config: { windowMs: number; maxRequests: number }
): { allowed: boolean; remaining: number; resetTime: number } {
  cleanupRateLimit();
  
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  
  if (!entry || now > entry.resetTime) {
    // Create new entry
    const newEntry: RateLimitEntry = {
      count: 1,
      resetTime: now + config.windowMs,
    };
    rateLimitStore.set(key, newEntry);
    
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: newEntry.resetTime,
    };
  }
  
  // Update existing entry
  entry.count += 1;
  
  return {
    allowed: entry.count <= config.maxRequests,
    remaining: Math.max(0, config.maxRequests - entry.count),
    resetTime: entry.resetTime,
  };
}

/**
 * Rate limiting middleware
 */
export function rateLimitMiddleware(request: NextRequest): NextResponse | null {
  const pathname = request.nextUrl.pathname;
  const clientIP = getClientIP(request);
  
  let config = RATE_LIMITS.api;
  let keyPrefix = 'api';
  
  // Determine rate limit based on endpoint
  if (pathname.includes('/api/trpc/case.uploadAndParse') || 
      pathname.includes('/api/trpc/case.findCorrelations') ||
      pathname.includes('/api/trpc/paper.generate')) {
    config = RATE_LIMITS.aiIntensive;
    keyPrefix = 'ai';
  } else if (pathname.includes('/api/auth/')) {
    config = RATE_LIMITS.auth;
    keyPrefix = 'auth';
  }
  
  const key = `${keyPrefix}:${clientIP}`;
  const result = checkRateLimit(key, config);
  
  if (!result.allowed) {
    return new NextResponse(
      JSON.stringify({
        error: 'Rate limit exceeded',
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': Math.ceil((result.resetTime - Date.now()) / 1000).toString(),
          'X-RateLimit-Limit': config.maxRequests.toString(),
          'X-RateLimit-Remaining': result.remaining.toString(),
          'X-RateLimit-Reset': result.resetTime.toString(),
        },
      }
    );
  }
  
  return null; // Allow request to proceed
}

/**
 * Security headers middleware
 */
export function securityHeadersMiddleware(response: NextResponse): NextResponse {
  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // Content Security Policy
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com https://apis.google.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https://api.gemini.com https://generativelanguage.googleapis.com https://accounts.google.com https://oauth2.googleapis.com https://www.googleapis.com",
    "frame-src 'self' https://accounts.google.com",
  ].join('; ');
  
  response.headers.set('Content-Security-Policy', csp);
  
  return response;
}

/**
 * Input sanitization utilities
 */
export const sanitize = {
  /**
   * Sanitize string input to prevent XSS
   */
  string(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  },
  
  /**
   * Sanitize filename to prevent path traversal
   */
  filename(input: string): string {
    return input
      .replace(/[^a-zA-Z0-9._-]/g, '_') // Only allow safe characters
      .replace(/\.{2,}/g, '.') // Prevent directory traversal
      .substring(0, 255); // Limit length
  },
  
  /**
   * Validate and sanitize medical record content
   */
  medicalContent(input: string): string {
    // Allow medical terminology but prevent script injection
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+\s*=/gi, '') // Remove event handlers
      .trim();
  },
};

/**
 * Validate file upload security
 */
export function validateFileUpload(filename: string, content: string): {
  valid: boolean;
  error?: string;
} {
  // Check file extension
  const allowedExtensions = ['.md', '.txt'];
  const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  
  if (!allowedExtensions.includes(extension)) {
    return {
      valid: false,
      error: 'Only .md and .txt files are allowed',
    };
  }
  
  // Check file size (content length)
  if (content.length > 1024 * 1024) { // 1MB limit
    return {
      valid: false,
      error: 'File size exceeds 1MB limit',
    };
  }
  
  // Check for suspicious content
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /vbscript:/i,
    /data:text\/html/i,
    /\x00/, // Null bytes
  ];
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(content)) {
      return {
        valid: false,
        error: 'File contains suspicious content',
      };
    }
  }
  
  return { valid: true };
}

