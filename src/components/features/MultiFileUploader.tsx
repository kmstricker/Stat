/**
 * @file Multi-file upload component with drag-and-drop functionality
 * @description Handles multiple medical record file uploads simultaneously with drag-and-drop interface,
 * file validation, and integration with the AI parsing service via tRPC.
 * @requires React - For component functionality and hooks
 * @requires api - For tRPC mutation calls
 * @requires Button, Spinner - For UI components
 */

"use client";

import React, { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { api } from "~/components/providers/TRPCProvider";
import { PrimaryButton, SecondaryButton } from "~/components/ui/Button";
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
 * Props interface for MultiFileUploader component
 */
interface MultiFileUploaderProps {
  onUploadSuccess?: (caseIds: string[]) => void;
  onUploadError?: (error: string) => void;
}

/**
 * Multi-file uploader component with drag-and-drop functionality
 * Supports multiple markdown file uploads for medical record parsing
 * 
 * @param onUploadSuccess - Callback fired when all uploads succeed
 * @param onUploadError - Callback fired when any upload fails
 * @returns JSX.Element
 */
export function MultiFileUploader({ onUploadSuccess, onUploadError }: MultiFileUploaderProps) {
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [selectedFiles, setSelectedFiles] = useState<FileUploadProgress[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // tRPC mutation for uploading and parsing files
  const uploadMutation = api.case.uploadAndParse.useMutation();

  /**
   * Validates file type and size
   * @param file - File to validate
   * @returns boolean indicating if file is valid
   */
  const validateFile = (file: File): boolean => {
    const allowedTypes = [".md", ".txt"];
    const maxSize = 10 * 1024 * 1024; // 10MB

    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!allowedTypes.includes(fileExtension)) {
      setErrorMessage(`Invalid file type. Please upload ${allowedTypes.join(", ")} files only.`);
      return false;
    }

    if (file.size > maxSize) {
      setErrorMessage("File size too large. Maximum size is 10MB.");
      return false;
    }

    return true;
  };

  /**
   * Processes selected files and adds them to the upload queue
   * @param files - FileList or File array to process
   */
  const processFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles: FileUploadProgress[] = [];

    for (const file of fileArray) {
      if (validateFile(file)) {
        validFiles.push({
          file,
          status: "pending",
        });
      }
    }

    if (validFiles.length > 0) {
      setSelectedFiles(validFiles);
      setUploadState("files-selected");
      setErrorMessage("");
    }
  };

  /**
   * Handles file input change
   * @param event - Change event from file input
   */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  };

  /**
   * Handles drag events
   */
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  /**
   * Handles file drop
   * @param e - Drop event
   */
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  }, []);

  /**
   * Uploads all selected files sequentially
   */
  const handleUploadAll = async () => {
    if (selectedFiles.length === 0) return;

    setUploadState("uploading");
    const successfulUploads: string[] = [];
    const updatedFiles = [...selectedFiles];

    for (let i = 0; i < updatedFiles.length; i++) {
      const fileProgress = updatedFiles[i];
      
      try {
        // Update file status to uploading
        updatedFiles[i] = { ...fileProgress, status: "uploading" };
        setSelectedFiles([...updatedFiles]);

        // Read file content
        const content = await readFileContent(fileProgress.file);
        
        // Upload via tRPC
        const result = await uploadMutation.mutateAsync({
          content,
          fileName: fileProgress.file.name,
        });

        // Debug logging for upload result
        console.log("Upload result for", fileProgress.file.name, ":", result);

        // Update file status to success
        updatedFiles[i] = { 
          ...fileProgress, 
          status: "success", 
          caseId: result.caseId 
        };
        setSelectedFiles([...updatedFiles]);
        successfulUploads.push(result.caseId);

      } catch (error) {
        // Update file status to error
        const errorMessage = error instanceof Error ? error.message : "Upload failed";
        updatedFiles[i] = { 
          ...fileProgress, 
          status: "error", 
          error: errorMessage 
        };
        setSelectedFiles([...updatedFiles]);
        onUploadError?.(errorMessage);
      }
    }

    if (successfulUploads.length === selectedFiles.length) {
      setUploadState("success");
      onUploadSuccess?.(successfulUploads);
    } else {
      setUploadState("error");
    }
  };

  /**
   * Reads file content as text
   * @param file - File to read
   * @returns Promise<string> File content
   */
  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });
  };

  /**
   * Resets the uploader to initial state
   */
  const handleReset = () => {
    setSelectedFiles([]);
    setUploadState("idle");
    setErrorMessage("");
    setDragActive(false);
  };

  /**
   * Removes a file from the upload queue
   * @param index - Index of file to remove
   */
  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    if (newFiles.length === 0) {
      setUploadState("idle");
    }
  };

  /**
   * Gets the appropriate CSS classes for the drop zone
   */
  const getDropZoneClasses = (): string => {
    const baseClasses = "border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ease-in-out";
    
    if (uploadState === "error") {
      return `${baseClasses} border-red-300 bg-red-50`;
    }
    
    if (dragActive) {
      return `${baseClasses} border-primary bg-primary/10 scale-105 shadow-lg`;
    }
    
    return `${baseClasses} border-primary/20 bg-primary/5 hover:border-primary hover:bg-primary/10 hover:scale-102`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Drop Zone */}
      {uploadState === "idle" || uploadState === "files-selected" ? (
        <div
          className={getDropZoneClasses()}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            multiple
            accept=".md,.txt"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
            aria-label="Upload medical record files"
          />
          
          <div className="space-y-4">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            
            <div>
              <p className="text-text-secondary mb-4">
                Drag and drop multiple files here, or click to select files
              </p>
              <label
                htmlFor="file-upload"
                className="inline-flex items-center px-4 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition-colors cursor-pointer"
              >
                Select Files
              </label>
            </div>
            
            <p className="text-sm text-text-secondary">
              Supported formats: .md, .txt (Max 10MB each)
            </p>
          </div>
        </div>
      ) : null}

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{errorMessage}</p>
        </div>
      )}

      {/* File List */}
      {selectedFiles.length > 0 && (
        <div className="mt-6 space-y-4">
          <h4 className="text-lg font-semibold text-text-primary">
            Selected Files ({selectedFiles.length})
          </h4>
          
          <div className="space-y-2">
            {selectedFiles.map((fileProgress, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-surface rounded-lg border border-border"
              >
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {fileProgress.status === "pending" && (
                      <div className="w-5 h-5 bg-gray-200 rounded-full"></div>
                    )}
                    {fileProgress.status === "uploading" && (
                      <Spinner size="sm" />
                    )}
                    {fileProgress.status === "success" && (
                      <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    {fileProgress.status === "error" && (
                      <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {fileProgress.file.name}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {(fileProgress.file.size / 1024).toFixed(1)} KB
                    </p>
                    {fileProgress.error && (
                      <p className="text-xs text-red-600 mt-1">
                        {fileProgress.error}
                      </p>
                    )}
                  </div>
                </div>
                
                {fileProgress.status === "pending" && (
                  <button
                    onClick={() => removeFile(index)}
                    className="text-text-secondary hover:text-red-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4">
            <SecondaryButton onClick={handleReset}>
              Clear All
            </SecondaryButton>
            
            <PrimaryButton
              onClick={handleUploadAll}
              disabled={uploadState === "uploading" || selectedFiles.length === 0}
            >
              {uploadState === "uploading" ? (
                <>
                  <Spinner size="sm" />
                  Uploading...
                </>
              ) : (
                `Upload ${selectedFiles.length} File${selectedFiles.length !== 1 ? 's' : ''}`
              )}
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* Success State */}
      {uploadState === "success" && (
        <div className="mt-6 p-6 bg-primary/10 border-2 border-primary rounded-lg text-center">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-primary font-medium mb-2">All files uploaded successfully!</p>
          <p className="text-text-secondary text-sm mb-4">
            {selectedFiles.length} medical record{selectedFiles.length !== 1 ? 's' : ''} processed and stored
          </p>
          <SecondaryButton onClick={handleReset}>
            Upload More Files
          </SecondaryButton>
        </div>
      )}
    </div>
  );
}
