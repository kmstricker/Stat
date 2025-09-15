/**
 * @file Primary and secondary button components
 * @description Reusable button components following the Stat application design system.
 * Provides consistent styling and behavior across the application.
 * @requires React - For component functionality
 * @requires clsx - For conditional class names
 */

import React from "react";
import { type ButtonHTMLAttributes } from "react";

/**
 * Button variant types for styling
 */
type ButtonVariant = "primary" | "secondary";

/**
 * Button size options
 */
type ButtonSize = "sm" | "md" | "lg";

/**
 * Props interface for Button component
 */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: React.ReactNode;
}

/**
 * Gets CSS classes for button variants
 * 
 * @param variant - The button variant (primary/secondary)
 * @param disabled - Whether the button is disabled
 * @returns String of CSS classes
 */
function getVariantClasses(variant: ButtonVariant, disabled: boolean): string {
  const baseClasses = "font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  if (disabled) {
    return `${baseClasses} bg-border text-text-secondary cursor-not-allowed`;
  }

  switch (variant) {
    case "primary":
      return `${baseClasses} bg-primary text-white hover:opacity-90 focus:ring-primary`;
    case "secondary":
      return `${baseClasses} bg-surface border border-border text-text-primary hover:bg-border focus:ring-primary`;
    default:
      return baseClasses;
  }
}

/**
 * Gets CSS classes for button sizes
 * 
 * @param size - The button size (sm/md/lg)
 * @returns String of CSS classes
 */
function getSizeClasses(size: ButtonSize): string {
  switch (size) {
    case "sm":
      return "px-3 py-1.5 text-sm rounded";
    case "md":
      return "px-4 py-2 text-base rounded-lg";
    case "lg":
      return "px-6 py-3 text-lg rounded-lg";
    default:
      return "px-4 py-2 text-base rounded-lg";
  }
}

/**
 * Reusable Button component with consistent styling
 * 
 * @param variant - Button style variant (default: "primary")
 * @param size - Button size (default: "md")
 * @param isLoading - Shows loading state when true
 * @param disabled - Disables the button when true
 * @param children - Button content
 * @param className - Additional CSS classes
 * @param props - Additional button HTML attributes
 * @returns JSX.Element
 */
export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;
  
  const buttonClasses = [
    getVariantClasses(variant, isDisabled),
    getSizeClasses(size),
    "flex items-center justify-center gap-2",
    className,
  ].join(" ");

  return (
    <button
      className={buttonClasses}
      disabled={isDisabled}
      {...props}
    >
      {isLoading && (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

/**
 * Primary button component (shorthand for variant="primary")
 * 
 * @param props - Button props excluding variant
 * @returns JSX.Element
 */
export function PrimaryButton(props: Omit<ButtonProps, "variant">) {
  return <Button variant="primary" {...props} />;
}

/**
 * Secondary button component (shorthand for variant="secondary")
 * 
 * @param props - Button props excluding variant
 * @returns JSX.Element
 */
export function SecondaryButton(props: Omit<ButtonProps, "variant">) {
  return <Button variant="secondary" {...props} />;
}
