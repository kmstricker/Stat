/**
 * @file Correlation selection list component
 * @description Displays statistical correlations found in veterinary data with selection interface.
 * Allows users to choose correlations for research paper generation.
 * @requires React - For component functionality
 * @requires tRPC - For data fetching
 * @requires Checkbox - For correlation selection
 * @requires Button - For navigation actions
 */

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "~/components/providers/TRPCProvider";
import { Checkbox } from "~/components/ui/Checkbox";
import { PrimaryButton } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";

/**
 * Props interface for CorrelationList component
 */
interface CorrelationListProps {
  onBack?: () => void;
}

/**
 * Correlation selection list component
 * Fetches and displays statistical correlations for user selection
 * 
 * @param onBack - Optional callback for back navigation
 * @returns JSX.Element
 */
export function CorrelationList({ onBack }: CorrelationListProps) {
  const router = useRouter();
  const [selectedCorrelations, setSelectedCorrelations] = useState<Set<string>>(new Set());

  // Fetch correlations from the backend
  const { data: correlations, isLoading, error } = api.correlation.getAll.useQuery();

  /**
   * Handles correlation selection/deselection
   * @param correlationId - ID of the correlation to toggle
   * @param checked - New checked state
   */
  const handleCorrelationToggle = (correlationId: string, checked: boolean) => {
    const newSelected = new Set(selectedCorrelations);
    if (checked) {
      newSelected.add(correlationId);
    } else {
      newSelected.delete(correlationId);
    }
    setSelectedCorrelations(newSelected);
  };

  /**
   * Handles navigation to define sections page
   * Passes selected correlation IDs as URL parameters
   */
  const handleDefineSections = () => {
    const selectedIds = Array.from(selectedCorrelations);
    const params = new URLSearchParams();
    params.set('correlations', selectedIds.join(','));
    router.push(`/define-sections?${params.toString()}`);
  };

  /**
   * Formats p-value for display
   * @param pValue - Statistical p-value
   * @returns Formatted p-value string
   */
  const formatPValue = (pValue: number): string => {
    if (pValue < 0.001) return "p < 0.001";
    if (pValue < 0.01) return `p < 0.01`;
    return `p = ${pValue.toFixed(3)}`;
  };

  if (isLoading) {
    return (
      <div className="bg-surface rounded-lg p-8 border border-primary/20">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-text-secondary">Loading correlation analysis results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-surface rounded-lg p-8 border border-red-200">
        <div className="text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">Error Loading Correlations</h3>
          <p className="text-text-secondary mb-4">Failed to load correlation analysis results.</p>
          {onBack && (
            <PrimaryButton onClick={onBack}>
              Back to Dashboard
            </PrimaryButton>
          )}
        </div>
      </div>
    );
  }

  if (!correlations || correlations.length === 0) {
    return (
      <div className="bg-surface rounded-lg p-8 border border-primary/20">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">No Correlations Found</h3>
          <p className="text-text-secondary mb-4">
            The analysis did not find any statistically significant correlations in your data.
            Try uploading more cases or running the analysis again.
          </p>
          {onBack && (
            <PrimaryButton onClick={onBack}>
              Back to Dashboard
            </PrimaryButton>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-lg p-8 border border-primary/20">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-text-primary mb-2">
          Statistical <span className="text-primary">Correlations</span> Found
        </h2>
        <p className="text-text-secondary max-w-2xl mx-auto">
          Select the correlations you want to include in your research paper. 
          All selected correlations are statistically significant (p &lt; 0.05).
        </p>
      </div>

      {/* Correlation List */}
      <div className="space-y-4 mb-8">
        {correlations.map((correlation) => (
          <div
            key={correlation.id}
            className={`
              p-4 rounded-lg border-2 transition-all duration-200
              ${selectedCorrelations.has(correlation.id)
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
              }
            `}
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 pt-1">
                <Checkbox
                  id={correlation.id}
                  checked={selectedCorrelations.has(correlation.id)}
                  onChange={(checked) => handleCorrelationToggle(correlation.id, checked)}
                />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-text-primary font-medium mb-2">
                  {correlation.summary}
                </p>
                
                <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
                  <span>
                    <strong>Variables:</strong> {correlation.variable1} ↔ {correlation.variable2}
                  </span>
                  <span className="text-primary font-medium">
                    {formatPValue(correlation.pValue)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-text-secondary">
          {selectedCorrelations.size} of {correlations.length} correlations selected
        </div>
        
        <div className="flex gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className="px-6 py-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              Back to Analysis
            </button>
          )}
          
          <PrimaryButton
            onClick={handleDefineSections}
            disabled={selectedCorrelations.size === 0}
          >
            Define Sections ({selectedCorrelations.size})
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
