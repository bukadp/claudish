// src/types/window.d.ts

/**
 * Augment the Window interface to include custom properties
 */

interface DbTestUtilities {
  createSampleData: () => Promise<void>;
  printStats: () => Promise<void>;
  exportToJSON: () => Promise<string>;
  clearAllData: () => Promise<void>;
  testConversations: () => Promise<void>;
  testMessages: () => Promise<void>;
}

interface ApiTestUtilities {
  testConnection: () => Promise<void>;
  testStreaming: () => Promise<void>;
  testProjectInstructions: () => Promise<void>;
  testContextBuilding: () => Promise<void>;
  testRegenerate: () => Promise<void>;
  runAll: () => Promise<void>;
}

declare global {
  interface Window {
    dbTest?: DbTestUtilities;
    apiTest?: ApiTestUtilities;
  }
}

export {};