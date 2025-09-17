/**
 * @file Data infographic component for case summary visualization
 * @description Displays summary statistics and insights from veterinary case data
 * in an attractive, easy-to-understand infographic format.
 * @requires React - For component functionality
 * @requires api - For tRPC query calls
 * @requires Button components - For action buttons
 */

"use client";

import React, { useEffect } from "react";
import { useSession } from "next-auth/react";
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
  refreshTrigger?: number; // Add refresh trigger
}

/**
 * Data infographic component showing case summary statistics
 * Fetches and displays aggregate data about uploaded veterinary cases
 * 
 * @param onExportClick - Callback for export button click
 * @param onAnalysisClick - Callback for analysis button click
 * @returns JSX.Element
 */
export function DataInfographic({ onExportClick, onAnalysisClick, isAnalyzing = false, refreshTrigger }: DataInfographicProps) {
  const { data: session } = useSession();
  // Fetch summary data using tRPC
  const { data: summary, isLoading, error, isFetching, refetch } = api.case.getSummary.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });

  // Refetch when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger !== undefined) {
      refetch();
    }
  }, [refreshTrigger, refetch]);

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
    number: number | string; 
    label: string; 
    subtitle?: string;
  }) => (
    <div className="bg-background rounded-lg p-6 border border-border text-center transition-all duration-300 hover:shadow-md hover:scale-105">
      <div className="text-3xl font-bold text-primary mb-2 animate-in fade-in duration-700">
        {typeof number === 'number' ? number.toLocaleString() : number}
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
   * Renders diagnosis distribution chart
   */
  const DiagnosisChart = () => {
    const diagnoses = Object.entries(summary.diagnosisDistribution || {});
    const total = diagnoses.reduce((sum, [, count]) => sum + count, 0);

    if (diagnoses.length === 0) {
      return (
        <div className="text-center text-text-secondary">
          No diagnosis data available
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {diagnoses.map(([diagnosisName, count]) => {
          const percentage = total > 0 ? (count / total) * 100 : 0;
          
          return (
            <div key={diagnosisName} className="flex items-center gap-3">
              <div className="w-32 text-sm text-text-secondary text-right">
                {diagnosisName}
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
    <div className="bg-surface rounded-lg p-10 border border-primary/20 relative overflow-hidden animate-in fade-in duration-500">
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
            Case Data Summary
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
          number={summary.ageRange ? 
            (summary.ageRange.min === summary.ageRange.max ? 
              `${summary.ageRange.min}` : 
              `${summary.ageRange.min}-${summary.ageRange.max}`) : 
            "N/A"}
          label="Age Range"
          subtitle={summary.ageRange && summary.ageRange.min === summary.ageRange.max ? "Years" : "Years (min-max)"}
        />
        <StatCard 
          number={Object.keys(summary.speciesDistribution || {}).length}
          label="Species/Breeds"
          subtitle="Unique types"
        />
      </div>

        {/* Diagnoses Distribution */}
        {summary.totalCases > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Diagnoses Distribution
            </h3>
            <div className="bg-background rounded-lg p-8 border border-primary/20">
              <DiagnosisChart />
            </div>
          </div>
        )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <SecondaryButton 
          onClick={onExportClick}
          disabled={summary.totalCases === 0}
        >
          {session ? (
            <>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export to Google Sheets
            </>
          ) : (
            <>
              <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Sign in to Export
            </>
          )}
        </SecondaryButton>
        
        <PrimaryButton 
          onClick={onAnalysisClick}
          disabled={summary.totalCases < 2 || isAnalyzing} // Need at least 2 cases for meaningful analysis
        >
          {isAnalyzing ? (
            <>
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Analyzing...
            </>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
