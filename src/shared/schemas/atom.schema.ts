import z from "zod";
import { AtomIdSchema, DomainIdSchema } from "./ids.schema";

export const AtomMetaSchema = z.object({
    id: AtomIdSchema,
    description: z.string().default(''),
    domainId: DomainIdSchema.nullable().default(null),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime()
});
export type AtomMeta = z.infer<typeof AtomMetaSchema>

export const AtomMetaPatchSchema = z.object({
    description: z.string().optional(),
    domain: z.object({
        name: z.string().trim().min(1),
        color: z.string()
    }).nullable().optional()
}).strict();

export type AtomMetaPatch = z.infer<typeof AtomMetaPatchSchema>;