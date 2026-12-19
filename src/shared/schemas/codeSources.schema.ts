import z from "zod";
import { CodeSourceIdSchema } from "./ids.schema";

export const CodeSourceSchema = z.object({
    id: CodeSourceIdSchema,
    label: z.string().trim().min(1),
    rootPath: z.string().trim().min(1)
});

export const CodeSourcePatchSchema = z.object({
    label: z.string().trim().min(1).optional(),
    rootPath: z.string().trim().min(1).optional(),
}).strict();

export const CodeSourceRegistrySchema = z.object({
    version: z.literal(1).default(1),
    sources: z.record(CodeSourceIdSchema, CodeSourceSchema)
})

const fileSchema = z.string().min(1)
    .refine((s) => s.trim().length > 0)
    .refine((s) => !s.includes("\\"))
    .refine((s) => !s.includes("\0"))
    .refine((s) => {
        const segments = s.split("/");
        return segments.every((seg) => seg !== "" && seg !== ".."&&seg !== ".");
    });

export const CodeRefSchema = z.object({
    source: CodeSourceIdSchema,
    file: fileSchema,
    mode: z.literal('lines').default('lines'),
    start: z.number().min(1).int(),
    end: z.number().min(1).int(),
    hash: z.string().regex(/^[0-9a-f]{16}$/i, "Hash must be hex").optional()
}).strict().refine((data)=>data.start <= data.end,{
    error: 'end < start',
    path: ['end']
});

export type CodeSourceRegistry = z.infer<typeof CodeSourceRegistrySchema>;
export type CodeSource = z.infer<typeof CodeSourceSchema>;
export type CodeRef = z.infer<typeof CodeRefSchema>;
export type CodeSourcePatch = z.infer<typeof CodeSourcePatchSchema>