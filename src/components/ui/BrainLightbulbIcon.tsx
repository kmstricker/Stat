/**
 * @file Brain-Lightbulb icon component for Stat branding
 * @description Custom SVG icon combining a brain (left half) and lightbulb (right half)
 * to represent AI-powered intelligence. Used throughout the application for branding.
 * @requires React - For component functionality
 */

import React from "react";

/**
 * Props interface for BrainLightbulbIcon component
 */
interface BrainLightbulbIconProps {
  className?: string;
  size?: number;
}

/**
 * Brain-Lightbulb icon component representing AI intelligence
 * Left half shows brain hemisphere, right half shows lightbulb filament
 * 
 * @param className - Additional CSS classes
 * @param size - Icon size in pixels (default: 24)
 * @returns JSX.Element
 */
export function BrainLightbulbIcon({ className = "", size = 24 }: BrainLightbulbIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
    >
      {/* Lightbulb outline (right half) */}
      <path
        d="M50 10 C65 10 75 25 75 40 C75 50 70 58 65 62 L65 75 L55 75 L55 62 C50 58 50 50 50 40 L50 10 Z"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
      />
      
      {/* Lightbulb filament (right half) */}
      <path
        d="M55 25 L65 35 M60 20 L70 30 M55 35 L65 25"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Lightbulb base (right half) */}
      <rect
        x="55"
        y="75"
        width="10"
        height="8"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        rx="1"
      />
      
      {/* Brain outline (left half) */}
      <path
        d="M50 15 C40 15 32 22 30 32 C28 35 28 38 30 42 C32 50 35 55 40 60 C45 65 50 68 50 75"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Brain folds/wrinkles (left half) */}
      <path
        d="M35 25 C38 28 42 26 45 28 M32 35 C35 38 40 36 45 38 M35 45 C38 48 42 46 47 48 M38 55 C41 58 45 56 48 58"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Central dividing line */}
      <line
        x1="50"
        y1="10"
        x2="50"
        y2="83"
        stroke="currentColor"
        strokeWidth="2"
      />
      
      {/* Radiating lines (innovation/ideas) */}
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="20" y1="20" x2="25" y2="25" />
        <line x1="15" y1="35" x2="20" y2="35" />
        <line x1="20" y1="50" x2="25" y2="45" />
        <line x1="75" y1="25" x2="80" y2="20" />
        <line x1="80" y1="35" x2="85" y2="35" />
        <line x1="75" y1="45" x2="80" y2="50" />
        <line x1="45" y1="5" x2="50" y2="0" />
        <line x1="55" y1="5" x2="50" y2="0" />
      </g>
    </svg>
  );
}
