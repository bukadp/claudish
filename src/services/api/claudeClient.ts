// src/services/api/claudeClient.ts
import type {
  ClaudeApiRequest,
  ClaudeApiResponse,
  SimplifiedResponse,
} from "../../types/api";
import {
  ApiKeyError,
  NetworkError,
  parseApiError,
} from "./errors";

/**
 * Configuration for Claude API client
 */
export interface ClaudeClientConfig {
  apiKey: string;
  apiEndpoint?: string;
}

/**
 * Claude API client for making requests to the Claude API
 */
export class ClaudeClient {
  private apiKey: string;
  private apiEndpoint: string;

  constructor(config: ClaudeClientConfig) {
    this.apiKey = config.apiKey;
    this.apiEndpoint = config.apiEndpoint || "https://api.anthropic.com/v1/messages";
  }

  /**
   * Send a message to Claude API
   * @param request - API request payload
   * @returns Simplified response with content and usage
   */
  async sendMessage(request: ClaudeApiRequest): Promise<SimplifiedResponse> {
    if (!this.apiKey) {
      throw new ApiKeyError("API key is required");
    }

    try {
      const response = await fetch(this.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();

      if (!response.ok) {
        throw parseApiError(response, data);
      }

      return this.parseResponse(data as ClaudeApiResponse);
    } catch (error) {
      if (error instanceof ApiKeyError || error instanceof Error) {
        throw error;
      }
      throw new NetworkError("Failed to connect to Claude API");
    }
  }

  /**
   * Send a message with streaming response
   * @param request - API request payload
   * @param onChunk - Callback for each chunk of text
   * @returns Final simplified response
   */
  async sendMessageStream(
    request: ClaudeApiRequest,
    onChunk: (text: string) => void
  ): Promise<SimplifiedResponse> {
    if (!this.apiKey) {
      throw new ApiKeyError("API key is required");
    }

    const streamRequest = { ...request, stream: true };

    try {
      const response = await fetch(this.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(streamRequest),
      });

      if (!response.ok) {
        const data = await response.json();
        throw parseApiError(response, data);
      }

      if (!response.body) {
        throw new NetworkError("Response body is null");
      }

      return await this.handleStreamResponse(response.body, onChunk);
    } catch (error) {
      if (error instanceof ApiKeyError || error instanceof Error) {
        throw error;
      }
      throw new NetworkError("Failed to connect to Claude API");
    }
  }

  /**
   * Parse non-streaming API response
   */
  private parseResponse(data: ClaudeApiResponse): SimplifiedResponse {
    const textContent = data.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("");

    return {
      content: textContent,
      usage: data.usage,
    };
  }

  /**
   * Handle streaming response
   */
  private async handleStreamResponse(
    body: ReadableStream<Uint8Array>,
    onChunk: (text: string) => void
  ): Promise<SimplifiedResponse> {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";
    let inputTokens = 0;
    let outputTokens = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);

              // Handle content block delta
              if (parsed.type === "content_block_delta") {
                const text = parsed.delta?.text || "";
                if (text) {
                  fullText += text;
                  onChunk(text);
                }
              }

              // Handle message delta (usage information)
              if (parsed.type === "message_delta") {
                if (parsed.usage) {
                  outputTokens = parsed.usage.output_tokens || 0;
                }
              }

              // Handle message start (input tokens)
              if (parsed.type === "message_start") {
                if (parsed.message?.usage) {
                  inputTokens = parsed.message.usage.input_tokens || 0;
                }
              }
            } catch (e) {
              // Skip invalid JSON lines
              console.error(e)
              continue;
            }
          }
        }
      }

      return {
        content: fullText,
        usage: {
          input_tokens: inputTokens,
          output_tokens: outputTokens,
        },
      };
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Update API key
   */
  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
  }

  /**
   * Update API endpoint
   */
  setApiEndpoint(endpoint: string): void {
    this.apiEndpoint = endpoint;
  }
}

/**
 * Create a Claude client instance
 */
export function createClaudeClient(config: ClaudeClientConfig): ClaudeClient {
  return new ClaudeClient(config);
}