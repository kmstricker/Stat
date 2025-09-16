/**
 * @file Dropdown component for select input
 * @description Styled dropdown/select component following the application's design system.
 * Features consistent styling, proper focus states, and flexible option handling.
 * @requires React - For component functionality
 */

import React from "react";

/**
 * Option interface for dropdown items
 */
interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Props interface for Dropdown component
 */
interface DropdownProps {
  id?: string;
  name?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  options: DropdownOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  label?: string;
  error?: string;
}

/**
 * Dropdown component with consistent styling
 * Provides select input with proper focus states and validation
 * 
 * @param id - Unique identifier for the select
 * @param name - Name attribute for form submission
 * @param value - Current selected value
 * @param onChange - Callback when selection changes
 * @param options - Array of selectable options
 * @param placeholder - Placeholder text for empty state
 * @param disabled - Whether dropdown is disabled
 * @param required - Whether selection is required
 * @param className - Additional CSS classes
 * @param label - Optional label text
 * @param error - Error message to display
 * @returns JSX.Element
 */
export function Dropdown({
  id,
  name,
  value,
  onChange,
  options,
  placeholder = "Select an option",
  disabled = false,
  required = false,
  className = "",
  label,
  error,
}: DropdownProps) {
  /**
   * Gets the appropriate CSS classes for the select
   */
  const getSelectClasses = (): string => {
    const baseClasses = `
      w-full px-4 py-3 rounded-lg border transition-colors appearance-none
      focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
      bg-white cursor-pointer
    `;

    if (error) {
      return `${baseClasses} border-red-300 bg-red-50 text-red-900`;
    }

    if (disabled) {
      return `${baseClasses} border-border bg-gray-50 text-text-secondary cursor-not-allowed`;
    }

    return `${baseClasses} border-border text-text-primary hover:border-primary/50`;
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Label */}
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-text-primary"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Select wrapper for custom arrow */}
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={getSelectClasses()}
        >
          {/* Placeholder option */}
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {/* Options */}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>

        {/* Custom dropdown arrow */}
        <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
          <svg
            className={`w-5 h-5 ${error ? 'text-red-400' : disabled ? 'text-text-secondary' : 'text-text-secondary'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
