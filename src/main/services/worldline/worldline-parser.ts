import { readJsonWithSchema, writeJsonWithSchema } from "@main/utils/json"
import { WorldlineMetaSchema, type WorldlineMeta } from "@shared/schemas/worldline.schema"
import { createWarningCollector } from "@shared/utils/warning"
import type { Dirent } from "node:fs"
import { readdir } from "node:fs/promises"
import { basename, join } from "node:path"
import type { AtomDict } from "@shared/domain/atom.types"
import type { ParsedWorldline } from "@shared/domain/worldline.types"
import { atomParse } from "../atom/atom-parser"
import { AtomReferencesSchema, ElectronLinksSchema } from "@shared/schemas/edges.schema"
import type { AtomId, ElectronId, WorldlineId } from "@shared/schemas/ids.schema"
import { randomUUID } from "node:crypto"

/**
 * Parsuje pojedyńczy worldline, czyta metadane worldline
 * 
 * @param rootPath ścieżka worldline
 * @returns obietnicę typu Parsedworldline
 */
export async function parseWorldline(rootPath: string): Promise<ParsedWorldline> {
    const collector = createWarningCollector()
    const electronToAtom:Record<ElectronId,AtomId>={};
    let atoms: AtomDict={};

    let entries: Dirent[]
    try {
        entries = await readdir(rootPath, { withFileTypes: true })
    } catch (error) {
        collector.pushWarning(rootPath, 'unreadable', `Nie można odczytać korzenia: ${(error as Error).message}`)
        return {
            worldline: {
                id: randomUUID() as WorldlineId,
                rootPath,
                domains: {},
                atoms: {},
                references: {},
                links: {},
                settings:{}
            },
            warnings: collector.warnings,
            electronToAtom
        }
    }
    const worldlineDataPath = join(rootPath, '.worldline_data')
    const worldlineMetaPath = join(worldlineDataPath, 'worldline.json')
    const worldlineMetaRes = await readJsonWithSchema(
        worldlineMetaPath,
        WorldlineMetaSchema,
        collector
    );
    let isWorldlineDirty = false;
    let worldlineMeta:WorldlineMeta;
    if (worldlineMetaRes.status === 'ok' && worldlineMetaRes.data) {
        worldlineMeta = worldlineMetaRes.data;
    }else if(worldlineMetaRes.status === 'not-found'){
        worldlineMeta = {
            id: randomUUID() as WorldlineId,
            domains: {},
            settings: {}
        };
    
        isWorldlineDirty = true;
    }else{
        worldlineMeta = {
            id: randomUUID() as WorldlineId,
            domains: {},
            settings: {}
        }
    }
    const worldlineDomains = worldlineMeta.domains;
    
    for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('__')) {
            continue;
        }
        const atom = await atomParse(entry, rootPath, collector)
        if (atom) {
            const atomDomainId = atom.meta.domainId;
            if(atomDomainId!==null){
                if(!worldlineDomains[atomDomainId]){
                    isWorldlineDirty = true;
                    collector.pushWarning(rootPath, 'unexpected-domain-id', `Zaadoptowano nieznaną domenę z atomu "${entry.name}"`);
                    worldlineMeta.domains[atomDomainId]={name: 'Adopted domain', color: '#032'}
                }
            }
            Object.values(atom.electrons).forEach(({id})=>{
                electronToAtom[id] = atom.meta.id;
            })

            atoms[atom.meta.id] = atom
        }  
    }

    if(isWorldlineDirty){
        await writeJsonWithSchema(worldlineMetaPath, WorldlineMetaSchema, worldlineMeta, collector);
    }
    
    const [referencesData, linksData] = await Promise.all([
    readJsonWithSchema(
        join(worldlineDataPath, 'references.json'),
        AtomReferencesSchema,
        //collector
    ),
    readJsonWithSchema(
        join(worldlineDataPath, 'links.json'),
        ElectronLinksSchema,
        //collector
    )
]);

const references = referencesData.status === 'ok'
    ? referencesData.data
    : {};

const links = linksData.status === 'ok'
    ? linksData.data
    : {};


    return {
        worldline: {
            id: worldlineMeta.id,
            rootPath,
            domains: worldlineMeta.domains,
            atoms,
            references,
            links,
            settings:{}        
        },
        warnings: collector.warnings,
        electronToAtom
    }
}




