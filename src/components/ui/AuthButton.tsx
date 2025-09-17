/**
 * @file Authentication button component for Google sign-in/out
 * @description Provides Google authentication with sign-in and sign-out functionality.
 * Shows user profile when authenticated, login button when not.
 * @requires React - For component functionality
 * @requires next-auth/react - For authentication hooks
 * @requires PrimaryButton, SecondaryButton - For UI buttons
 */

"use client";

import React from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { PrimaryButton, SecondaryButton } from "./Button";
import { Spinner } from "./Spinner";

interface AuthButtonProps {
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  showProfile?: boolean;
}

/**
 * Authentication button component
 * Handles Google sign-in/out with user profile display
 */
export function AuthButton({ variant = "primary", size = "md", showProfile = false }: AuthButtonProps) {
  const { data: session, status } = useSession();

  // Loading state
  if (status === "loading") {
    return (
      <div className="flex items-center gap-2">
        <Spinner size="sm" />
        <span className="text-text-secondary">Loading...</span>
      </div>
    );
  }

  // Authenticated state
  if (session?.user) {
    if (showProfile) {
      return (
        <div className="flex items-center gap-3">
          {/* User Profile */}
          <div className="flex items-center gap-2">
            {session.user.image && (
              <img
                src={session.user.image}
                alt={session.user.name || "User"}
                className="w-8 h-8 rounded-full border border-border"
              />
            )}
            <div className="text-sm">
              <p className="font-medium text-text-primary">
                {session.user.name || "User"}
              </p>
              <p className="text-text-secondary text-xs">
                {session.user.email}
              </p>
            </div>
          </div>
          
          {/* Sign Out Button */}
          <SecondaryButton
            size="sm"
            onClick={() => signOut()}
          >
            Sign Out
          </SecondaryButton>
        </div>
      );
    } else {
      return (
        <SecondaryButton
          size={size}
          onClick={() => signOut()}
        >
          Sign Out
        </SecondaryButton>
      );
    }
  }

  // Unauthenticated state
  const ButtonComponent = variant === "primary" ? PrimaryButton : SecondaryButton;
  
  return (
    <ButtonComponent
      size={size}
      onClick={() => signIn("google")}
    >
      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="currentColor"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="currentColor"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="currentColor"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      Sign in with Google
    </ButtonComponent>
  );
}
