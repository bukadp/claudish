// src/utils/messageFormatter.ts
import DOMPurify from "dompurify";
import { marked } from "marked";

/**
 * Convert markdown to sanitized HTML
 * @param markdown - Markdown text to convert
 * @returns Sanitized HTML string
 */
export function markdownToHtml(markdown: string): string {
  const html = marked.parse(markdown);
  return DOMPurify.sanitize(html as string);
}

/**
 * Escape HTML in plain text
 * @param text - Plain text to escape
 * @returns HTML-escaped text
 */
export function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Format code blocks in message content
 * @param content - Message content
 * @returns Formatted content with code blocks highlighted
 */
export function formatCodeBlocks(content: string): string {
  // This is a simple implementation
  // In production, you might want to use a syntax highlighter like Prism or Highlight.js
  return content.replace(
    /```(\w+)?\n([\s\S]*?)```/g,
    (_, lang, code) => {
      const language = lang || "plaintext";
      return `<pre><code class="language-${language}">${escapeHtml(code.trim())}</code></pre>`;
    }
  );
}

/**
 * Truncate text to a maximum length with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + "...";
}

/**
 * Extract first line of text (useful for conversation titles)
 * @param text - Full text
 * @param maxLength - Maximum length for the first line
 * @returns First line of text
 */
export function extractFirstLine(text: string, maxLength: number = 50): string {
  const firstLine = text.split("\n")[0];
  return truncateText(firstLine, maxLength);
}