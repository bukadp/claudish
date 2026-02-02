// src/services/storage/configService.ts
import { db, type AppConfig } from "./database";
import { ConfigKey, DEFAULT_CONFIG } from "../../types/config";
import { 
  getApiKeyFromEnv, 
  getApiEndpointFromEnv, 
  getModelFromEnv,
  getMaxTokensFromEnv,
  getTemperatureFromEnv,
  getMaxContextTokensFromEnv
} from "../../utils/env";

/**
 * Service for managing application configuration in IndexedDB
 */
export const configService = {
  /**
   * Get a configuration value by key
   * @param key - Configuration key
   * @returns The configuration value or undefined if not found
   */
  async get(key: string): Promise<string | undefined> {
    const config = await db.config.get(key);
    return config?.value;
  },

  /**
   * Get a configuration value with a default fallback
   * @param key - Configuration key
   * @param defaultValue - Default value if not found
   * @returns The configuration value or default
   */
  async getWithDefault(key: string, defaultValue: string): Promise<string> {
    const value = await this.get(key);
    return value ?? defaultValue;
  },

  /**
   * Set a configuration value
   * @param key - Configuration key
   * @param value - Configuration value
   */
  async set(key: string, value: string): Promise<void> {
    const config: AppConfig = {
      key,
      value,
      updatedAt: Date.now(),
    };

    await db.config.put(config);
  },

  /**
   * Set multiple configuration values at once
   * @param configs - Object with key-value pairs
   */
  async setMultiple(configs: Record<string, string>): Promise<void> {
    const configEntries: AppConfig[] = Object.entries(configs).map(([key, value]) => ({
      key,
      value,
      updatedAt: Date.now(),
    }));

    await db.config.bulkPut(configEntries);
  },

  /**
   * Delete a configuration value
   * @param key - Configuration key
   */
  async delete(key: string): Promise<void> {
    await db.config.delete(key);
  },

  /**
   * Get all configuration values
   * @returns Object with all key-value pairs
   */
  async getAll(): Promise<Record<string, string>> {
    const configs = await db.config.toArray();
    return configs.reduce((acc, config) => {
      acc[config.key] = config.value;
      return acc;
    }, {} as Record<string, string>);
  },

  /**
   * Clear all configuration values
   */
  async clearAll(): Promise<void> {
    await db.config.clear();
  },

  /**
   * Check if a configuration key exists
   * @param key - Configuration key
   * @returns True if exists, false otherwise
   */
  async has(key: string): Promise<boolean> {
    const count = await db.config.where("key").equals(key).count();
    return count > 0;
  },

  // Specific configuration getters/setters for type safety

  /**
   * Get the API key
   * Falls back to environment variable if not in database
   * @returns API key or undefined
   */
  async getApiKey(): Promise<string | undefined> {
    const dbValue = await this.get(ConfigKey.API_KEY);
    return dbValue || getApiKeyFromEnv();
  },

  /**
   * Set the API key
   * @param apiKey - Claude API key
   */
  async setApiKey(apiKey: string): Promise<void> {
    await this.set(ConfigKey.API_KEY, apiKey);
  },

  /**
   * Get the API endpoint
   * Falls back to environment variable if not in database
   * @returns API endpoint URL
   */
  async getApiEndpoint(): Promise<string> {
    const dbValue = await this.get(ConfigKey.API_ENDPOINT);
    return dbValue || getApiEndpointFromEnv();
  },

  /**
   * Set the API endpoint
   * @param endpoint - API endpoint URL
   */
  async setApiEndpoint(endpoint: string): Promise<void> {
    await this.set(ConfigKey.API_ENDPOINT, endpoint);
  },

  /**
   * Get the model name
   * Falls back to environment variable if not in database
   * @returns Model name
   */
  async getModel(): Promise<string> {
    const dbValue = await this.get(ConfigKey.MODEL);
    return dbValue || getModelFromEnv();
  },

  /**
   * Set the model name
   * @param model - Claude model name
   */
  async setModel(model: string): Promise<void> {
    await this.set(ConfigKey.MODEL, model);
  },

  /**
   * Get max tokens setting
   * Falls back to environment variable if not in database
   * @returns Max tokens as number
   */
  async getMaxTokens(): Promise<number> {
    const dbValue = await this.get(ConfigKey.MAX_TOKENS);
    if (dbValue) {
      return parseInt(dbValue, 10);
    }
    return getMaxTokensFromEnv();
  },

  /**
   * Set max tokens setting
   * @param maxTokens - Maximum tokens for responses
   */
  async setMaxTokens(maxTokens: number): Promise<void> {
    await this.set(ConfigKey.MAX_TOKENS, maxTokens.toString());
  },

  /**
   * Get temperature setting
   * Falls back to environment variable if not in database
   * @returns Temperature as number
   */
  async getTemperature(): Promise<number> {
    const dbValue = await this.get(ConfigKey.TEMPERATURE);
    if (dbValue) {
      return parseFloat(dbValue);
    }
    return getTemperatureFromEnv();
  },

  /**
   * Set temperature setting
   * @param temperature - Temperature value (0-1)
   */
  async setTemperature(temperature: number): Promise<void> {
    await this.set(ConfigKey.TEMPERATURE, temperature.toString());
  },

  /**
   * Check if API key is configured
   * @returns True if API key exists
   */
  async hasApiKey(): Promise<boolean> {
    const apiKey = await this.getApiKey();
    return !!apiKey && apiKey.length > 0;
  },

  /**
   * Get max context tokens setting
   * Falls back to environment variable if not in database
   * @returns Max context tokens as number
   */
  async getMaxContextTokens(): Promise<number> {
    const dbValue = await this.get(ConfigKey.MAX_CONTEXT_TOKENS);
    if (dbValue) {
      return parseInt(dbValue, 10);
    }
    return getMaxContextTokensFromEnv();
  },

  /**
   * Set max context tokens setting
   * @param maxContextTokens - Maximum tokens for conversation context
   */
  async setMaxContextTokens(maxContextTokens: number): Promise<void> {
    await this.set(ConfigKey.MAX_CONTEXT_TOKENS, maxContextTokens.toString());
  },

  /**
   * Initialize default configuration values
   * Only sets values that don't already exist
   */
  async initializeDefaults(): Promise<void> {
    const configs: Record<string, string> = {};

    for (const [key, defaultValue] of Object.entries(DEFAULT_CONFIG)) {
      const exists = await this.has(key);
      if (!exists) {
        configs[key] = defaultValue;
      }
    }

    if (Object.keys(configs).length > 0) {
      await this.setMultiple(configs);
    }
  },
};