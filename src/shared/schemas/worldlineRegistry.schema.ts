import z from "zod";
import { WorldlineIdSchema } from "./ids";


export const WorldlineRegistryEntrySchema = z.object({
  id: WorldlineIdSchema,
  rootPath: z.string(),
  name: z.string(),
  lastOpenedAt: z.iso.datetime()
});
export const WorldlineRegistrySchema = z.object({
  version: z.number().default(1),
  worldlinse: z.array(WorldlineRegistryEntrySchema)
});