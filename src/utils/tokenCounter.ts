// src/utils/tokenCounter.ts

/**
 * Estimate token count for a given text
 * This is a rough approximation: ~4 characters per token
 * For accurate counting, use the official tokenizer
 * 
 * @param text - The text to count tokens for
 * @returns Estimated number of tokens
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  
  // Rough approximation: 1 token ≈ 4 characters
  // This works reasonably well for English text
  return Math.ceil(text.length / 4);
}

/**
 * Estimate total tokens for an array of messages
 * @param messages - Array of message contents
 * @returns Total estimated tokens
 */
export function estimateTotalTokens(messages: string[]): number {
  return messages.reduce((total, content) => total + estimateTokens(content), 0);
}

/**
 * Check if text exceeds token limit
 * @param text - The text to check
 * @param limit - Maximum allowed tokens
 * @returns True if text exceeds limit
 */
export function exceedsTokenLimit(text: string, limit: number): boolean {
  return estimateTokens(text) > limit;
}

/**
 * Truncate text to fit within token limit
 * @param text - The text to truncate
 * @param maxTokens - Maximum allowed tokens
 * @returns Truncated text
 */
export function truncateToTokenLimit(text: string, maxTokens: number): string {
  const estimatedTokens = estimateTokens(text);
  
  if (estimatedTokens <= maxTokens) {
    return text;
  }
  
  // Calculate approximate character limit
  const maxChars = maxTokens * 4;
  return text.substring(0, maxChars) + "...";
}