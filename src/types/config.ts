// src/types/config.ts

/**
 * Application configuration stored in IndexedDB
 */
export interface AppConfig {
  key: string;
  value: string;
  updatedAt: number;
}

/**
 * Project instructions for system prompts
 */
export interface ProjectInstruction {
  id: string;
  name: string;
  instructions: string;
  createdAt: number;
  updatedAt: number;
  isActive: boolean;
}

/**
 * Config keys used in the application
 */
export enum ConfigKey {
  API_KEY = "apiKey",
  API_ENDPOINT = "apiEndpoint",
  MODEL = "model",
  MAX_TOKENS = "maxTokens",
  TEMPERATURE = "temperature",
  MAX_CONTEXT_TOKENS = "maxContextTokens",
}

/**
 * Default configuration values
 */
export const DEFAULT_CONFIG = {
  [ConfigKey.API_ENDPOINT]: "https://api.anthropic.com/v1/messages",
  [ConfigKey.MODEL]: "claude-sonnet-4.5-20250514",
  [ConfigKey.MAX_TOKENS]: "8192",
  [ConfigKey.TEMPERATURE]: "1.0",
  [ConfigKey.MAX_CONTEXT_TOKENS]: "200000",
};