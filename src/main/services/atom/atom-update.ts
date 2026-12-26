import { readJsonWithSchema, writeJsonWithSchema } from '@main/utils/json';
import type { AtomMutationOutput } from '@shared/domain/atom.types';
import type { Status } from '@shared/domain/status.types'
import type { DomainsDict } from '@shared/domain/worldline.types';
import { AtomMetaPatchSchema, AtomMetaSchema, type AtomMeta, type AtomMetaPatch } from '@shared/schemas/atom.schema'
import type { AtomId, DomainId } from '@shared/schemas/ids.schema'
import { join } from 'node:path';
import { assignDomain } from '../worldline/worldline-domain-add';

export async function updateAtomMeta(
    rootPath: string,
    atomName: string,
    atomId: AtomId,
    patch: AtomMetaPatch
): Promise<Status<AtomMutationOutput>> {
    const parsedPatch = AtomMetaPatchSchema.safeParse(patch);
    if(!parsedPatch.success)return{
        status: 'error',
        code:'ERR_INVALID_INPUT'
    }

    const atomMetaPath = join(rootPath,atomName,'.atom_data','atom.json');
    const readResult = await readJsonWithSchema(atomMetaPath, AtomMetaSchema);

    if(readResult.status === 'not-found')return{
        status: 'error',
        code: 'ERR_ATOM_META_NOT_FOUND',
        details: atomMetaPath
    }
    if(readResult.status === 'invalid') return{
        status: 'error',
        code: 'ERR_ATOM_META_INVALID',
        details: atomMetaPath
    }

    const currentMeta = readResult.data;
    if(currentMeta.id !== atomId)return {
        status: 'error',
        code: 'ERR_ATOM_INVALID',
        details: atomMetaPath
    };

    const {description, domain }= parsedPatch.data;
    let nextDomainId = currentMeta.domainId;
    let domainData: DomainsDict|null=null;
    if(domain===null){
        nextDomainId=null;
    }else if(domain!==undefined){
        const domainResult = await assignDomain(rootPath, domain.name, domain.color);
        if(domainResult.status ==='error') return domainResult;
        const domainId = Object.keys(domainResult.data)[0] as DomainId;

        if(!domainId)return{
            status: 'error',
            code: 'ERR_WORLDLINE_INVALID'
        }
        nextDomainId = domainId;
        domainData = domainResult.data;
    }
    const nextDescription = description ?? currentMeta.description;
    if(nextDescription===currentMeta.description&&nextDomainId ===currentMeta.domainId)return{
        status: 'ok',
        data: {
            atomMeta: currentMeta,
            domain: domainData
        }
    }
    const updatedMeta: AtomMeta ={
        ...currentMeta,
        description: nextDescription,
        domainId: nextDomainId,
        updatedAt: new Date().toISOString()
    }
    const writeResult = await writeJsonWithSchema(atomMetaPath, AtomMetaSchema, updatedMeta);
    if(writeResult.status !=='ok')return {
        status: 'error',
        code: writeResult.status === 'invalid'
            ? 'ERR_ATOM_META_INVALID'
            : 'ERR_ATOM_META_WRITE_FAILED',
        details: atomMetaPath
    };
    return {
        status: 'ok',
        data: {
            atomMeta: updatedMeta,
            domain: domainData
        }
    };
}
