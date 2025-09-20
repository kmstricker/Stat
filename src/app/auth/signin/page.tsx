/**
 * @file Custom sign-in page for Google authentication
 * @description Provides a branded sign-in experience with Google OAuth integration.
 * @requires React - For component functionality
 * @requires next-auth/react - For authentication
 * @requires Logo - For branding
 * @requires AuthButton - For sign-in functionality
 */

"use client";

import React from "react";
import Link from "next/link";
import { Logo } from "~/components/ui/Logo";
import { AuthButton } from "~/components/ui/AuthButton";

/**
 * Custom sign-in page component
 * Provides branded Google authentication experience
 */
export default function SignInPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-20 left-20 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-40 h-40 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10"></div>

      <div className="bg-surface rounded-xl border border-primary/20 p-8 max-w-md w-full mx-4 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Logo size="lg" />
            <h1 className="text-2xl font-bold text-text-primary">
              <span className="text-primary">Stat</span>
            </h1>
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            Sign in to continue
          </h2>
          <p className="text-text-secondary">
            Access your veterinary data analysis platform
          </p>
        </div>

        {/* Sign-in Button */}
        <div className="mb-6">
          <AuthButton variant="primary" size="lg" />
        </div>

        {/* Features */}
        <div className="space-y-3 text-sm text-text-secondary">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Upload and analyze medical records</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Export data to Google Sheets</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Generate research papers</span>
          </div>
        </div>

        {/* Back to home */}
        <div className="mt-8 text-center">
          <Link 
            href="/" 
            className="text-text-secondary hover:text-primary transition-colors text-sm"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

