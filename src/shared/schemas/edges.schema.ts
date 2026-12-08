import { z } from 'zod'
import { AtomIdSchema, ElectronIdSchema } from './ids.schema'

export const ReferenceObjectSchema = z.object({
    atoms: z.array(AtomIdSchema).default([]),
    electrons: z.array(ElectronIdSchema).default([])
});
export type ReferenceObject = z.infer<typeof ReferenceObjectSchema>;

export const AtomReferencesSchema = z.record(AtomIdSchema, ReferenceObjectSchema).default({});
export type AtomReferencesDisk = z.infer<typeof AtomReferencesSchema>;


export const ElectronLinksSchema = z.record(ElectronIdSchema, ReferenceObjectSchema).default({});
export type ElectronLinksDisk = z.infer<typeof ElectronLinksSchema>
