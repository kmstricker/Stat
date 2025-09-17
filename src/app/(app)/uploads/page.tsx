/**
 * @file Uploads page for file management
 * @description Simplified page for uploading medical records and managing uploaded files.
 * Features progressive navigation that shows additional links as user progresses.
 * @requires React - For component functionality and hooks
 * @requires MultiFileUploader - For file upload functionality
 * @requires Logo - For branding
 */

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "~/components/providers/TRPCProvider";
import { MultiFileUploader } from "~/components/features/MultiFileUploader";
import { PrimaryButton, SecondaryButton } from "~/components/ui/Button";
import { Logo } from "~/components/ui/Logo";
import { Spinner } from "~/components/ui/Spinner";
import { AppNavigation } from "~/components/ui/AppNavigation";
import { useNavigation } from "~/components/providers/NavigationProvider";

/**
 * Uploads page component
 * Handles file uploads and displays uploaded files with delete functionality
 * 
 * @returns JSX.Element
 */
export default function UploadsPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { navigationState, updateNavigation, resetNavigation } = useNavigation();

  // Fetch all uploaded cases
  const { data: casesResponse, isLoading, refetch } = api.case.getAllCases.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });
  
  const cases = casesResponse?.cases || [];
  
  // Debug logging
  console.log("Cases response:", casesResponse);
  console.log("Cases array:", cases);

  // Update navigation state when cases are available
  useEffect(() => {
    const hasCases = cases.length > 0;
    if (hasCases && !navigationState.hasCases) {
      updateNavigation({ hasCases: true });
    }
  }, [cases.length > 0, navigationState.hasCases, updateNavigation]); // Only update if state needs to change

  // Delete case mutation
  const deleteCaseMutation = api.case.delete.useMutation({
    onSuccess: () => {
      toast.success("File deleted successfully");
      refetch();
    },
    onError: (error) => {
      toast.error(`Failed to delete file: ${error.message}`);
    },
  });

  // Create new project mutation (delete all cases)
  const createNewProjectMutation = api.case.deleteAll.useMutation({
    onSuccess: () => {
      toast.success("New project created - all files removed");
      resetNavigation(); // Reset navigation state for new project
      refetch();
      setRefreshKey(prev => prev + 1);
    },
    onError: (error) => {
      toast.error(`Failed to create new project: ${error.message}`);
    },
  });

  /**
   * Handles successful file upload
   */
  const handleUploadSuccess = () => {
    refetch();
    toast.success("File uploaded successfully!");
  };

  /**
   * Handles file upload error
   */
  const handleUploadError = (error: string) => {
    toast.error(`Upload failed: ${error}`);
  };

  /**
   * Handles file deletion
   */
  const handleDeleteFile = (caseId: string, fileName: string) => {
    if (confirm(`Are you sure you want to delete "${fileName}"?`)) {
      deleteCaseMutation.mutate({ id: caseId });
    }
  };

  /**
   * Handles creating new project
   */
  const handleCreateNewProject = () => {
    if (confirm("This will delete all uploaded files and reset your project. Are you sure?")) {
      createNewProjectMutation.mutate();
    }
  };

  // Check if we have cases for progressive navigation
  const hasCases = cases && cases.length > 0;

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
                  <span className="text-primary">Stat</span> Uploads
                </h1>
                <p className="text-text-secondary">
                  Upload and manage your medical records
                </p>
              </div>
            </div>
            
            {/* Progressive Navigation */}
            <AppNavigation currentPage="uploads" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-6 sm:py-8">
        {/* Upload Section */}
        <section className="mb-12 relative max-w-3xl mx-auto">
          {/* Background decoration */}
          <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-primary/5 rounded-full blur-2xl"></div>
          
          <div className="relative bg-surface rounded-2xl p-10 border border-primary/20 shadow-lg">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-text-primary mb-4">
                Upload Medical Records
              </h2>
              <p className="text-text-secondary max-w-2xl mx-auto">
                Upload markdown files containing veterinary case data. Our AI will automatically 
                extract and structure the information for analysis.
              </p>
            </div>
            
            <MultiFileUploader
              key={refreshKey}
              onUploadSuccess={handleUploadSuccess}
              onUploadError={handleUploadError}
            />
          </div>
        </section>

        {/* Uploaded Files Section */}
        <section className="mb-12">
          <div className="bg-surface rounded-lg border border-primary/20 shadow-sm">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-text-primary">
                  Uploaded Files
                </h3>
                {hasCases && (
                  <SecondaryButton
                    onClick={handleCreateNewProject}
                    disabled={createNewProjectMutation.isPending}
                  >
                    {createNewProjectMutation.isPending ? (
                      <>
                        <Spinner size="sm" />
                        Creating...
                      </>
                    ) : (
                      "Create New Project"
                    )}
                  </SecondaryButton>
                )}
              </div>
            </div>
            
            <div className="p-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Spinner size="lg" />
                </div>
              ) : cases.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text-secondary">No files uploaded yet</p>
                  <p className="text-text-secondary text-sm">Upload your first medical record to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cases.map((case_) => (
                    <div 
                      key={case_.id} 
                      className="flex items-center justify-between p-4 bg-background rounded-lg border border-border hover:bg-primary/5 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <span className="font-medium text-text-primary">
                          {case_.fileName}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => handleDeleteFile(case_.id, case_.fileName)}
                        disabled={deleteCaseMutation.isPending}
                        className="text-red-500 hover:text-red-700 transition-colors p-2 hover:bg-red-50 rounded-md"
                      >
                        {deleteCaseMutation.isPending ? (
                          <Spinner size="sm" />
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Next Steps */}
        {hasCases && (
          <section className="text-center">
            <Link href="/cases">
              <PrimaryButton>
                View Cases & Data Summary
              </PrimaryButton>
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}