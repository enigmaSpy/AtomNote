import z from "zod";
import { WorldlineIdSchema } from "./ids.schema";


export const WorldlineRegistryEntrySchema = z.object({
    id: WorldlineIdSchema,
    rootPath: z.string().min(1),
    name: z.string().min(1),
    lastOpenedAt: z.iso.datetime().nullable().default(null)
});

export const WorldlineRegistrySchema = z.object({
    version: z.literal(1).default(1),
    worldlines: z.array(WorldlineRegistryEntrySchema).default([])
});

export type WorldlineRegistryEntry = z.infer<typeof WorldlineRegistryEntrySchema>;
export type WorldlineRegistry = z.infer<typeof WorldlineRegistrySchema>

