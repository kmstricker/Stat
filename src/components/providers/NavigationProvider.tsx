/**
 * @file Navigation provider for managing persistent navigation state.
 * @description Provides context for tracking which navigation links should be available
 * across the application. Maintains state until a new project is created.
 * @requires React - For context and state management
 * @requires createContext, useContext, useState, useEffect - React hooks and context API
 */

"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

interface NavigationState {
  hasCases: boolean;
  hasStats: boolean;
  hasPaper: boolean;
  currentPaperId?: string;
}

interface NavigationContextType {
  navigationState: NavigationState;
  updateNavigation: (updates: Partial<NavigationState>) => void;
  resetNavigation: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

const INITIAL_STATE: NavigationState = {
  hasCases: false,
  hasStats: false,
  hasPaper: false,
  currentPaperId: undefined,
};

const STORAGE_KEY = "stat-navigation-state";

/**
 * Navigation provider component
 * Manages persistent navigation state across page transitions
 */
export function NavigationProvider({ children }: { children: ReactNode }) {
  const [navigationState, setNavigationState] = useState<NavigationState>(INITIAL_STATE);

  // Load navigation state from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedState = JSON.parse(stored) as NavigationState;
        setNavigationState(parsedState);
      }
    } catch (error) {
      console.warn("Failed to load navigation state from localStorage:", error);
    }
  }, []);

  // Save navigation state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(navigationState));
    } catch (error) {
      console.warn("Failed to save navigation state to localStorage:", error);
    }
  }, [navigationState]);

  /**
   * Updates the navigation state with partial updates
   * Memoized to prevent infinite re-renders
   */
  const updateNavigation = useCallback((updates: Partial<NavigationState>) => {
    setNavigationState(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * Resets navigation state (for new project creation)
   * Memoized to prevent infinite re-renders
   */
  const resetNavigation = useCallback(() => {
    setNavigationState(INITIAL_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("Failed to clear navigation state from localStorage:", error);
    }
  }, []);

  const value: NavigationContextType = {
    navigationState,
    updateNavigation,
    resetNavigation,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

/**
 * Hook to use navigation context
 * @returns NavigationContextType
 * @throws Error if used outside NavigationProvider
 */
export function useNavigation(): NavigationContextType {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }
  return context;
}
