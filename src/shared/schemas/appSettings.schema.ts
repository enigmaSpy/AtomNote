import z from "zod";
import { WorldlineIdSchema } from "./ids.schema";

export const AppSettingsSchema = z.object({
    version: z.number().default(1),
    streamRootPath: z.string().min(1).nullable().default(null),
    lastView: z.enum(['garden','stream']).default('stream'),
    lastWorldlineId: WorldlineIdSchema.nullable().default(null)
});
export type AppSettings = z.infer<typeof AppSettingsSchema>;

export const AppSettingsPatchSchema = z.object({
    streamRootPath: z.string().min(1).nullable().optional(),
    lastView: z.enum(['garden', 'stream']).optional(),
    lastWorldlineId: WorldlineIdSchema.nullable().optional()
}).strict();

export type AppSettingsPatch = z.infer<
    typeof AppSettingsPatchSchema
>;

