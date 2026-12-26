import { writeJsonWithSchema } from "@main/utils/json";
import type { AtomCreatePayload, AtomMutationOutput  } from "@shared/domain/atom.types";
import type { Status } from "@shared/domain/status.types";
import type { Domain, DomainsDict } from "@shared/domain/worldline.types";
import { AtomMetaSchema, type AtomMeta } from "@shared/schemas/atom.schema";
import { ElectronsDiscSchema } from "@shared/schemas/electron.schema";
import type { AtomId, DomainId } from "@shared/schemas/ids.schema";
import { isEexist } from "@shared/utils/warning";
import { randomUUID } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { assignDomain } from "@main/services/worldline/worldline-domain-add";
import { validateFileName } from "@shared/utils/fileName";



export  async function createAtom(rootPath:string, name: string, domain: Domain, atomPayload:AtomCreatePayload):Promise<Status<AtomMutationOutput >>{
    const id= randomUUID() as AtomId;
    const now = new Date().toISOString();
    const atomContent:AtomMeta ={
        ...atomPayload,
        id,
        domainId: null,
        createdAt: now,
        updatedAt: now
    }
    const clearName = name.trim();
    const validation = validateFileName(clearName);

    if (!validation.valid) {
        return {
            status: 'error',
            code: 'ERR_INVALID_NAME',
            details: validation.reason
        };
    }

    const atomPath = join(rootPath, clearName);
    try {
        await mkdir(atomPath,{recursive:false});
    } catch (error) {
        if(isEexist(error)){
            return { 
                status: 'error', 
                code: 'ERR_ATOM_ALREADY_EXISTS',
                details: `${name} - ${rootPath}`
            };
        }
        return { 
            status: 'error', 
            code: 'ERR_ATOM_INVALID',
            details: `${(error as Error).message} - ${rootPath}: ${name}`
        };
    }

    let committed = false;
    try {
        let domainData: DomainsDict | null = null;
        if(domain.name && domain.name.trim().length > 0){
            const domainResult = await assignDomain(rootPath, domain.name, domain.color);

            if(domainResult.status ==='error')return domainResult;
            
            const domainId = Object.keys(domainResult.data)[0] as DomainId;
            atomContent.domainId = domainId;
            domainData = domainResult.data;
        }

        const atomMetaPath = join(atomPath, '.atom_data');
        const atomWriteResult = await writeJsonWithSchema(
            join(atomMetaPath, 'atom.json'),
            AtomMetaSchema,
            atomContent
        );
        if(atomWriteResult.status === 'write-failed'){
            return {
                status: "error", 
                code: 'ERR_ATOM_META_WRITE_FAILED',
                details: `${name} - ${rootPath}`
            }
        }else if(atomWriteResult.status === 'invalid'){
            return {
                status: "error", 
                code: 'ERR_ATOM_META_INVALID',
                details: `${name} - ${rootPath}`
            }
        }
        const electronsWriteResult = await writeJsonWithSchema(
            join(atomMetaPath, "electrons.json"),
            ElectronsDiscSchema,
            {}
        );
        if (electronsWriteResult.status === 'write-failed') {
            return {
                status: "error", 
                code: 'ERR_ELECTRON_META_WRITE_FAILED',
                details: `${name} - ${rootPath}`
            };
        }else if(electronsWriteResult.status === 'invalid'){
            return {
                status: "error", 
                code: 'ERR_ELECTRON_META_INVALID',
                details: `${name} - ${rootPath}`
            }
        }
        committed=true;
        return {
            status: "ok", 
                data:{
                atomMeta: atomContent,
                domain: domainData
            }
        }
    } catch (error) {
        return {
            status: 'error',
            code: 'ERR_UNKNOWN',
            details: (error as Error).message
        };
    } finally{
        if (!committed) {
            try {
                await rm(atomPath, { recursive: true, force: true });
            } catch (cleanupError) {
                console.error(`Rollback failed for ${atomPath}:`, cleanupError);
            }
        }
    }
}