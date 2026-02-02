// src/hooks/useConfig.ts
import { useState, useEffect, useCallback } from "react";
import { configService } from "../services/storage";

/**
 * Configuration state
 */
export interface ConfigState {
  apiKey: string | undefined;
  model: string;
  maxTokens: number;
  temperature: number;
  maxContextTokens: number;
  apiEndpoint: string;
}

/**
 * Hook for managing application configuration
 */
export function useConfig() {
  const [config, setConfig] = useState<ConfigState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Load configuration from storage
   */
  const loadConfig = useCallback(async () => {
    setIsLoading(true);
    try {
      const [apiKey, model, maxTokens, temperature, maxContextTokens, apiEndpoint] =
        await Promise.all([
          configService.getApiKey(),
          configService.getModel(),
          configService.getMaxTokens(),
          configService.getTemperature(),
          configService.getMaxContextTokens(),
          configService.getApiEndpoint(),
        ]);

      setConfig({
        apiKey,
        model,
        maxTokens,
        temperature,
        maxContextTokens,
        apiEndpoint,
      });
    } catch (error) {
      console.error("Failed to load config:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load config on mount
  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  /**
   * Update API key
   * @param apiKey - New API key
   */
  const updateApiKey = useCallback(async (apiKey: string): Promise<void> => {
    await configService.setApiKey(apiKey);
    await loadConfig();
  }, [loadConfig]);

  /**
   * Update model
   * @param model - New model name
   */
  const updateModel = useCallback(async (model: string): Promise<void> => {
    await configService.setModel(model);
    await loadConfig();
  }, [loadConfig]);

  /**
   * Update max tokens
   * @param maxTokens - New max tokens value
   */
  const updateMaxTokens = useCallback(async (maxTokens: number): Promise<void> => {
    await configService.setMaxTokens(maxTokens);
    await loadConfig();
  }, [loadConfig]);

  /**
   * Update temperature
   * @param temperature - New temperature value
   */
  const updateTemperature = useCallback(async (temperature: number): Promise<void> => {
    await configService.setTemperature(temperature);
    await loadConfig();
  }, [loadConfig]);

  /**
   * Update max context tokens
   * @param maxContextTokens - New max context tokens value
   */
  const updateMaxContextTokens = useCallback(async (maxContextTokens: number): Promise<void> => {
    await configService.setMaxContextTokens(maxContextTokens);
    await loadConfig();
  }, [loadConfig]);

  /**
   * Update API endpoint
   * @param endpoint - New API endpoint
   */
  const updateApiEndpoint = useCallback(async (endpoint: string): Promise<void> => {
    await configService.setApiEndpoint(endpoint);
    await loadConfig();
  }, [loadConfig]);

  /**
   * Update multiple config values at once
   * @param updates - Config values to update
   */
  const updateConfig = useCallback(async (updates: Partial<ConfigState>): Promise<void> => {
    const promises: Promise<void>[] = [];

    if (updates.apiKey !== undefined) {
      promises.push(configService.setApiKey(updates.apiKey));
    }
    if (updates.model !== undefined) {
      promises.push(configService.setModel(updates.model));
    }
    if (updates.maxTokens !== undefined) {
      promises.push(configService.setMaxTokens(updates.maxTokens));
    }
    if (updates.temperature !== undefined) {
      promises.push(configService.setTemperature(updates.temperature));
    }
    if (updates.maxContextTokens !== undefined) {
      promises.push(configService.setMaxContextTokens(updates.maxContextTokens));
    }
    if (updates.apiEndpoint !== undefined) {
      promises.push(configService.setApiEndpoint(updates.apiEndpoint));
    }

    await Promise.all(promises);
    await loadConfig();
  }, [loadConfig]);

  /**
   * Reset config to defaults (removes from IndexedDB, falls back to env)
   */
  const resetConfig = useCallback(async (): Promise<void> => {
    await configService.clearAll();
    await configService.initializeDefaults();
    await loadConfig();
  }, [loadConfig]);

  /**
   * Check if API key is configured
   */
  const hasApiKey = config?.apiKey !== undefined && config.apiKey.length > 0;

  return {
    config,
    isLoading,
    hasApiKey,
    updateApiKey,
    updateModel,
    updateMaxTokens,
    updateTemperature,
    updateMaxContextTokens,
    updateApiEndpoint,
    updateConfig,
    resetConfig,
    reloadConfig: loadConfig,
  };
}