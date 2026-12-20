import type { NodeRef } from "@shared/domain/edges.types";
import { AtomIdSchema, ElectronIdSchema } from "@shared/schemas/ids.schema";

const PREFIX = 'wormhole'
export function parseWormholeHref(href: string):NodeRef|null{
    const parts = href.split('/');
    if(parts.length!==2)return null;
    const [kind, id] = parts;
    if(kind===`${PREFIX}:atom`){
        const parsed = AtomIdSchema.safeParse(id);
        if(!parsed.success)return null;

        return{
            type: 'atom',
            id: parsed.data
        }
    }
    if(kind===`${PREFIX}:electron`){
        const parsed = ElectronIdSchema.safeParse(id);
        if(!parsed.success)return null;

        return{
            type: 'electron',
            id: parsed.data
        }
    }
    return null;
}