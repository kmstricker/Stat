/**
 * @file NextAuth.js API route handler for App Router
 * @description Handles all authentication routes (/api/auth/*) including sign-in, sign-out, 
 * callbacks, and session management for Google OAuth integration.
 * @requires NextAuth - For authentication handling
 * @requires authOptions - For authentication configuration
 */

import NextAuth from "next-auth";
import { authOptions } from "~/server/auth";

/**
 * NextAuth handler for all authentication routes
 * Handles GET and POST requests for authentication endpoints
 */
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };