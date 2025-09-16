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
      alert("Failed to save changes. Please try again.");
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
