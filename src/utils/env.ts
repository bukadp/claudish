// src/utils/env.ts

/**
 * Utility functions for safely accessing environment variables
 */

/**
 * Get environment variable with optional default value
 * @param key - Environment variable key
 * @param defaultValue - Default value if not set
 * @returns Environment variable value or default
 */
export function getEnv(key: keyof ImportMetaEnv, defaultValue?: string): string | undefined {
  return import.meta.env[key] || defaultValue;
}

/**
 * Get environment variable or throw error if not set
 * @param key - Environment variable key
 * @returns Environment variable value
 * @throws Error if variable is not set
 */
export function getRequiredEnv(key: keyof ImportMetaEnv): string {
  const value = import.meta.env[key];
  if (!value) {
    throw new Error(`Required environment variable ${key} is not set`);
  }
  return value;
}

/**
 * Get Claude API key from environment or return undefined
 * @returns API key or undefined
 */
export function getApiKeyFromEnv(): string | undefined {
  return getEnv("VITE_CLAUDE_API_KEY");
}

/**
 * Get Claude API endpoint from environment with default
 * @returns API endpoint URL
 */
export function getApiEndpointFromEnv(): string {
  return getEnv("VITE_CLAUDE_API_ENDPOINT", "https://api.anthropic.com/v1/messages") || "https://api.anthropic.com/v1/messages";
}

/**
 * Get Claude model from environment with default
 * @returns Model name
 */
export function getModelFromEnv(): string {
  return getEnv("VITE_CLAUDE_MODEL", "claude-sonnet-4.5-20250514") || "claude-sonnet-4.5-20250514";
}

/**
 * Get max tokens from environment with default
 * @returns Max tokens as number
 */
export function getMaxTokensFromEnv(): number {
  const value = getEnv("VITE_MAX_TOKENS", "8192");
  return parseInt(value || "8192", 10);
}

/**
 * Get temperature from environment with default
 * @returns Temperature as number
 */
export function getTemperatureFromEnv(): number {
  const value = getEnv("VITE_TEMPERATURE", "1.0");
  return parseFloat(value || "1.0");
}

/**
 * Get max context tokens from environment with default
 * @returns Max context tokens as number
 */
export function getMaxContextTokensFromEnv(): number {
  const value = getEnv("VITE_MAX_CONTEXT_TOKENS", "200000");
  return parseInt(value || "200000", 10);
}

/**
 * Get app name from environment
 * @returns App name
 */
export function getAppName(): string {
  return getEnv("VITE_APP_NAME", "Claude Chat") || "Claude Chat";
}

/**
 * Get app version from environment
 * @returns App version
 */
export function getAppVersion(): string {
  return getEnv("VITE_APP_VERSION", "0.1.0") || "0.1.0";
}

/**
 * Check if running in development mode
 * @returns True if in development mode
 */
export function isDevelopment(): boolean {
  return import.meta.env.DEV;
}

/**
 * Check if running in production mode
 * @returns True if in production mode
 */
export function isProduction(): boolean {
  return import.meta.env.PROD;
}