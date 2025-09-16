/**
 * @file TextArea component for multi-line text input
 * @description Styled textarea component following the application's design system.
 * Features consistent styling, proper focus states, and flexible sizing options.
 * @requires React - For component functionality
 */

import React from "react";

/**
 * Props interface for TextArea component
 */
interface TextAreaProps {
  id?: string;
  name?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  rows?: number;
  className?: string;
  label?: string;
  error?: string;
  maxLength?: number;
}

/**
 * TextArea component with consistent styling
 * Provides multi-line text input with proper focus states and validation
 * 
 * @param id - Unique identifier for the textarea
 * @param name - Name attribute for form submission
 * @param value - Current value of the textarea
 * @param onChange - Callback when value changes
 * @param placeholder - Placeholder text
 * @param disabled - Whether textarea is disabled
 * @param required - Whether textarea is required
 * @param rows - Number of visible text lines
 * @param className - Additional CSS classes
 * @param label - Optional label text
 * @param error - Error message to display
 * @param maxLength - Maximum character length
 * @returns JSX.Element
 */
export function TextArea({
  id,
  name,
  value,
  onChange,
  placeholder,
  disabled = false,
  required = false,
  rows = 4,
  className = "",
  label,
  error,
  maxLength,
}: TextAreaProps) {
  /**
   * Gets the appropriate CSS classes for the textarea
   */
  const getTextAreaClasses = (): string => {
    const baseClasses = `
      w-full px-4 py-3 rounded-lg border transition-colors resize-vertical
      focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
      placeholder:text-text-secondary
    `;

    if (error) {
      return `${baseClasses} border-red-300 bg-red-50 text-red-900 placeholder:text-red-400`;
    }

    if (disabled) {
      return `${baseClasses} border-border bg-gray-50 text-text-secondary cursor-not-allowed`;
    }

    return `${baseClasses} border-border bg-white text-text-primary hover:border-primary/50`;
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

      {/* TextArea */}
      <div className="relative">
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          rows={rows}
          maxLength={maxLength}
          className={getTextAreaClasses()}
        />

        {/* Character count */}
        {maxLength && value && (
          <div className="absolute bottom-2 right-2 text-xs text-text-secondary bg-white px-2 py-1 rounded">
            {value.length}/{maxLength}
          </div>
        )}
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

      {/* Helper text for character limit */}
      {maxLength && !error && (
        <p className="text-xs text-text-secondary">
          Maximum {maxLength} characters
        </p>
      )}
    </div>
  );
}
