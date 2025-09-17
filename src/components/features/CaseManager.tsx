/**
 * @file Case management component with dropdown interface
 * @description Allows users to view all uploaded cases and delete them individually.
 * Features a collapsible dropdown interface with case details and delete functionality.
 * @requires React - For component functionality and hooks
 * @requires api - For tRPC query and mutation calls
 * @requires Button components - For action buttons
 */

"use client";

import React, { useState } from "react";
import { api } from "~/components/providers/TRPCProvider";
import { SecondaryButton } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";

/**
 * Props interface for CaseManager component
 */
interface CaseManagerProps {
  onCaseDeleted?: () => void;
}

/**
 * Case management component with dropdown interface
 * Displays all uploaded cases with options to view details and delete
 * 
 * @param onCaseDeleted - Callback fired when a case is successfully deleted
 * @returns JSX.Element
 */
export function CaseManager({ onCaseDeleted }: CaseManagerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [deletingCaseId, setDeletingCaseId] = useState<string | null>(null);

  // Fetch all cases
  const { data: casesData, isLoading, refetch } = api.case.getAllCases.useQuery();

  // Delete case mutation
  const deleteMutation = api.case.deleteCase.useMutation({
    onSuccess: () => {
      setDeletingCaseId(null);
      refetch(); // Refresh the cases list
      onCaseDeleted?.(); // Trigger parent refresh
    },
    onError: (error) => {
      setDeletingCaseId(null);
      alert(`Failed to delete case: ${error.message}`);
    },
  });

  /**
   * Handles case deletion with confirmation
   */
  const handleDeleteCase = async (caseId: string, fileName: string) => {
    const confirmed = confirm(
      `Are you sure you want to delete "${fileName}"? This action cannot be undone.`
    );
    
    if (confirmed) {
      setDeletingCaseId(caseId);
      await deleteMutation.mutateAsync({ caseId });
    }
  };

  /**
   * Formats date for display
   */
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  /**
   * Formats signalment (age, sex, breed) for display
   * @param age - Age in years
   * @param sex - Sex/neuter status
   * @param breed - Breed
   * @returns Formatted signalment string (e.g., "12yo FS German Shepherd")
   */
  const formatSignalment = (age?: number | null, sex?: string | null, breed?: string | null): string => {
    // Debug logging to see what data we're getting
    console.log('Signalment data:', { age, sex, breed });
    
    const parts: string[] = [];
    
    // Add age
    if (age && age > 0) {
      parts.push(`${age}yo`);
    }
    
    // Add sex/neuter status
    if (sex) {
      parts.push(sex);
    }
    
    // Add breed
    if (breed) {
      parts.push(breed);
    }
    
    return parts.length > 0 ? parts.join(' ') : 'Unknown';
  };

  const cases = casesData?.cases || [];
  const totalCases = casesData?.totalCount || 0;

  return (
    <div className="bg-surface rounded-lg border border-primary/20 overflow-hidden">
      {/* Header - Always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 bg-primary/5 hover:bg-primary/10 transition-colors flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-text-primary">
              Manage Uploaded Cases
            </h3>
            <p className="text-sm text-text-secondary">
              {totalCases} case{totalCases !== 1 ? 's' : ''} uploaded
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {isLoading && <Spinner size="sm" />}
          <svg 
            className={`w-12 h-12 text-primary transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="border-t border-primary/20">
          {isLoading ? (
            <div className="p-6 text-center">
              <Spinner size="md" />
              <p className="text-text-secondary mt-2">Loading cases...</p>
            </div>
          ) : cases.length === 0 ? (
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-text-secondary">No cases uploaded yet</p>
              <p className="text-text-secondary text-sm">Upload your first medical record to get started</p>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto px-2">
              {cases.map((case_) => (
                <div 
                  key={case_.id} 
                  className="p-6 border-b border-border last:border-b-0 hover:bg-primary/5 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium text-text-primary truncate">
                          {case_.fileName}
                        </h4>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-text-secondary">
                        <div>
                          <span className="font-medium text-primary">Signalment:</span> {formatSignalment(case_.age, case_.sex, case_.breed)}
                        </div>
                        <div>
                          <span className="font-medium text-primary">Diagnosis:</span> {case_.diagnosis || 'Not specified'}
                        </div>
                        <div>
                          <span className="font-medium text-primary">Uploaded:</span> {formatDate(case_.uploadedAt)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4 flex-shrink-0">
                      <SecondaryButton
                        size="sm"
                        onClick={() => handleDeleteCase(case_.id, case_.fileName)}
                        disabled={deletingCaseId === case_.id}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                      >
                        {deletingCaseId === case_.id ? (
                          <>
                            <Spinner size="sm" color="muted" />
                            Deleting...
                          </>
                        ) : (
                          <>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </>
                        )}
                      </SecondaryButton>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
