/**
 * @file Loading spinner component
 * @description A reusable spinner component for indicating loading states
 * throughout the Stat application. Provides consistent loading UX.
 * @requires React - For component functionality
 */

import React from "react";

/**
 * Spinner size options
 */
type SpinnerSize = "sm" | "md" | "lg";

/**
 * Props interface for Spinner component
 */
interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
  color?: "primary" | "white" | "muted";
}

/**
 * Gets CSS classes for spinner sizes
 * 
 * @param size - The spinner size
 * @returns String of CSS classes for dimensions
 */
function getSizeClasses(size: SpinnerSize): string {
  switch (size) {
    case "sm":
      return "h-4 w-4 border-2";
    case "md":
      return "h-6 w-6 border-2";
    case "lg":
      return "h-8 w-8 border-3";
    default:
      return "h-6 w-6 border-2";
  }
}

/**
 * Gets CSS classes for spinner colors
 * 
 * @param color - The spinner color theme
 * @returns String of CSS classes for colors
 */
function getColorClasses(color: SpinnerProps["color"]): string {
  switch (color) {
    case "primary":
      return "border-primary border-t-transparent";
    case "white":
      return "border-white border-t-transparent";
    case "muted":
      return "border-text-secondary border-t-transparent";
    default:
      return "border-primary border-t-transparent";
  }
}

/**
 * Loading spinner component with customizable size and color
 * 
 * @param size - Spinner size (default: "md")
 * @param color - Spinner color theme (default: "primary")
 * @param className - Additional CSS classes
 * @returns JSX.Element
 */
export function Spinner({ 
  size = "md", 
  color = "primary", 
  className = "" 
}: SpinnerProps) {
  const spinnerClasses = [
    "animate-spin rounded-full",
    getSizeClasses(size),
    getColorClasses(color),
    className,
  ].join(" ");

  return (
    <div 
      className={spinnerClasses}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}
