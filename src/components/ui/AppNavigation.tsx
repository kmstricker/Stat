/**
 * @file Application navigation component with persistent state.
 * @description Provides consistent navigation across all pages with persistent state
 * that remains available until a new project is created.
 * @requires React - For component functionality
 * @requires Link - For Next.js navigation
 * @requires useNavigation - For navigation state management
 */

import React from "react";
import Link from "next/link";
import { useNavigation } from "~/components/providers/NavigationProvider";
import { AuthButton } from "./AuthButton";

interface AppNavigationProps {
  currentPage?: "home" | "uploads" | "cases" | "stats" | "paper";
}

/**
 * Application navigation component
 * Shows available navigation links based on persistent state
 */
export function AppNavigation({ currentPage }: AppNavigationProps) {
  const { navigationState } = useNavigation();

  return (
    <div className="flex items-center gap-6">
      <nav className="flex items-center gap-6">
      <Link 
        href="/" 
        className={`font-medium transition-colors ${
          currentPage === "home" 
            ? "text-primary border-b-2 border-primary pb-1" 
            : "text-text-secondary hover:text-primary"
        }`}
      >
        Home
      </Link>
      
      <Link 
        href="/uploads" 
        className={`font-medium transition-colors ${
          currentPage === "uploads" 
            ? "text-primary border-b-2 border-primary pb-1" 
            : "text-text-secondary hover:text-primary"
        }`}
      >
        Uploads
      </Link>
      
      {navigationState.hasCases && (
        <Link 
          href="/cases" 
          className={`font-medium transition-colors ${
            currentPage === "cases" 
              ? "text-primary border-b-2 border-primary pb-1" 
              : "text-text-secondary hover:text-primary"
          }`}
        >
          Cases
        </Link>
      )}
      
      {navigationState.hasStats && (
        <Link 
          href="/stats" 
          className={`font-medium transition-colors ${
            currentPage === "stats" 
              ? "text-primary border-b-2 border-primary pb-1" 
              : "text-text-secondary hover:text-primary"
          }`}
        >
          Stats
        </Link>
      )}
      
      {navigationState.hasPaper && navigationState.currentPaperId && (
        <Link 
          href={`/paper/${navigationState.currentPaperId}`} 
          className={`font-medium transition-colors ${
            currentPage === "paper" 
              ? "text-primary border-b-2 border-primary pb-1" 
              : "text-text-secondary hover:text-primary"
          }`}
        >
          Paper
        </Link>
      )}
      </nav>
      
      {/* Auth Button */}
      <AuthButton variant="secondary" size="sm" showProfile={true} />
    </div>
  );
}
