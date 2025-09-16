/**
 * @file Data infographic component for case summary visualization
 * @description Displays summary statistics and insights from veterinary case data
 * in an attractive, easy-to-understand infographic format.
 * @requires React - For component functionality
 * @requires api - For tRPC query calls
 * @requires Button components - For action buttons
 */

"use client";

import React from "react";
import { api } from "~/components/providers/TRPCProvider";
import { PrimaryButton, SecondaryButton } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";

/**
 * Props interface for DataInfographic component
 */
interface DataInfographicProps {
  onExportClick?: () => void;
  onAnalysisClick?: () => void;
  isAnalyzing?: boolean;
}

/**
 * Data infographic component showing case summary statistics
 * Fetches and displays aggregate data about uploaded veterinary cases
 * 
 * @param onExportClick - Callback for export button click
 * @param onAnalysisClick - Callback for analysis button click
 * @returns JSX.Element
 */
export function DataInfographic({ onExportClick, onAnalysisClick, isAnalyzing = false }: DataInfographicProps) {
  // Fetch summary data using tRPC
  const { data: summary, isLoading, error, isFetching } = api.case.getSummary.useQuery();

  if (isLoading) {
    return (
      <div className="bg-surface rounded-lg p-8 border border-border">
        <div className="flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-surface rounded-lg p-8 border border-border">
        <div className="text-center">
          <p className="text-red-600 font-medium">Failed to load summary data</p>
          <p className="text-text-secondary text-sm mt-1">{error.message}</p>
        </div>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  /**
   * Renders a stat card with number and label
   */
  const StatCard = ({ 
    number, 
    label, 
    subtitle 
  }: { 
    number: number; 
    label: string; 
    subtitle?: string;
  }) => (
    <div className="bg-background rounded-lg p-6 border border-border text-center">
      <div className="text-3xl font-bold text-primary mb-2">
        {number.toLocaleString()}
      </div>
      <div className="text-text-primary font-medium mb-1">
        {label}
      </div>
      {subtitle && (
        <div className="text-text-secondary text-sm">
          {subtitle}
        </div>
      )}
    </div>
  );

  /**
   * Renders species distribution chart
   */
  const SpeciesChart = () => {
    const species = Object.entries(summary.speciesDistribution);
    const total = species.reduce((sum, [, count]) => sum + count, 0);

    if (species.length === 0) {
      return (
        <div className="text-center text-text-secondary">
          No species data available
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {species.map(([speciesName, count]) => {
          const percentage = total > 0 ? (count / total) * 100 : 0;
          
          return (
            <div key={speciesName} className="flex items-center gap-3">
              <div className="w-20 text-sm text-text-secondary text-right">
                {speciesName}
              </div>
              <div className="flex-1 bg-border rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="w-12 text-sm text-text-primary text-right">
                {count}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-surface rounded-lg p-8 border border-primary/20 relative overflow-hidden">
      {/* Loading Progress Bar */}
      {isFetching && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-primary/20">
          <div className="h-full bg-primary animate-pulse"></div>
        </div>
      )}
      
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <h2 className="text-2xl font-bold text-text-primary">
            Case Data <span className="text-primary">Summary</span>
          </h2>
          {isFetching && (
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          )}
        </div>
        <p className="text-text-secondary max-w-2xl mx-auto">
          {summary.aiSummary}
        </p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          number={summary.totalCases}
          label="Total Cases"
          subtitle="All uploaded records"
        />
        <StatCard 
          number={summary.recentCases}
          label="Recent Cases"
          subtitle="Last 30 days"
        />
        <StatCard 
          number={Object.keys(summary.speciesDistribution).length}
          label="Species Types"
          subtitle="Unique species"
        />
      </div>

        {/* Species Distribution */}
        {summary.totalCases > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              <span className="text-primary">Species</span> Distribution
            </h3>
            <div className="bg-background rounded-lg p-6 border border-primary/20">
              <SpeciesChart />
            </div>
          </div>
        )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <SecondaryButton 
          onClick={onExportClick}
          disabled={summary.totalCases === 0}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export Table
        </SecondaryButton>
        
        <PrimaryButton 
          onClick={onAnalysisClick}
          disabled={summary.totalCases < 2 || isAnalyzing} // Need at least 2 cases for meaningful analysis
        >
          {isAnalyzing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Analyzing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Initiate Statistical Analysis
            </>
          )}
        </PrimaryButton>
      </div>

      {/* Help Text */}
      {summary.totalCases === 0 && (
        <div className="text-center mt-6 p-4 bg-background rounded-lg border border-border">
          <p className="text-text-secondary text-sm">
            Upload your first medical record to see data insights and enable analysis features.
          </p>
        </div>
      )}

      {summary.totalCases === 1 && (
        <div className="text-center mt-6 p-4 bg-background rounded-lg border border-border">
          <p className="text-text-secondary text-sm">
            Upload at least one more case to enable statistical analysis features.
          </p>
        </div>
      )}
    </div>
  );
}
