// src/types/env.d.ts

/**
 * Type definitions for environment variables
 * Vite exposes env variables through import.meta.env
 */

interface ImportMetaEnv {
  // Claude API Configuration
  readonly VITE_CLAUDE_API_KEY?: string;
  readonly VITE_CLAUDE_API_ENDPOINT?: string;
  readonly VITE_CLAUDE_MODEL?: string;
  readonly VITE_MAX_TOKENS?: string;
  readonly VITE_TEMPERATURE?: string;
  readonly VITE_MAX_CONTEXT_TOKENS?: string;

  // App Configuration
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_VERSION?: string;

  // Vite built-in variables
  readonly MODE: string;
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly SSR: boolean;
  readonly BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}