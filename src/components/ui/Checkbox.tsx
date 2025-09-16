/**
 * @file Custom checkbox component for Stat application
 * @description Styled checkbox component following the application's design system.
 * Features teal accent colors and smooth animations for better user experience.
 * @requires React - For component functionality
 */

import React from "react";

/**
 * Props interface for Checkbox component
 */
interface CheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Custom checkbox component with teal accent styling
 * Provides accessible checkbox input with label support
 * 
 * @param id - Unique identifier for the checkbox
 * @param checked - Current checked state
 * @param onChange - Callback when checked state changes
 * @param label - Optional label text
 * @param disabled - Whether checkbox is disabled
 * @param className - Additional CSS classes
 * @returns JSX.Element
 */
export function Checkbox({
  id,
  checked,
  onChange,
  label,
  disabled = false,
  className = "",
}: CheckboxProps) {
  /**
   * Handles checkbox state change
   * @param event - Change event from input element
   */
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.checked);
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
        />
        <label
          htmlFor={id}
          className={`
            flex items-center justify-center w-5 h-5 border-2 rounded cursor-pointer transition-all duration-200
            ${checked
              ? "bg-primary border-primary"
              : "bg-white border-border hover:border-primary"
            }
            ${disabled
              ? "opacity-50 cursor-not-allowed"
              : "hover:shadow-sm"
            }
          `}
        >
          {checked && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </label>
      </div>
      
      {label && (
        <label
          htmlFor={id}
          className={`
            text-sm cursor-pointer select-none
            ${disabled
              ? "text-text-secondary opacity-50 cursor-not-allowed"
              : "text-text-primary hover:text-primary"
            }
          `}
        >
          {label}
        </label>
      )}
    </div>
  );
}
