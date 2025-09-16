/**
 * @file File upload component with drag-and-drop functionality
 * @description Handles medical record file uploads with drag-and-drop interface,
 * file validation, and integration with the AI parsing service via tRPC.
 * @requires React - For component functionality and hooks
 * @requires api - For tRPC mutation calls
 * @requires Button, Spinner - For UI components
 */

"use client";

import React, { useState, useCallback } from "react";
import { api } from "~/components/providers/TRPCProvider";
import { Button } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";

/**
 * Upload states for UI management
 */
type UploadState = "idle" | "files-selected" | "uploading" | "success" | "error";

/**
 * Upload progress tracking for individual files
 */
interface FileUploadProgress {
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  caseId?: string;
  error?: string;
}

/**
 * Props interface for FileUploader component
 */
interface FileUploaderProps {
  onUploadSuccess?: (caseIds: string[]) => void;
  onUploadError?: (error: string) => void;
}

/**
 * File uploader component with drag-and-drop functionality
 * Supports markdown file uploads for medical record parsing
 * 
 * @param onUploadSuccess - Callback fired when upload succeeds
 * @param onUploadError - Callback fired when upload fails
 * @returns JSX.Element
 */
export function FileUploader({ onUploadSuccess, onUploadError }: FileUploaderProps) {
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [selectedFiles, setSelectedFiles] = useState<FileUploadProgress[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // tRPC mutation for uploading and parsing files
  const uploadMutation = api.case.uploadAndParse.useMutation({
    onSuccess: (data) => {
      setUploadState("success");
      onUploadSuccess?.(data.caseId);
    },
    onError: (error) => {
      setUploadState("error");
      setErrorMessage(error.message);
      onUploadError?.(error.message);
    },
  });

  /**
   * Validates if the uploaded file is acceptable
   * 
   * @param file - The file to validate
   * @returns Boolean indicating if file is valid
   */
  const validateFile = useCallback((file: File): boolean => {
    // Check file type (markdown files)
    const validTypes = [".md", ".markdown", ".txt"];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf("."));
    
    if (!validTypes.includes(fileExtension)) {
      setErrorMessage("Please upload a markdown (.md) or text (.txt) file");
      setUploadState("error");
      return false;
    }

    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setErrorMessage("File size must be less than 5MB");
      setUploadState("error");
      return false;
    }

    return true;
  }, []);

  /**
   * Handles file selection from input or drop
   * 
   * @param file - The selected file
   */
  const handleFileSelect = useCallback((file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
      setUploadState("file-selected");
      setErrorMessage("");
    }
  }, [validateFile]);

  /**
   * Handles drag over events
   */
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  /**
   * Handles drag leave events
   */
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  /**
   * Handles file drop events
   */
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  /**
   * Handles traditional file input change
   */
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  /**
   * Processes the selected file by reading content and calling API
   */
  const handleUpload = useCallback(async () => {
    if (!selectedFile) return;

    setUploadState("uploading");
    
    try {
      // Read file content
      const content = await selectedFile.text();
      
      // Call tRPC mutation
      await uploadMutation.mutateAsync({
        content,
        fileName: selectedFile.name,
      });
    } catch (error) {
      // Error handling is done in the mutation callbacks
      console.error("Upload error:", error);
    }
  }, [selectedFile, uploadMutation]);

  /**
   * Resets the uploader to initial state
   */
  const handleReset = useCallback(() => {
    setUploadState("idle");
    setSelectedFile(null);
    setErrorMessage("");
    setDragActive(false);
  }, []);

  /**
   * Gets the appropriate CSS classes for the drop zone
   */
  const getDropZoneClasses = (): string => {
    const baseClasses = "border-2 border-dashed rounded-lg p-8 text-center transition-colors";
    
    if (uploadState === "error") {
      return `${baseClasses} border-red-300 bg-red-50`;
    }
    
    if (dragActive) {
      return `${baseClasses} border-primary bg-primary/10`;
    }
    
    return `${baseClasses} border-primary/20 bg-primary/5 hover:border-primary hover:bg-primary/10`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Drop Zone */}
      <div
        className={getDropZoneClasses()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {uploadState === "uploading" && (
          <div className="flex flex-col items-center gap-4">
            <Spinner size="lg" />
            <p className="text-text-primary font-medium">Processing medical record...</p>
            <p className="text-text-secondary text-sm">
              AI is extracting and structuring the data
            </p>
          </div>
        )}

        {uploadState === "success" && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-primary font-medium">Upload successful!</p>
            <p className="text-text-secondary text-sm">
              Medical record has been parsed and stored
            </p>
            <Button variant="secondary" onClick={handleReset}>
              Upload Another File
            </Button>
          </div>
        )}

        {uploadState === "error" && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-red-600 font-medium">Upload failed</p>
            <p className="text-red-500 text-sm">{errorMessage}</p>
            <Button variant="secondary" onClick={handleReset}>
              Try Again
            </Button>
          </div>
        )}

        {(uploadState === "idle" || uploadState === "file-selected") && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            
            {uploadState === "idle" && (
              <>
                <p className="text-text-primary font-medium">
                  Drag and drop your medical record here
                </p>
                <p className="text-text-secondary text-sm">
                  or click to browse files
                </p>
                <p className="text-text-secondary text-xs">
                  Supports .md, .markdown, and .txt files (max 5MB)
                </p>
              </>
            )}

            {uploadState === "file-selected" && selectedFile && (
              <>
                <p className="text-text-primary font-medium">File selected:</p>
                <p className="text-text-secondary text-sm">{selectedFile.name}</p>
                <p className="text-text-secondary text-xs">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </>
            )}

            {/* Hidden file input */}
            <input
              type="file"
              accept=".md,.markdown,.txt"
              onChange={handleInputChange}
              className="hidden"
              id="file-input"
            />
            
            <div className="flex gap-3">
              <label htmlFor="file-input" className="cursor-pointer">
                <span className="inline-flex items-center justify-center gap-2 px-4 py-2 text-base rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-surface border border-border text-text-primary hover:bg-border focus:ring-primary">
                  Browse Files
                </span>
              </label>
              
              {uploadState === "file-selected" && (
                <Button 
                  variant="primary" 
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                >
                  Upload & Parse
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
