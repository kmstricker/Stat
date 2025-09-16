/**
 * @file Logging service for application monitoring and error tracking
 * @description Provides centralized logging functionality with different log levels
 * and structured logging for production monitoring. Focuses on tracking AI API calls,
 * database operations, and user actions.
 * @requires env - For environment configuration
 */

import { env } from "~/env";

/**
 * Log levels for categorizing log entries
 */
export type LogLevel = "debug" | "info" | "warn" | "error";

/**
 * Structured log entry interface
 */
interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  userId?: string;
  metadata?: Record<string, any>;
  error?: Error;
}

/**
 * Logging service class for centralized application logging
 */
class LoggingService {
  private isDevelopment = env.NODE_ENV === "development";

  /**
   * Creates a structured log entry
   * @param level - Log level
   * @param message - Log message
   * @param context - Context identifier (e.g., "AI_API", "DATABASE")
   * @param metadata - Additional structured data
   * @param userId - User ID if available
   * @param error - Error object if applicable
   */
  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: string,
    metadata?: Record<string, any>,
    userId?: string,
    error?: Error
  ): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      userId,
      metadata,
      error,
    };
  }

  /**
   * Outputs log entry to console (development) or external service (production)
   * @param entry - Structured log entry
   */
  private output(entry: LogEntry): void {
    if (this.isDevelopment) {
      // Development: Pretty console output
      const prefix = `[${entry.timestamp}] ${entry.level.toUpperCase()}`;
      const contextStr = entry.context ? ` [${entry.context}]` : "";
      const userStr = entry.userId ? ` [User: ${entry.userId}]` : "";
      
      console.log(`${prefix}${contextStr}${userStr}: ${entry.message}`);
      
      if (entry.metadata) {
        console.log("Metadata:", entry.metadata);
      }
      
      if (entry.error) {
        console.error("Error:", entry.error);
      }
    } else {
      // Production: JSON output for log aggregation services
      console.log(JSON.stringify(entry));
      
      // TODO: In a real production environment, you would send logs to:
      // - Logtail: https://logtail.com/
      // - Axiom: https://axiom.co/
      // - DataDog: https://www.datadoghq.com/
      // - New Relic: https://newrelic.com/
      // Example:
      // await this.sendToExternalService(entry);
    }
  }

  /**
   * Logs debug information (development only)
   * @param message - Debug message
   * @param context - Context identifier
   * @param metadata - Additional data
   * @param userId - User ID
   */
  debug(
    message: string,
    context?: string,
    metadata?: Record<string, any>,
    userId?: string
  ): void {
    if (this.isDevelopment) {
      const entry = this.createLogEntry("debug", message, context, metadata, userId);
      this.output(entry);
    }
  }

  /**
   * Logs informational messages
   * @param message - Info message
   * @param context - Context identifier
   * @param metadata - Additional data
   * @param userId - User ID
   */
  info(
    message: string,
    context?: string,
    metadata?: Record<string, any>,
    userId?: string
  ): void {
    const entry = this.createLogEntry("info", message, context, metadata, userId);
    this.output(entry);
  }

  /**
   * Logs warning messages
   * @param message - Warning message
   * @param context - Context identifier
   * @param metadata - Additional data
   * @param userId - User ID
   */
  warn(
    message: string,
    context?: string,
    metadata?: Record<string, any>,
    userId?: string
  ): void {
    const entry = this.createLogEntry("warn", message, context, metadata, userId);
    this.output(entry);
  }

  /**
   * Logs error messages
   * @param message - Error message
   * @param context - Context identifier
   * @param error - Error object
   * @param metadata - Additional data
   * @param userId - User ID
   */
  error(
    message: string,
    context?: string,
    error?: Error,
    metadata?: Record<string, any>,
    userId?: string
  ): void {
    const entry = this.createLogEntry("error", message, context, metadata, userId, error);
    this.output(entry);
  }

  /**
   * Logs AI API call attempts and results
   * @param operation - AI operation type (e.g., "PARSE_MEDICAL_RECORD", "GENERATE_PAPER")
   * @param success - Whether the operation succeeded
   * @param duration - Operation duration in milliseconds
   * @param metadata - Additional context (token usage, model used, etc.)
   * @param userId - User ID
   * @param error - Error if operation failed
   */
  logAIOperation(
    operation: string,
    success: boolean,
    duration: number,
    metadata?: Record<string, any>,
    userId?: string,
    error?: Error
  ): void {
    const level: LogLevel = success ? "info" : "error";
    const message = `AI operation ${operation} ${success ? "succeeded" : "failed"} in ${duration}ms`;
    
    const entry = this.createLogEntry(level, message, "AI_API", {
      operation,
      success,
      duration,
      ...metadata,
    }, userId, error);
    
    this.output(entry);
  }

  /**
   * Logs database operations for monitoring
   * @param operation - Database operation (e.g., "CREATE_CASE", "FIND_CORRELATIONS")
   * @param success - Whether the operation succeeded
   * @param duration - Operation duration in milliseconds
   * @param metadata - Additional context
   * @param userId - User ID
   * @param error - Error if operation failed
   */
  logDatabaseOperation(
    operation: string,
    success: boolean,
    duration: number,
    metadata?: Record<string, any>,
    userId?: string,
    error?: Error
  ): void {
    const level: LogLevel = success ? "debug" : "error";
    const message = `Database operation ${operation} ${success ? "succeeded" : "failed"} in ${duration}ms`;
    
    const entry = this.createLogEntry(level, message, "DATABASE", {
      operation,
      success,
      duration,
      ...metadata,
    }, userId, error);
    
    this.output(entry);
  }

  /**
   * Logs user actions for analytics and debugging
   * @param action - User action (e.g., "UPLOAD_FILE", "EXPORT_SHEET", "GENERATE_PAPER")
   * @param userId - User ID
   * @param metadata - Additional context
   */
  logUserAction(
    action: string,
    userId?: string,
    metadata?: Record<string, any>
  ): void {
    const message = `User action: ${action}`;
    
    const entry = this.createLogEntry("info", message, "USER_ACTION", {
      action,
      ...metadata,
    }, userId);
    
    this.output(entry);
  }
}

// Export singleton instance
export const logger = new LoggingService();
