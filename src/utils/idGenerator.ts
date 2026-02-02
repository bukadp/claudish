// src/utils/idGenerator.ts
import { v4 as uuidv4 } from "uuid";

/**
 * Generate a unique ID using UUID v4
 * @returns A unique identifier string
 */
export function generateId(): string {
  return uuidv4();
}

/**
 * Generate a short unique ID (first 8 characters of UUID)
 * Use with caution - less collision-resistant
 * @returns A short unique identifier string
 */
export function generateShortId(): string {
  return uuidv4().substring(0, 8);
}