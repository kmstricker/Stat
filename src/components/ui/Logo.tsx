/**
 * @file Logo component for the Stat application
 * @description Displays the Stat logo with consistent sizing and styling.
 * Uses the brain-lightbulb icon representing AI-powered veterinary analytics.
 * @requires React - For component functionality
 * @requires Next.js Image - For optimized image loading
 */

import React from "react";
import Image from "next/image";

/**
 * Props interface for Logo component
 */
interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

/**
 * Logo component with consistent sizing options
 * 
 * @param size - Size variant (sm: 24px, md: 32px, lg: 48px, xl: 64px)
 * @param className - Additional CSS classes
 * @returns JSX.Element
 */
export function Logo({ size = "md", className = "" }: LogoProps) {
  const sizeMap = {
    sm: 24,
    md: 32,
    lg: 48,
    xl: 64,
  };

  const pixelSize = sizeMap[size];

  return (
    <Image
      src="/logo2.png"
      alt="Stat - AI-powered veterinary data analysis"
      width={pixelSize}
      height={pixelSize}
      className={`${className}`}
      priority
    />
  );
}
