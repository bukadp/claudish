// src/services/api/errors.ts

/**
 * Custom error classes for API operations
 */

/**
 * Base class for API errors
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public responseBody?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Error when API key is missing or invalid
 */
export class ApiKeyError extends ApiError {
  constructor(message: string = "API key is missing or invalid") {
    super(message, 401);
    this.name = "ApiKeyError";
  }
}

/**
 * Error when request is rate limited
 */
export class RateLimitError extends ApiError {
  constructor(message: string = "Rate limit exceeded") {
    super(message, 429);
    this.name = "RateLimitError";
  }
}

/**
 * Error when request validation fails
 */
export class ValidationError extends ApiError {
  constructor(message: string, responseBody?: unknown) {
    super(message, 400, responseBody);
    this.name = "ValidationError";
  }
}

/**
 * Error when server returns an error
 */
export class ServerError extends ApiError {
  constructor(message: string, statusCode?: number, responseBody?: unknown) {
    super(message, statusCode, responseBody);
    this.name = "ServerError";
  }
}

/**
 * Error when network request fails
 */
export class NetworkError extends ApiError {
  constructor(message: string = "Network request failed") {
    super(message);
    this.name = "NetworkError";
  }
}

/**
 * Parse error response from Claude API
 */
export function parseApiError(response: Response, body: unknown): ApiError {
  const statusCode = response.status;

  // Extract error message from response body
  let errorMessage = `API request failed with status ${statusCode}`;
  
  if (body && typeof body === "object" && "error" in body) {
    const error = (body as { error: { message?: string; type?: string } }).error;
    if (error.message) {
      errorMessage = error.message;
    }
  }

  // Return specific error types based on status code
  switch (statusCode) {
    case 401:
    case 403:
      return new ApiKeyError(errorMessage);
    case 429:
      return new RateLimitError(errorMessage);
    case 400:
      return new ValidationError(errorMessage, body);
    case 500:
    case 502:
    case 503:
    case 504:
      return new ServerError(errorMessage, statusCode, body);
    default:
      return new ApiError(errorMessage, statusCode, body);
  }
}