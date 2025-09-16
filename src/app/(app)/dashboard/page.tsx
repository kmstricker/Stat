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
import { FileUploader } from "~/components/features/FileUploader";
import { DataInfographic } from "~/components/features/DataInfographic";
import { api } from "~/components/providers/TRPCProvider";

/**
 * Dashboard page component
 * Main interface for the Stat veterinary data analysis application
 * 
 * @returns JSX.Element
 */
export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [lastUploadedCase, setLastUploadedCase] = useState<string>("");

  // Export mutation for Google Sheets functionality
  const exportMutation = api.case.exportToGoogleSheet.useMutation({
    onSuccess: (data) => {
      // For now, just log the data. In future phases, this will integrate with Google Sheets API
      console.log("Export data:", data);
      alert(`Successfully exported ${data.totalRecords} records. Check console for data.`);
    },
    onError: (error) => {
      alert(`Export failed: ${error.message}`);
    },
  });

  /**
   * Handles successful file upload
   * Refreshes the data infographic and shows success message
   */
  const handleUploadSuccess = (caseId: string) => {
    setLastUploadedCase(caseId);
    setShowSuccessMessage(true);
    setRefreshKey(prev => prev + 1); // Force refresh of DataInfographic
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000);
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
   */
  const handleExportClick = () => {
    exportMutation.mutate();
  };

  /**
   * Handles statistical analysis button click
   * Currently disabled - will be implemented in future phases
   */
  const handleAnalysisClick = () => {
    alert("Statistical analysis feature coming in Phase 2!");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary">
                <span className="text-primary">Stat</span> Dashboard
              </h1>
              <p className="text-text-secondary mt-1">
                AI-powered veterinary data analysis and research platform
              </p>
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                  🎉 Medical record uploaded successfully! Case ID: {lastUploadedCase}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Upload Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-text-primary mb-2">
              Upload Medical Record
            </h2>
            <p className="text-text-secondary max-w-2xl mx-auto">
              Upload a markdown file containing veterinary case data. Our <span className="text-primary font-medium">AI will automatically 
              extract and structure</span> the information for analysis.
            </p>
          </div>
          
          <FileUploader 
            onUploadSuccess={handleUploadSuccess}
            onUploadError={handleUploadError}
          />
        </section>

        {/* Data Summary Section */}
        <section>
          <DataInfographic 
            key={refreshKey} // Force re-render when data changes
            onExportClick={handleExportClick}
            onAnalysisClick={handleAnalysisClick}
          />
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
