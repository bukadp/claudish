// src/hooks/useProjectInstructions.ts
import { useLiveQuery } from "dexie-react-hooks";
import { instructionService } from "../services/storage";
import type { ProjectInstruction } from "../services/storage";

/**
 * Hook for managing project instructions with reactive updates
 */
export function useProjectInstructions() {
  // Reactive query - automatically updates when data changes
  const instructions = useLiveQuery(
    () => instructionService.getAll(),
    []
  );

  /**
   * Create a new project instruction
   * @param name - Name of the instruction
   * @param instructionText - The instruction content
   * @param isActive - Whether to activate immediately
   * @returns The created instruction
   */
  const createInstruction = async (
    name: string,
    instructionText: string,
    isActive: boolean = false
  ): Promise<ProjectInstruction> => {
    return await instructionService.create(name, instructionText, isActive);
  };

  /**
   * Update an existing instruction
   * @param id - Instruction ID
   * @param updates - Fields to update
   */
  const updateInstruction = async (
    id: string,
    updates: {
      name?: string;
      instructions?: string;
      isActive?: boolean;
    }
  ): Promise<void> => {
    await instructionService.update(id, updates);
  };

  /**
   * Delete an instruction
   * @param id - Instruction ID
   */
  const deleteInstruction = async (id: string): Promise<void> => {
    await instructionService.delete(id);
  };

  /**
   * Set an instruction as active (deactivates all others)
   * @param id - Instruction ID
   */
  const setActiveInstruction = async (id: string): Promise<void> => {
    await instructionService.setActive(id);
  };

  /**
   * Toggle an instruction's active state
   * @param id - Instruction ID
   */
  const toggleInstruction = async (id: string): Promise<void> => {
    await instructionService.toggleActive(id);
  };

  /**
   * Deactivate all instructions
   */
  const deactivateAll = async (): Promise<void> => {
    await instructionService.deactivateAll();
  };

  /**
   * Delete multiple instructions
   * @param ids - Array of instruction IDs
   */
  const deleteMultipleInstructions = async (ids: string[]): Promise<void> => {
    await instructionService.deleteMultiple(ids);
  };

  /**
   * Search instructions
   * @param query - Search query
   * @returns Matching instructions
   */
  const searchInstructions = async (query: string): Promise<ProjectInstruction[]> => {
    return await instructionService.search(query);
  };

  // Get active instructions
  const activeInstructions = instructions?.filter((inst) => inst.isActive) || [];

  return {
    instructions: instructions || [],
    activeInstructions,
    isLoading: instructions === undefined,
    createInstruction,
    updateInstruction,
    deleteInstruction,
    setActiveInstruction,
    toggleInstruction,
    deactivateAll,
    deleteMultipleInstructions,
    searchInstructions,
  };
}