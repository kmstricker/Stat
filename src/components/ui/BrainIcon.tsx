/**
 * @file Brain icon component for Stat branding
 * @description Custom SVG icon of a brain representing AI-powered intelligence.
 * Used in the application header for clean, professional branding.
 * @requires React - For component functionality
 */

import React from "react";

/**
 * Props interface for BrainIcon component
 */
interface BrainIconProps {
  className?: string;
  size?: number;
}

/**
 * Brain icon component representing AI intelligence
 * Clean, minimalistic brain design with neural folds and hemispheres
 * 
 * @param className - Additional CSS classes
 * @param size - Icon size in pixels (default: 24)
 * @returns JSX.Element
 */
export function BrainIcon({ className = "", size = 24 }: BrainIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
    >
      {/* Main brain outline */}
      <path
        d="M50 15 C35 15 25 25 22 35 C20 40 20 45 22 50 C25 60 30 68 40 75 C45 78 50 80 50 85 C50 80 55 78 60 75 C70 68 75 60 78 50 C80 45 80 40 78 35 C75 25 65 15 50 15 Z"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Central division between hemispheres */}
      <path
        d="M50 15 C50 25 50 35 50 45 C50 55 50 65 50 75 C50 80 50 85 50 85"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Left hemisphere folds */}
      <path
        d="M30 30 C35 32 40 30 45 32 M28 40 C33 42 38 40 45 42 M30 50 C35 52 40 50 45 52 M32 60 C37 62 42 60 47 62"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Right hemisphere folds */}
      <path
        d="M55 32 C60 30 65 32 70 30 M55 42 C62 40 67 42 72 40 M55 52 C60 50 65 52 70 50 M53 62 C58 60 63 62 68 60"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Brain stem */}
      <path
        d="M45 80 C47 82 50 83 50 85 C50 83 53 82 55 80"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
