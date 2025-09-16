/**
 * @file NextAuth session provider for client-side authentication
 * @description Wraps the application with NextAuth session context to provide
 * authentication state and methods throughout the component tree.
 * @requires NextAuth - For session management
 * @requires React - For component functionality
 */

"use client";

import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";
import { type ReactNode } from "react";

/**
 * Props interface for SessionProvider component
 */
interface SessionProviderProps {
  children: ReactNode;
}

/**
 * SessionProvider component
 * Provides NextAuth session context to child components
 *
 * @param children - Child components to wrap with session context
 * @returns JSX.Element
 */
export function SessionProvider({ children }: SessionProviderProps) {
  return (
    <NextAuthSessionProvider>
      {children}
    </NextAuthSessionProvider>
  );
}
