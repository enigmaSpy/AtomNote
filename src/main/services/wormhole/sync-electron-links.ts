import type { LinksSyncResult } from "@shared/domain/edges.types";
import type { Status } from "@shared/domain/status.types";
import type { ElectronId } from "@shared/schemas/ids.schema";
import { join } from "node:path";
import { extractWormholes } from "./extract-wormholes";
import { readJsonWithSchema, writeJsonWithSchema } from "@main/utils/json";
import { ElectronLinksSchema } from "@shared/schemas/edges.schema";
import { areReferencesEqual } from "@shared/utils/areReferencesEqual";

export async function syncElectronLinks(rootPath: string, electronId: ElectronId, content: string):Promise<Status<LinksSyncResult>>{
    const linksPath = join(rootPath, '.worldline_data', 'links.json');
    
    const currLinks = extractWormholes(content);
    const readResult =await readJsonWithSchema(linksPath, ElectronLinksSchema);
    if(readResult.status === 'invalid') return{
        status: 'error',
        code:'ERR_SCHEMA_INVALID',
        details: linksPath
    }

    const linksDict = readResult.status==='ok'?readResult.data:{};

    const prevLinks = linksDict[electronId]??{
        atoms: [],
        electrons: []
    }
    if(areReferencesEqual(prevLinks, currLinks)){
        return {
            status: 'ok',
            data: {changed:false}
        }
    }
    const isEmpty = currLinks.atoms.length===0&&currLinks.electrons.length===0;
    if(isEmpty){
        delete linksDict[electronId];
    }else{
        linksDict[electronId]=currLinks;
    }
    const writeResult = await writeJsonWithSchema(linksPath, ElectronLinksSchema,linksDict);
    if(writeResult.status!=='ok')return{
        status: 'error',
        code: writeResult.status==='invalid'? 'ERR_SCHEMA_INVALID':'ERR_WRITE_FAILED'
    }
    return{
        status: 'ok',
        data:{
            changed: true,
            links: isEmpty?null:currLinks
        }
    }
}