/**
 * @file Environment variable security utilities
 * @description Validates and secures environment variables for production deployment
 * @requires Node.js crypto module for secure operations
 */

import { env } from "~/env.js";

/**
 * Security validation for environment variables
 */
export const envSecurity = {
  /**
   * Validate that all required environment variables are present and secure
   */
  validateRequired(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check database URL
    if (!env.DATABASE_URL) {
      errors.push("DATABASE_URL is required");
    } else if (env.DATABASE_URL.includes("localhost") && process.env.NODE_ENV === "production") {
      errors.push("DATABASE_URL should not use localhost in production");
    }

    // Check NextAuth secret
    if (!env.NEXTAUTH_SECRET) {
      errors.push("NEXTAUTH_SECRET is required");
    } else if (env.NEXTAUTH_SECRET.length < 32) {
      errors.push("NEXTAUTH_SECRET should be at least 32 characters long");
    }

    // Check Google Gemini API key
    if (!env.GOOGLE_GEMINI_API_KEY) {
      errors.push("GOOGLE_GEMINI_API_KEY is required");
    } else if (env.GOOGLE_GEMINI_API_KEY.length < 20) {
      errors.push("GOOGLE_GEMINI_API_KEY appears to be invalid (too short)");
    }

    // Check Google OAuth credentials
    if (!env.GOOGLE_CLIENT_ID) {
      errors.push("GOOGLE_CLIENT_ID is required");
    }
    if (!env.GOOGLE_CLIENT_SECRET) {
      errors.push("GOOGLE_CLIENT_SECRET is required");
    } else if (env.GOOGLE_CLIENT_SECRET.length < 20) {
      errors.push("GOOGLE_CLIENT_SECRET appears to be invalid (too short)");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  /**
   * Check for common security misconfigurations
   */
  validateSecurity(): { secure: boolean; warnings: string[] } {
    const warnings: string[] = [];

    // Check for development values in production
    if (process.env.NODE_ENV === "production") {
      if (env.NEXTAUTH_URL?.includes("localhost")) {
        warnings.push("NEXTAUTH_URL should not use localhost in production");
      }

      if (env.DATABASE_URL?.includes("password")) {
        warnings.push("Database URL should use environment-specific credentials");
      }
    }

    // Check for weak secrets
    if (env.NEXTAUTH_SECRET === "your-secret-here" || 
        env.NEXTAUTH_SECRET === "development-secret") {
      warnings.push("NEXTAUTH_SECRET appears to be a default/weak value");
    }

    return {
      secure: warnings.length === 0,
      warnings,
    };
  },

  /**
   * Get masked versions of sensitive environment variables for logging
   */
  getMaskedValues(): Record<string, string> {
    const maskValue = (value: string | undefined, visibleChars = 4): string => {
      if (!value) return "NOT_SET";
      if (value.length <= visibleChars) return "*".repeat(value.length);
      return value.slice(0, visibleChars) + "*".repeat(value.length - visibleChars);
    };

    return {
      DATABASE_URL: maskValue(env.DATABASE_URL, 8),
      NEXTAUTH_SECRET: maskValue(env.NEXTAUTH_SECRET, 0),
      GOOGLE_GEMINI_API_KEY: maskValue(env.GOOGLE_GEMINI_API_KEY, 6),
      GOOGLE_CLIENT_ID: maskValue(env.GOOGLE_CLIENT_ID, 8),
      GOOGLE_CLIENT_SECRET: maskValue(env.GOOGLE_CLIENT_SECRET, 0),
      NODE_ENV: process.env.NODE_ENV || "NOT_SET",
    };
  },

  /**
   * Perform startup security check
   */
  performStartupCheck(): void {
    console.log("🔒 Performing security validation...");

    const requiredCheck = this.validateRequired();
    const securityCheck = this.validateSecurity();

    if (!requiredCheck.valid) {
      console.error("❌ Required environment variables missing:");
      requiredCheck.errors.forEach(error => console.error(`  - ${error}`));
      throw new Error("Missing required environment variables");
    }

    if (!securityCheck.secure) {
      console.warn("⚠️ Security warnings:");
      securityCheck.warnings.forEach(warning => console.warn(`  - ${warning}`));
    }

    console.log("✅ Environment variables validated");
    
    // Log masked values for debugging
    if (process.env.NODE_ENV === "development") {
      console.log("🔍 Environment variables (masked):");
      const masked = this.getMaskedValues();
      Object.entries(masked).forEach(([key, value]) => {
        console.log(`  ${key}: ${value}`);
      });
    }
  },
};

/**
 * Security recommendations for deployment
 */
export const securityRecommendations = {
  production: [
    "Use a strong, randomly generated NEXTAUTH_SECRET (32+ characters)",
    "Use environment-specific database credentials",
    "Enable SSL/TLS for database connections",
    "Use a production-grade database (not SQLite)",
    "Set up proper firewall rules for your database",
    "Use HTTPS for all external communications",
    "Regularly rotate API keys and secrets",
    "Monitor for unusual API usage patterns",
    "Set up proper logging and alerting",
    "Use a reverse proxy (nginx, Cloudflare) for additional security",
  ],
  
  development: [
    "Never commit .env files to version control",
    "Use different API keys for development and production",
    "Test with realistic but non-sensitive data",
    "Regularly update dependencies for security patches",
  ],
};

/**
 * Initialize security checks on module load
 */
if (process.env.NODE_ENV !== "test") {
  try {
    envSecurity.performStartupCheck();
  } catch (error) {
    console.error("🚨 Security validation failed:", error);
    if (process.env.NODE_ENV === "production") {
      process.exit(1); // Fail fast in production
    }
  }
}

