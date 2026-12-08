import { z } from 'zod'
import { DomainIdSchema, WorldlineIdSchema } from './ids.schema'


export const WorldlineMetaSchema = z.object({
  id: WorldlineIdSchema,
  domains: z.record(DomainIdSchema, z.object({ 
    name: z.string(), 
    color: z.string().default('#64748b')
  })).default({}),

  settings: z
        .record(z.string(), z.unknown())
        .default({})
});
export type WorldlineMeta = z.infer<typeof WorldlineMetaSchema>

