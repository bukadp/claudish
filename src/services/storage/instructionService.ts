// src/services/storage/instructionService.ts
import { db, type ProjectInstruction } from "./database";
import { generateId } from "../../utils/idGenerator";

/**
 * Service for managing project instructions in IndexedDB
 */
export const instructionService = {
  /**
   * Create a new project instruction
   * @param name - Name/title of the instruction
   * @param instructions - The actual instruction content
   * @param isActive - Whether this instruction should be active (default: false)
   * @returns The created project instruction
   */
  async create(
    name: string,
    instructions: string,
    isActive: boolean = false
  ): Promise<ProjectInstruction> {
    const instruction: ProjectInstruction = {
      id: generateId(),
      name,
      instructions,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isActive,
    };

    await db.projectInstructions.add(instruction);
    return instruction;
  },

  /**
   * Get all project instructions
   * @returns Array of project instructions
   */
  async getAll(): Promise<ProjectInstruction[]> {
    return db.projectInstructions.toArray();
  },

  /**
   * Get a single project instruction by ID
   * @param id - Instruction ID
   * @returns The instruction or undefined if not found
   */
  async getById(id: string): Promise<ProjectInstruction | undefined> {
    return db.projectInstructions.get(id);
  },

  /**
   * Get all active project instructions
   * @returns Array of active instructions
   */
  async getActive(): Promise<ProjectInstruction[]> {
    return db.projectInstructions.where("isActive").equals(1).toArray();
  },

  /**
   * Get the first active project instruction
   * Useful when you only want to use one instruction at a time
   * @returns The active instruction or undefined
   */
  async getActiveInstruction(): Promise<ProjectInstruction | undefined> {
    const active = await this.getActive();
    return active[0];
  },

  /**
   * Update a project instruction
   * @param id - Instruction ID
   * @param updates - Partial instruction data to update
   */
  async update(id: string, updates: Partial<Omit<ProjectInstruction, "id">>): Promise<void> {
    await db.projectInstructions.update(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },

  /**
   * Set an instruction as active and deactivate all others
   * @param id - Instruction ID to activate
   */
  async setActive(id: string): Promise<void> {
    await db.transaction("rw", db.projectInstructions, async () => {
      // Deactivate all instructions
      const all = await db.projectInstructions.toArray();
      for (const instruction of all) {
        if (instruction.isActive) {
          await db.projectInstructions.update(instruction.id, { isActive: false });
        }
      }

      // Activate the selected one
      await db.projectInstructions.update(id, {
        isActive: true,
        updatedAt: Date.now(),
      });
    });
  },

  /**
   * Toggle the active state of an instruction
   * @param id - Instruction ID
   */
  async toggleActive(id: string): Promise<void> {
    const instruction = await db.projectInstructions.get(id);
    if (instruction) {
      await db.projectInstructions.update(id, {
        isActive: !instruction.isActive,
        updatedAt: Date.now(),
      });
    }
  },

  /**
   * Deactivate all instructions
   */
  async deactivateAll(): Promise<void> {
    const all = await db.projectInstructions.toArray();
    await db.transaction("rw", db.projectInstructions, async () => {
      for (const instruction of all) {
        if (instruction.isActive) {
          await db.projectInstructions.update(instruction.id, { isActive: false });
        }
      }
    });
  },

  /**
   * Delete a project instruction
   * @param id - Instruction ID
   */
  async delete(id: string): Promise<void> {
    await db.projectInstructions.delete(id);
  },

  /**
   * Delete multiple project instructions
   * @param ids - Array of instruction IDs
   */
  async deleteMultiple(ids: string[]): Promise<void> {
    await db.projectInstructions.bulkDelete(ids);
  },

  /**
   * Search instructions by name or content
   * @param query - Search query
   * @returns Array of matching instructions
   */
  async search(query: string): Promise<ProjectInstruction[]> {
    const lowerQuery = query.toLowerCase();
    return db.projectInstructions
      .filter(
        (inst) =>
          inst.name.toLowerCase().includes(lowerQuery) ||
          inst.instructions.toLowerCase().includes(lowerQuery)
      )
      .toArray();
  },

  /**
   * Count total instructions
   * @returns Number of instructions
   */
  async count(): Promise<number> {
    return db.projectInstructions.count();
  },

  /**
   * Check if any instruction is active
   * @returns True if at least one instruction is active
   */
  async hasActive(): Promise<boolean> {
    const count = await db.projectInstructions.where("isActive").equals(1).count();
    return count > 0;
  },
};