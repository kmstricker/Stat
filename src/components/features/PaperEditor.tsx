/**
 * @file Paper editor component for editing generated research papers
 * @description Provides an editable interface for users to modify generated paper content
 * before exporting. Includes auto-save functionality and real-time character counting.
 * @requires React - For component functionality and hooks
 * @requires tRPC - For saving paper changes
 * @requires UI components - For buttons and form elements
 */

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession, signIn } from "next-auth/react";
import toast from "react-hot-toast";
import { api } from "~/components/providers/TRPCProvider";
import { PrimaryButton, SecondaryButton } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";

/**
 * Props interface for PaperEditor component
 */
interface PaperEditorProps {
  paperId: string;
  initialContent: string;
  title?: string;
  onExportToGoogleDocs: () => void;
  isExporting?: boolean;
}

/**
 * PaperEditor component
 * Provides an editable textarea for paper content with save functionality
 *
 * @param paperId - The ID of the paper being edited
 * @param initialContent - The initial paper content to display
 * @param title - Optional paper title
 * @param onExportToGoogleDocs - Callback function for Google Docs export
 * @param isExporting - Whether export is currently in progress
 * @returns JSX.Element
 */
export function PaperEditor({
  paperId,
  initialContent,
  title,
  onExportToGoogleDocs,
  isExporting = false,
}: PaperEditorProps) {
  const { data: session, status } = useSession();
  const [content, setContent] = useState(initialContent);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Mutation for updating paper content
  const updatePaperMutation = api.paper.updateContent.useMutation({
    onSuccess: () => {
      setHasUnsavedChanges(false);
      setLastSaved(new Date());
    },
    onError: (error) => {
      console.error("Failed to save paper:", error);
      toast.error("Failed to save changes. Please try again.");
    },
  });

  /**
   * Handles content changes in the textarea
   * @param event - The change event from the textarea
   */
  const handleContentChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = event.target.value;
    setContent(newContent);
    setHasUnsavedChanges(newContent !== initialContent);
  }, [initialContent]);

  /**
   * Saves the current content to the database
   */
  const handleSave = useCallback(() => {
    if (!hasUnsavedChanges) return;

    updatePaperMutation.mutate({
      paperId,
      content,
    });
  }, [paperId, content, hasUnsavedChanges, updatePaperMutation]);

  /**
   * Auto-save functionality - saves changes after 3 seconds of inactivity
   */
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const autoSaveTimer = setTimeout(() => {
      handleSave();
    }, 3000);

    return () => clearTimeout(autoSaveTimer);
  }, [content, hasUnsavedChanges, handleSave]);

  /**
   * Keyboard shortcut for saving (Ctrl+S or Cmd+S)
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        handleSave();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  /**
   * Formats the last saved timestamp for display
   */
  const formatLastSaved = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-surface rounded-lg border border-primary/20 shadow-lg">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-text-primary">
            {title ? `Editing: ${title}` : "Paper Editor"}
          </h2>
          <div className="flex items-center gap-4 mt-2 text-sm text-text-secondary">
            <span>Characters: {content.length.toLocaleString()}</span>
            <span>Words: {content.split(/\s+/).filter(word => word.length > 0).length.toLocaleString()}</span>
            {lastSaved && (
              <span>Last saved: {formatLastSaved(lastSaved)}</span>
            )}
            {hasUnsavedChanges && (
              <span className="text-primary font-medium">• Unsaved changes</span>
            )}
          </div>
        </div>
        
        {/* Action buttons */}
        <div className="flex gap-3">
          <SecondaryButton
            onClick={handleSave}
            disabled={!hasUnsavedChanges || updatePaperMutation.isPending}
          >
            {updatePaperMutation.isPending ? (
              <>
                <Spinner size="sm" />
                <span className="ml-2">Saving...</span>
              </>
            ) : (
              "Save Changes"
            )}
          </SecondaryButton>
          
          {session ? (
            <PrimaryButton
              onClick={onExportToGoogleDocs}
              disabled={isExporting || hasUnsavedChanges}
            >
              {isExporting ? (
                <>
                  <Spinner size="sm" />
                  <span className="ml-2">Exporting...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                  </svg>
                  Export to Google Docs
                </>
              )}
            </PrimaryButton>
          ) : (
            <PrimaryButton
              onClick={() => signIn("google")}
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <>
                  <Spinner size="sm" />
                  <span className="ml-2">Loading...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Sign in with Google to Export
                </>
              )}
            </PrimaryButton>
          )}
        </div>
      </div>

      {/* Editor textarea */}
      <div className="relative">
        <textarea
          value={content}
          onChange={handleContentChange}
          className="w-full h-[600px] p-4 border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-mono text-sm leading-relaxed"
          placeholder="Start editing your paper content here..."
          spellCheck={true}
        />
        
        {/* Save indicator */}
        {updatePaperMutation.isPending && (
          <div className="absolute top-4 right-4 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium">
            Saving...
          </div>
        )}
      </div>

      {/* Help text */}
      <div className="mt-4 text-sm text-text-secondary">
        <p>
          <strong>Tip:</strong> Changes are automatically saved after 3 seconds of inactivity. 
          You can also use <kbd className="px-2 py-1 bg-surface border border-border rounded text-xs">Ctrl+S</kbd> (or <kbd className="px-2 py-1 bg-surface border border-border rounded text-xs">Cmd+S</kbd>) to save manually.
        </p>
        <p className="mt-1">
          <strong>Note:</strong> Please save all changes before exporting to Google Docs.
        </p>
      </div>
    </div>
  );
}
