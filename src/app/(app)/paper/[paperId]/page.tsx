/**
 * @file Paper display page for generated research papers
 * @description Displays the complete generated research paper with proper formatting.
 * Provides options to view, edit, and export the paper content.
 * @requires React - For component functionality
 * @requires Next.js - For routing and dynamic parameters
 * @requires tRPC - For data fetching
 * @requires UI components - For display elements
 */

"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { api } from "~/components/providers/TRPCProvider";
import { PrimaryButton, SecondaryButton } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";
import { PaperEditor } from "~/components/features/PaperEditor";
import { Logo } from "~/components/ui/Logo";
import { AppNavigation } from "~/components/ui/AppNavigation";

/**
 * Props interface for the paper page
 */
interface PaperPageProps {
  params: Promise<{
    paperId: string;
  }>;
}

/**
 * Paper display page component
 * Shows the complete generated research paper with formatting
 * 
 * @param params - Route parameters containing paperId (Promise in Next.js 15)
 * @returns JSX.Element
 */
export default function PaperPage({ params }: PaperPageProps) {
  const router = useRouter();
  const [showFullText, setShowFullText] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Unwrap params using React.use() for Next.js 15 compatibility
  const { paperId } = use(params);

  // Fetch paper data
  const { data: paper, isLoading, error } = api.paper.getById.useQuery({
    paperId,
  });

  // Google Docs export mutation
  const exportToGoogleDocsMutation = api.paper.exportToGoogleDocs.useMutation({
    onSuccess: (data) => {
      if (data.documentUrl) {
        window.open(data.documentUrl, '_blank');
        toast.success("Paper successfully exported to Google Docs!", {
          duration: 5000,
        });
      } else {
        toast.success("Paper exported successfully!");
      }
    },
    onError: (error) => {
      console.error("Export failed:", error);
      toast.error(`Failed to export to Google Docs: ${error.message}`);
    },
  });

  /**
   * Handles copying paper content to clipboard
   */
  const handleCopyToClipboard = async () => {
    if (!paper) return;

    try {
      await navigator.clipboard.writeText(paper.fullText);
      toast.success("Paper content copied to clipboard!");
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      toast.error("Failed to copy to clipboard");
    }
  };

  /**
   * Handles downloading paper as text file
   */
  const handleDownload = () => {
    if (!paper) return;

    const blob = new Blob([paper.fullText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${paper.title || 'research-paper'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /**
   * Handles Google Docs export
   */
  const handleExportToGoogleDocs = () => {
    if (!paper) return;
    
    exportToGoogleDocsMutation.mutate({
      paperId: paper.id,
    });
  };

  /**
   * Formats date for display
   */
  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-text-secondary">Loading paper...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !paper) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-4">Paper Not Found</h1>
          <p className="text-text-secondary mb-6">
            {error?.message || "The requested paper could not be found."}
          </p>
          <SecondaryButton onClick={() => router.push('/dashboard')}>
            Back to Dashboard
          </SecondaryButton>
        </div>
      </div>
    );
  }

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
                  <span className="text-primary">Stat</span> Paper
                </h1>
                <p className="text-text-secondary">
                  {paper.title || "Generated Research Paper"}
                </p>
              </div>
            </div>
            
            {/* Progressive Navigation */}
            <AppNavigation currentPage="paper" />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* View Toggle */}
        <div className="mb-6 flex justify-center">
          <div className="bg-surface rounded-lg p-1 border border-border">
            <button
              onClick={() => {
                setIsEditing(false);
                setShowFullText(false);
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                !isEditing && !showFullText
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Structured View
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setShowFullText(true);
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                !isEditing && showFullText
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Full Text
            </button>
            <button
              onClick={() => {
                setIsEditing(true);
                setShowFullText(false);
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isEditing
                  ? 'bg-primary text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Edit Paper
            </button>
          </div>
        </div>

        {/* Paper Content */}
        {isEditing ? (
          /* Editor View */
          <PaperEditor
            paperId={paperId}
            initialContent={paper.fullText}
            title={paper.title}
            onExportToGoogleDocs={handleExportToGoogleDocs}
            isExporting={exportToGoogleDocsMutation.isPending}
          />
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-border">
            {showFullText ? (
            /* Full Text View */
            <div className="p-8">
              <pre className="whitespace-pre-wrap font-serif text-text-primary leading-relaxed">
                {paper.fullText}
              </pre>
            </div>
          ) : (
            /* Structured View */
            <div className="divide-y divide-border">
              {/* Title */}
              {paper.title && (
                <section className="p-6">
                  <h2 className="text-2xl font-bold text-text-primary text-center mb-4">
                    {paper.title}
                  </h2>
                </section>
              )}

              {/* Abstract */}
              {paper.abstract && (
                <section className="p-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">Abstract</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                      {paper.abstract}
                    </p>
                  </div>
                </section>
              )}

              {/* Introduction */}
              {paper.introduction && (
                <section className="p-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">Introduction</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                      {paper.introduction}
                    </p>
                  </div>
                </section>
              )}

              {/* Methods */}
              {paper.methods && (
                <section className="p-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">Methods</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                      {paper.methods}
                    </p>
                  </div>
                </section>
              )}

              {/* Results */}
              {paper.results && (
                <section className="p-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">Results</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                      {paper.results}
                    </p>
                  </div>
                </section>
              )}

              {/* Discussion */}
              {paper.discussion && (
                <section className="p-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">Discussion</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                      {paper.discussion}
                    </p>
                  </div>
                </section>
              )}

              {/* Conclusion */}
              {paper.conclusion && (
                <section className="p-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">Conclusion</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                      {paper.conclusion}
                    </p>
                  </div>
                </section>
              )}

              {/* Citations */}
              {paper.citations && (
                <section className="p-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-3">References</h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-text-primary leading-relaxed whitespace-pre-wrap">
                      {paper.citations}
                    </p>
                  </div>
                </section>
              )}
            </div>
          )}
          </div>
        )}

      </main>
    </div>
  );
}
