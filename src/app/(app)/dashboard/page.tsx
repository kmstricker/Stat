/**
 * @file Main dashboard page for the Stat application
 * @description The primary interface for uploading medical records and viewing
 * data summaries. Integrates file upload, AI parsing, and data visualization.
 * @requires React - For component functionality
 * @requires FileUploader - For medical record uploads
 * @requires DataInfographic - For data visualization
 */

"use client";

import React, { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import toast from "react-hot-toast";
import { MultiFileUploader } from "~/components/features/MultiFileUploader";
import { DataInfographic } from "~/components/features/DataInfographic";
import { CaseManager } from "~/components/features/CaseManager";
import { CorrelationList } from "~/components/features/CorrelationList";
import { BrainIcon } from "~/components/ui/BrainIcon";
import { PrimaryButton } from "~/components/ui/Button";
import { api } from "~/components/providers/TRPCProvider";

/**
 * Dashboard page component
 * Main interface for the Stat veterinary data analysis application
 * 
 * @returns JSX.Element
 */
export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [refreshKey, setRefreshKey] = useState(0);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [lastUploadedCase, setLastUploadedCase] = useState<string>("");
  const [showCorrelations, setShowCorrelations] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Export mutation for Google Sheets functionality
  const exportMutation = api.case.exportToGoogleSheet.useMutation({
    onSuccess: (data) => {
      if (data.spreadsheetUrl) {
        window.open(data.spreadsheetUrl, '_blank');
        toast.success(`Successfully exported ${data.recordsExported} records to Google Sheets!`, {
          duration: 5000,
        });
      } else {
        toast.success(data.message);
      }
    },
    onError: (error) => {
      console.error("Export failed:", error);
      toast.error(`Export failed: ${error.message}`);
    },
  });

  // Correlation analysis mutation
  const analysisMutation = api.case.findCorrelations.useMutation({
    onSuccess: (data) => {
      console.log("Analysis complete:", data);
      setIsAnalyzing(false);
      setShowCorrelations(true);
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

  /**
   * Handles successful file upload(s)
   * Refreshes the data infographic and shows success message
   */
  const handleUploadSuccess = (caseIds: string[]) => {
    setLastUploadedCase(caseIds.length === 1 ? caseIds[0]! : `${caseIds.length} cases`);
    setShowSuccessMessage(true);
    setRefreshKey(prev => prev + 1); // Force refresh of DataInfographic
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000);
  };

  /**
   * Handles case deletion
   * Refreshes the data infographic when a case is deleted
   */
  const handleCaseDeleted = () => {
    setRefreshKey(prev => prev + 1); // Force refresh of DataInfographic
  };

  /**
   * Handles upload errors
   */
  const handleUploadError = (error: string) => {
    console.error("Upload error:", error);
    // Error is already handled in FileUploader component
  };

  /**
   * Handles export button click
   * Checks for authentication before exporting
   */
  const handleExportClick = () => {
    if (!session) {
      signIn("google");
      return;
    }
    exportMutation.mutate();
  };

  /**
   * Handles statistical analysis button click
   * Currently disabled - will be implemented in future phases
   */
  const handleAnalysisClick = () => {
    setIsAnalyzing(true);
    analysisMutation.mutate();
  };

  /**
   * Handles back navigation from correlation list
   * Returns to the main dashboard view
   */
  const handleBackToAnalysis = () => {
    setShowCorrelations(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b-4 border-primary/20 relative overflow-hidden">
        {/* Background accent */}
        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-primary/5 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold text-text-primary">
                  <span className="text-primary">Stat</span> Dashboard
                </h1>
                <p className="text-text-secondary mt-1">
                  AI-powered veterinary data analysis and research platform
                </p>
              </div>
            </div>
            
            {/* Navigation with enhanced accent colors */}
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-primary font-medium border-b-2 border-primary pb-1">
                Dashboard
              </a>
              <a href="#" className="text-text-secondary hover:text-primary transition-colors hover:border-b-2 hover:border-primary pb-1">
                Cases
              </a>
              <a href="#" className="text-text-secondary hover:text-primary transition-colors hover:border-b-2 hover:border-primary pb-1">
                Analysis
              </a>
              <a href="#" className="text-text-secondary hover:text-primary transition-colors hover:border-b-2 hover:border-primary pb-1">
                Papers
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Success Message with accent color */}
        {showSuccessMessage && (
          <div className="mb-8 bg-primary/10 border-2 border-primary rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-primary">
                  Medical record{lastUploadedCase.includes('cases') ? 's' : ''} uploaded successfully! {lastUploadedCase.includes('cases') ? lastUploadedCase : `Case ID: ${lastUploadedCase}`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Upload Section */}
        <section className="mb-12 relative">
          {/* Background decoration */}
          <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-primary/5 rounded-full blur-2xl"></div>
          
          <div className="relative bg-surface rounded-2xl p-8 border border-primary/20 shadow-lg">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-text-primary mb-4">
                Upload Medical Record
              </h2>
              <p className="text-text-secondary max-w-2xl mx-auto">
                Upload a markdown file containing veterinary case data. Our AI will automatically 
                extract and structure the information for analysis.
              </p>
            </div>
            
            <MultiFileUploader
              onUploadSuccess={handleUploadSuccess}
              onUploadError={handleUploadError}
            />
          </div>
        </section>

        {/* Case Management Section */}
        <section className="mb-12">
          <CaseManager onCaseDeleted={handleCaseDeleted} />
        </section>

        {/* Data Summary or Correlation Analysis Section */}
        <section>
          {showCorrelations ? (
            <CorrelationList onBack={handleBackToAnalysis} />
          ) : (
            <DataInfographic 
              key={refreshKey} // Force re-render when data changes
              onExportClick={handleExportClick}
              onAnalysisClick={handleAnalysisClick}
              isAnalyzing={isAnalyzing}
            />
          )}
        </section>

        {/* Loading state for export */}
        {exportMutation.isPending && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-surface rounded-lg p-6 max-w-sm mx-4">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
                <p className="text-text-primary font-medium">Exporting data...</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-text-secondary text-sm">
            <p>
              Stat - Veterinary Data Analysis Platform | 
              <span className="ml-1">Phase 1: Core Data Ingestion & Visualization</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
