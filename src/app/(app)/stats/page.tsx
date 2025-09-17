/**
 * @file Stats page for correlation analysis results
 * @description Displays statistical correlations found in the data with paper generation capabilities.
 * Features progressive navigation and correlation management.
 * @requires React - For component functionality and hooks
 * @requires CorrelationList - For displaying correlations
 * @requires Logo - For branding
 */

"use client";

import React from "react";
import Link from "next/link";
import { Logo } from "~/components/ui/Logo";
import { CorrelationList } from "~/components/features/CorrelationList";

/**
 * Stats page component
 * Displays statistical correlations and analysis results
 * 
 * @returns JSX.Element
 */
export default function StatsPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b-4 border-primary/20 relative overflow-hidden">
        {/* Background accent */}
        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-primary/5 to-transparent"></div>
        
        <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-4 sm:py-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
            <div className="flex items-center gap-4">
              <Logo size="lg" />
              <div>
                <h1 className="text-3xl font-bold text-text-primary">
                  <span className="text-primary">Stat</span> Statistics
                </h1>
                <p className="text-text-secondary">
                  Statistical correlations and analysis results
                </p>
              </div>
            </div>
            
            {/* Progressive Navigation */}
            <nav className="flex items-center gap-6">
              <Link 
                href="/" 
                className="text-text-secondary hover:text-primary transition-colors font-medium"
              >
                Home
              </Link>
              <Link 
                href="/uploads" 
                className="text-text-secondary hover:text-primary transition-colors font-medium"
              >
                Uploads
              </Link>
              <Link 
                href="/cases" 
                className="text-text-secondary hover:text-primary transition-colors font-medium"
              >
                Cases
              </Link>
              <span className="text-primary font-medium border-b-2 border-primary pb-1">
                Stats
              </span>
              {/* Paper link will be added when paper is generated */}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-6 sm:py-8">
        <CorrelationList />
      </main>
    </div>
  );
}
