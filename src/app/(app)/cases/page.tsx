/**
 * @file Cases page for case management and data summary
 * @description Displays case management interface and data summary with analysis capabilities.
 * Features progressive navigation and diagnosis tracking.
 * @requires React - For component functionality and hooks
 * @requires CaseManager - For case management functionality
 * @requires DataInfographic - For data visualization
 * @requires Logo - For branding
 */

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "~/components/providers/TRPCProvider";
import { CaseManager } from "~/components/features/CaseManager";
import { DataInfographic } from "~/components/features/DataInfographic";
import { CorrelationList } from "~/components/features/CorrelationList";
import { Logo } from "~/components/ui/Logo";
import { AppNavigation } from "~/components/ui/AppNavigation";
import { useNavigation } from "~/components/providers/NavigationProvider";

/**
 * Cases page component
 * Displays case management and data summary with analysis capabilities
 * 
 * @returns JSX.Element
 */
export default function CasesPage() {
  const router = useRouter();
  const [showCorrelations, setShowCorrelations] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { updateNavigation } = useNavigation();

  // Fetch cases to determine navigation state
  const { data: casesResponse, refetch } = api.case.getAllCases.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });
  
  const cases = casesResponse?.cases || [];

  // Correlation analysis mutation
  const analysisMutation = api.case.findCorrelations.useMutation({
    onSuccess: (data) => {
      console.log("Analysis complete:", data);
      setIsAnalyzing(false);
      setShowCorrelations(true);
      updateNavigation({ hasStats: true }); // Update navigation state
      toast.success(`Found ${data.correlationsFound} statistically significant correlations!`, {
        duration: 5000,
      });
    },
    onError: (error) => {
      console.error("Analysis error:", error);
      setIsAnalyzing(false);
      toast.error(`Analysis failed: ${error.message}`);
    },
  });

  // Google Sheets export mutation
  const exportToSheetsM = api.case.exportToGoogleSheet.useMutation({
    onSuccess: (data) => {
      if (data.spreadsheetUrl) {
        window.open(data.spreadsheetUrl, '_blank');
        toast.success(`Successfully exported ${data.recordsExported} cases to Google Sheets!`, {
          duration: 5000,
        });
      } else {
        toast.success(data.message || "Export completed successfully!");
      }
    },
    onError: (error) => {
      console.error("Export failed:", error);
      toast.error(`Failed to export to Google Sheets: ${error.message}`);
    },
  });

  /**
   * Handles case deletion and triggers data refresh
   */
  const handleCaseDeleted = () => {
    refetch();
    setRefreshTrigger(prev => prev + 1); // Trigger DataInfographic refresh
  };

  /**
   * Handles statistical analysis button click
   */
  const handleAnalysisClick = () => {
    setIsAnalyzing(true);
    analysisMutation.mutate();
  };

  /**
   * Handles Google Sheets export button click
   */
  const handleExportClick = () => {
    exportToSheetsM.mutate();
  };

  /**
   * Handles back navigation from correlation list
   */
  const handleBackToAnalysis = () => {
    setShowCorrelations(false);
  };

  // Check if we have cases and correlations for progressive navigation
  const hasCases = cases.length > 0;
  const hasStats = showCorrelations; // This would be determined by checking if correlations exist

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
                  <span className="text-primary">Stat</span> Cases
                </h1>
                <p className="text-text-secondary">
                  Manage cases and view data analysis
                </p>
              </div>
            </div>
            
            {/* Progressive Navigation */}
            <AppNavigation currentPage="cases" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-6 sm:py-8">
        {!hasCases ? (
          /* No Cases State */
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-text-primary mb-2">No Cases Yet</h2>
            <p className="text-text-secondary mb-6">Upload some medical records to get started with case analysis.</p>
            <Link 
              href="/uploads"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-white font-medium hover:bg-primary/90 transition-all"
            >
              Upload Files
            </Link>
          </div>
        ) : showCorrelations ? (
          /* Correlations View */
          <CorrelationList onBack={handleBackToAnalysis} />
        ) : (
          /* Cases and Data Summary View */
          <>
            {/* Case Management Section */}
            <section className="mb-12">
              <CaseManager onCaseDeleted={handleCaseDeleted} />
            </section>

            {/* Data Summary Section */}
            <section className="mb-12">
              <DataInfographic 
                onExportClick={handleExportClick}
                onAnalysisClick={handleAnalysisClick}
                isAnalyzing={isAnalyzing}
                refreshTrigger={refreshTrigger}
              />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
