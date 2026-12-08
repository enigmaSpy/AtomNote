import z from "zod";

export const AppSettingsSchema = z.object({
    version: z.number().default(1),
    streamRootPath: z.string().min(1).nullable().default(null)
});

export type AppSettings = z.infer<typeof AppSettingsSchema>;