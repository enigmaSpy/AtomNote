import type { WorldlineRegistryEntry } from "@shared/schemas/worldlineRegistry.schema";

export type DirectoryStatus = 'available' | 'missing' | 'invalid' | 'inaccessible'|'id-mismatch';
export interface RegistryEntryView extends WorldlineRegistryEntry{
    availability: DirectoryStatus
}

