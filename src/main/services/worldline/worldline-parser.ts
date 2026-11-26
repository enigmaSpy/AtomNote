import { readJsonWithSchema, writeJsonWithSchema } from "@main/utils/json"
import { WorldlineMetaSchema, type WorldlineMeta } from "@shared/schemas/worldline"
import { createWarningCollector } from "@shared/utils/warning"
import type { Dirent } from "node:fs"
import { readdir } from "node:fs/promises"
import { basename, join } from "node:path"
import type { AtomDict, ParsedWorldline, WorldlineId } from '../../../shared/domain/types'
import { atomParse } from "../atom/atom-parser"
import { AtomReferencesSchema, ElectronLinksSchema } from "@shared/schemas/edges"
import type { AtomId, ElectronId } from "@shared/schemas/ids"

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
                id: basename(rootPath) as WorldlineId,
                name: basename(rootPath),
                rootPath,
                domains: {},
                atoms: {},
                references: {},
                links: {}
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
            domains: {},
            settings: {}
        };
    
        isWorldlineDirty = true;
    }else{
        worldlineMeta = {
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
                    worldlineMeta.domains[atomDomainId]={name: 'Adopted domain'}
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
            id: basename(rootPath) as WorldlineId,
            name: basename(rootPath),
            rootPath,
            domains: worldlineMeta.domains,
            atoms,
            references,
            links        
        },
        warnings: collector.warnings,
        electronToAtom
    }
}




