// src/types/api.ts

/**
 * Claude API message format
 */
export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Claude API request payload
 */
export interface ClaudeApiRequest {
  model: string;
  max_tokens: number;
  messages: ClaudeMessage[];
  system?: string; // Project instructions go here
  temperature?: number;
  stream?: boolean;
}

/**
 * Content block in Claude API response
 */
export interface ClaudeContentBlock {
  type: "text";
  text: string;
}

/**
 * Usage information in Claude API response
 */
export interface ClaudeUsage {
  input_tokens: number;
  output_tokens: number;
}

/**
 * Claude API response
 */
export interface ClaudeApiResponse {
  id: string;
  type: "message";
  role: "assistant";
  content: ClaudeContentBlock[];
  model: string;
  stop_reason: string | null;
  stop_sequence: string | null;
  usage: ClaudeUsage;
}

/**
 * Claude API error response
 */
export interface ClaudeApiError {
  type: string;
  message: string;
}

/**
 * Simplified response for internal use
 */
export interface SimplifiedResponse {
  content: string;
  usage?: ClaudeUsage;
}