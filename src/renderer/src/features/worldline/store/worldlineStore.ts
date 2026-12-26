import { useUIStore } from '@renderer/shared/store/uiStore';
import type { AtomView } from '@shared/domain/atom.types';
import type { NodeRef } from '@shared/domain/edges.types';
import type { DeleteElectronResult, ElectronSavePayload, ElectronView } from '@shared/domain/electron.types';
import type { Status } from '@shared/domain/status.types';
import type { Domain, DomainsDict, ParsedWorldline } from '@shared/domain/worldline.types';
import type { RegistryEntryView } from '@shared/domain/worldlineRegistry.types';
import type { AtomMeta, AtomMetaPatch } from '@shared/schemas/atom.schema';
import type { ElectronMeta } from '@shared/schemas/electron.schema';
import type { AtomId, ElectronId, WorldlineId } from '@shared/schemas/ids.schema';
import { calculateAtomMastery } from '@shared/utils/mastery';
import { enableMapSet } from 'immer';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

enableMapSet();

type CreateAtomOutput = {
    atomMeta: AtomMeta
    domain: DomainsDict | null
}
export type AtomPointer =
    |{
        atomId: AtomId,
        electronId: ElectronId
    }|{
        atomId: AtomId,
        electronId: null
    }
    |{
        atomId: null,
        electronId: null
    }
interface WorldlineStoreActions{
    fetchRegistry:()=>Promise<Status>;
    openWorldline:(id: WorldlineId)=>Promise<Status>;
    createWorldline: (dirName: string, name: string)=>Promise<Status>;
    importWorldline: (rootPath: string)=>Promise<Status>;
    unregisterWorldline: (id: WorldlineId)=>Promise<Status>;

    createAtom: (atomContent:Omit<AtomMeta, 'id'|'domainId'|'createdAt'|'updatedAt'>, atomName:string, domain: Domain)=>Promise<Status>;
    renameAtom: (atomId:AtomId, newAtomName: string)=>Promise<Status>;
    deleteAtom: (atomId: AtomId)=>Promise<Status>;
    updateAtom: (atomId:AtomId, patch:AtomMetaPatch)=>Promise<Status>,

    createElectron: (atomId: AtomId, electronName: string)=>Promise<Status>;
    renameElectron: (atomId: AtomId, electronId: ElectronId, newElectronName:string)=>Promise<Status>;
    deleteElectron: (atomId: AtomId, electronId: ElectronId)=>Promise<Status>;
    updateElectronMastery: (rootPath: string, atomId: AtomId, electronId: ElectronId, meta: ElectronMeta) => void;
    saveElectron: (payload: ElectronSavePayload)=>Promise<Status>

    addTags: (atomId: AtomId, electronId: ElectronId, newTags: string[])=>Promise<Status>
    deleteTags: (atomId: AtomId, electronId: ElectronId, newTags: string[])=>Promise<Status>
    
    setAtomPointer: (pointer:AtomPointer)=>void;

    addAtomReference: (atomId: AtomId, target: NodeRef)=>Promise<Status>;
    removeAtomReference: (atomId:AtomId, taret: NodeRef)=>Promise<Status>;

    closeWorldline: ()=>void;
    clearError: ()=>void;
}
interface WorldlineStore{
    registry: RegistryEntryView[]
    worldlineData: ParsedWorldline | null;
    isLoading: boolean;
    atomPointer: AtomPointer;
    error: string|null;

    actions: WorldlineStoreActions;
}

export const useWorldlineStore = create<WorldlineStore>()(immer((set, get)=>({
    registry: [],
    worldlineData: null,
    isLoading: false,
    atomPointer: {
        atomId: null,
        electronId: null
    },
    error: null,
    
    actions:{
        fetchRegistry: async()=>{
            
            const result = await window.api.useCase.listWorldlines()
            if(result.status==='ok') set(state=>{
                state.registry = result.data
            });
            return result;
        },
        openWorldline: async(id)=>{
            const openResult = await window.api.useCase.openWorldline(id);
            if(openResult.status === 'error') return openResult;
            useUIStore.getState().actions.closeUiMode();
            set(state=>{
                state.worldlineData = openResult.data,
                state.atomPointer = {atomId: null, electronId: null},
                state.error = null
            });
            const actions = get().actions;
            await actions.fetchRegistry();
            return {status: 'ok'}
        },
        createWorldline: async(dirName, name)=>{
            const createResult = await window.api.useCase.createAndRegisterWorldline(dirName, name);
            if(createResult.status === 'error') return createResult;
            const actions = get().actions;
            const openResult = await actions.openWorldline(createResult.data.id)
            if(openResult.status === 'error') return openResult;
            return {status: 'ok'}
        },
        importWorldline: async(rootPath)=>{
            const importResult = await window.api.useCase.importWorldlineUseCase(rootPath);
            if(importResult.status === 'error') return importResult;
            const actions = get().actions;
            const openResult = await actions.openWorldline(importResult.data.id);
            if(openResult.status === 'error') return openResult;
            return {status: 'ok'}
        },
        unregisterWorldline: async(id)=>{
            const unregisterResult = await window.api.registry.unregisterWorldline(id);
            if(unregisterResult.status==='error') return unregisterResult;
            const actions = get().actions;
            await actions.fetchRegistry();
            return {status: 'ok'}
        },
        setAtomPointer: (pointer)=> {
            const {worldlineData} = get();
            const rootPath = worldlineData?.worldline.rootPath;
            if (!rootPath) return;
            set((state)=>{
                state.atomPointer = state.atomPointer.electronId === pointer.electronId?{
                    atomId: pointer.atomId,
                    electronId: null
                }:pointer
            })
        },
        createAtom: async(atomContent,atomName,domain) => {
            const rootPath = get().worldlineData?.worldline.rootPath;
            if (!rootPath) {
                return {
                    status: 'error',
                    code: 'ERR_ROOT_PATH_MISSING'
                };
            }

            const createStatus =await window.api.atom.create(rootPath, atomName, domain, atomContent);
            if (createStatus.status === 'error') {
                return createStatus;
            }
            
            if (!createStatus.data) return {
                status: 'error',
                code: 'ERR_ATOM_READ_FAILED'
            };
            const {atomMeta, domain:domainRes}: CreateAtomOutput = createStatus.data;

            const newAtomData: AtomView = {
                name: atomName,
                meta: atomMeta,
                tags: [],
                mastery: 0,
                electrons: {},
            };
            set((state) => {
                if (!state.worldlineData) return;
                if (state.worldlineData.worldline.rootPath!== rootPath) return;
                state.error = null;
                state.worldlineData.worldline.atoms[atomMeta.id] = newAtomData;
                if (domainRes) {
                    Object.assign(state.worldlineData.worldline.domains,domainRes);
                }
            });
            return { status: 'ok' };
        },

        deleteAtom:async(atomId)=> {
            const {worldlineData} = get();
            if (!worldlineData?.worldline.atoms[atomId]) return {
                status:'error', 
                code: 'ERR_ATOM_READ_FAILED'
            };
            const rootPath = worldlineData.worldline.rootPath;
            const atomName = worldlineData.worldline.atoms[atomId].name;
            if (!rootPath) return {
                status:'error', 
                code: 'ERR_ROOT_PATH_MISSING'
            };
            const deleteResult = await window.api.atom.delete(rootPath, atomName, atomId);

            if(deleteResult.status === 'error'){
                return deleteResult;
            }else{
                set((state)=>{
                    if(state.worldlineData?.worldline.rootPath !== rootPath) return;
                    const atom =state.worldlineData.worldline.atoms[atomId];
                    if (!atom) return;
                    const electronToAtom = state.worldlineData.electronToAtom;
                    for(const {id:eId} of Object.values(atom.electrons)){
                        delete electronToAtom[eId];
                    }
                    if(deleteResult.data !== undefined){
                        state.worldlineData.worldline.references = deleteResult.data
                    }
                    
                    delete state.worldlineData.worldline.atoms[atomId];
                    if(state.atomPointer.atomId === atomId){
                        state.atomPointer={
                            atomId: null,
                            electronId: null,
                        }
                    }
                })
            }
            return {status: 'ok'}
        },

        renameAtom: async(atomId, newAtomName)=>{
            const { worldlineData } = get();
            const rootPath = worldlineData?.worldline.rootPath;
            const oldAtomName = worldlineData?.worldline.atoms[atomId]?.name;
            if (!rootPath) return {
                status:'error', 
                code: 'ERR_ROOT_PATH_MISSING'
            }
            if(!oldAtomName)return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            
            const renameStatus = await window.api.atom.rename(rootPath, oldAtomName, newAtomName);
            if(renameStatus.status === 'error'){
                return renameStatus;
            }else{
                set((state)=>{
                    if(!state.worldlineData) return;
                    if(state.worldlineData.worldline.rootPath !== rootPath) return;             
                    const atom = state.worldlineData.worldline.atoms[atomId];
                    if (!atom) return;
                    atom.name = newAtomName;
                })
            }
            return {status: 'ok'}
        },
        updateAtom:async(atomId, patch)=> {
            const worldline = get().worldlineData?.worldline;
            if(!worldline)return{
                status: 'error',
                code:'ERR_WORLDLINE_NOT_FOUND'
            }
            const {rootPath} = worldline;
            const atom =worldline.atoms[atomId];
            if(!atom)return{
                status:'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            const result = await window.api.atom.update(rootPath, atom.name, atomId, patch);
            if(result.status === 'error') return result;
            const {atomMeta, domain} = result.data;
            set(state=>{
                const currentWorldline = state.worldlineData?.worldline;
                if(currentWorldline?.rootPath !== rootPath) return;
                const currentAtom = currentWorldline.atoms[atomId];
                if(!currentAtom)return;
                currentAtom.meta=atomMeta;
                if(domain){
                    Object.assign(currentWorldline.domains, domain);
                }
            })
            return {status: 'ok'}
        },
        createElectron: async(atomId, electronName)=>{
            const { worldlineData } = get();

            const rootPath = worldlineData?.worldline.rootPath;
            const atomName = worldlineData?.worldline.atoms[atomId]?.name;

            if (!rootPath) return {
                status:'error', 
                code: 'ERR_ROOT_PATH_MISSING'
            }
            if(!atomName)return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            const createResult = await window.api.electron.create(rootPath, atomName, electronName);
            if(createResult.status === 'error') return createResult;
            set((state)=>{
                if(!state.worldlineData) return;
                if(state.worldlineData.worldline.rootPath !== rootPath) return;      

                const atom = state.worldlineData.worldline.atoms[atomId];
                if(!atom) return;

                const entry = Object.entries(createResult.data).at(0);
                if(!entry) return;
                const [rawId, electronMeta] = entry;
                const electronId = rawId as ElectronId;

                const newElectron: ElectronView = {
                    ...electronMeta,
                    id: electronId,
                    ownerAtomId: atomId
                }
                atom.electrons[electronId] = newElectron;
                state.worldlineData.electronToAtom[electronId] = atomId;
            });
            return {status: 'ok'}
        },

        deleteElectron: async(atomId, electronId)=>{
            const {worldlineData} = get();
            const rootPath = worldlineData?.worldline.rootPath;
            if (!rootPath) return {
                status:'error', 
                code: 'ERR_ROOT_PATH_MISSING'
            }
            
            const atom = worldlineData.worldline.atoms[atomId];
            if(!atom)return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            const electron = atom.electrons[electronId];
            if(!electron) return {
                status: "error", 
                code: 'ERR_ELECTRON_NOT_FOUND'
            }
            const deleteResult = await window.api.electron.delete(rootPath, atom.name, electronId);
            if(deleteResult.status === 'error'){
                return deleteResult;
            }else{
                set((state)=>{
                    if(state.worldlineData?.worldline.rootPath !== rootPath) return;
                    const atom = state.worldlineData.worldline.atoms[atomId];
                    if(!atom) return;
                    if(state.atomPointer.electronId === electronId){
                        state.atomPointer ={atomId: atomId, electronId: null}
                    }
                    
                    const data:DeleteElectronResult = deleteResult.data;
                    if(data){
                        if(data.references !== undefined){
                            state.worldlineData.worldline.references = data.references
                        }
                        atom.tags = data.atomTags;
                    }
                    
                    delete atom.electrons[electronId];
                    delete state.worldlineData.electronToAtom[electronId]
                })
            }
            return {status: 'ok'}
        },

        renameElectron: async(atomId, electronId, newElectronName)=>{
            const {worldlineData} = get();
            const rootPath = worldlineData?.worldline.rootPath;
            if (!rootPath) return {
                status:'error', 
                code: 'ERR_ROOT_PATH_MISSING'
            }
            const atom = worldlineData.worldline.atoms[atomId];
            if(!atom) return {
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            const renameResult = await window.api.electron.rename(rootPath, atom.name, electronId, newElectronName);
            if(renameResult.status === 'error'){
                return renameResult;
            }else{
                set((state)=>{
                    const currentAtom = state.worldlineData?.worldline.atoms[atomId];
                    const currentElectron = currentAtom?.electrons[electronId];

                    if(!currentElectron) return;
                    currentElectron.filename = renameResult.data;
                })
            }
            return {status: 'ok'}
        },
        updateElectronMastery:(rootPath,atomId, electronId, meta)=>set(state=>{
            const worldline = state.worldlineData?.worldline;
            if(!worldline||worldline.rootPath!==rootPath) return;
            const atom = worldline.atoms[atomId];
            if(!atom) return;
            const electron = atom.electrons[electronId];
            if(!electron) return;
            electron.mastery = meta.mastery;
            electron.masteryEvaluatedAt = meta.masteryEvaluatedAt;
            electron.updatedAt = meta.updatedAt;

            atom.mastery = calculateAtomMastery(
                Object.values(atom.electrons)
            )
        }),
        saveElectron:async(payload)=>{
            const {rootPath, atomName, filename, electronId, content}=payload;
            const saveResult = await window.api.electron.save(rootPath, atomName, filename, content, electronId);
            if(saveResult.status === 'error') return saveResult;
            const result = saveResult.data
            if(!result.changed)return{
                status: 'ok'
            }
            set(state=>{
                const worldline = state.worldlineData?.worldline;
                if(!worldline)return;
                if(worldline.rootPath!==rootPath)return;
                if(result.links===null){
                    delete worldline.links[electronId];
                }else{
                    worldline.links[electronId] = result.links;
                }
            });
            return {
                status: 'ok'
            }
        },
        addTags: async (atomId, electronId, newTags)=>{
            const currentWorldline = get().worldlineData?.worldline;
            if(!currentWorldline) return{
                status: 'error',
                code: 'ERR_WORLDLINE_NOT_FOUND'
            }
            const rootPath = currentWorldline.rootPath;
            const currentAtom = currentWorldline.atoms[atomId];
            if(!currentAtom) return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            if(!currentAtom.name) return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            const currentTags = currentAtom.electrons[electronId]?.tags ?? [];
            const updatedTags = [...currentTags, ...newTags];

            const addResult = await window.api.electron.setTags(rootPath,currentAtom.name,electronId,[...new Set(updatedTags)]);
            if(addResult.status === 'error')return addResult;
            const {electronTags, atomTags} = addResult.data;

            set((state) => {
                const atom = state.worldlineData?.worldline.atoms[atomId];
                const electron = atom?.electrons[electronId];
                if (!atom || !electron) return;

                atom.tags = atomTags;
                electron.tags = electronTags;
            });
            return {status: 'ok'}
        },
        deleteTags: async (atomId, electronId, tagsToDelete): Promise<Status>=>{
            const currentWorldline = get().worldlineData?.worldline;
            if(!currentWorldline) return{
                status: 'error',
                code: 'ERR_WORLDLINE_NOT_FOUND'
            }
            const rootPath = currentWorldline.rootPath;
            const currentAtom = currentWorldline.atoms[atomId];
            if(!currentAtom) return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            if(!currentAtom.name) return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            const currentTags = currentAtom.electrons[electronId]?.tags ?? [];
            const updatedTags = currentTags.filter((currentTag) => !tagsToDelete.includes(currentTag));
            const addResult = await window.api.electron.setTags(rootPath,currentAtom.name,electronId,[...new Set(updatedTags)]);
            if(addResult.status === 'error')return addResult;
            const {electronTags, atomTags} = addResult.data;
            set((state)=>{
                const atom = state.worldlineData?.worldline.atoms[atomId];
                const electron = atom?.electrons[electronId];
                if (!atom || !electron) return;

                atom.tags = atomTags;
                electron.tags = electronTags;
            })
            return {status: 'ok'};
        },
        addAtomReference: async(atomId, target)=>{
            const {worldlineData} = get();
            if(!worldlineData) return {
                status: 'error',
                code: 'ERR_WORLDLINE_NOT_FOUND'
            }
            const rootPath = worldlineData.worldline.rootPath;
            if(!rootPath) return {
                status: 'error',
                code: 'ERR_WORLDLINE_NOT_FOUND'
            }
            const source: NodeRef ={
                type: 'atom',
                id: atomId
            }
            const atoms = worldlineData.worldline.atoms;
            if(!atoms) return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            if(atoms[atomId] === undefined)return{
                status: 'error',
                code: 'ERR_ATOM_NOT_FOUND'
            }
            if(target.type==='atom'){
                if(!Object.hasOwn(atoms, target.id))return{
                    status: 'error',
                    code: 'ERR_ATOM_NOT_FOUND'
                }
            }else{
                const ownerAtomId = worldlineData.electronToAtom[target.id];
                if(ownerAtomId===undefined){
                    return{
                        status: 'error',
                        code: 'ERR_ELECTRON_NOT_FOUND'
                    }
                }
                if(ownerAtomId === atomId){
                    return{
                        status: 'error',
                        code: 'ERR_INVALID_INPUT'
                    }
                }
            }
            const addingResult = await window.api.references.addReference(rootPath,source,target);
            if(addingResult.status === 'error')return addingResult;
            set((state)=>{
                if(state.worldlineData?.worldline.rootPath !== rootPath) return;
                state.worldlineData.worldline.references[atomId] = addingResult.data;
            })
            return {status: 'ok'}
        },
        removeAtomReference: async(atomId, target)=>{
            const {worldlineData} = get();
            if(!worldlineData) return {
                status: 'error',
                code: 'ERR_WORLDLINE_NOT_FOUND'
            }
            const rootPath = worldlineData.worldline.rootPath;
            if(!rootPath) return {
                status: 'error',
                code: 'ERR_WORLDLINE_NOT_FOUND'
            }
            const source: NodeRef ={
                type: 'atom',
                id: atomId
            }
            const removingResult = await window.api.references.removeReference(rootPath, source, target);
            if(removingResult.status === 'error') return removingResult;
            set((state)=>{
                if(state.worldlineData?.worldline.rootPath !== rootPath) return;
                if(removingResult.data === null){
                    delete state.worldlineData.worldline.references[atomId];
                }else{
                    state.worldlineData.worldline.references[atomId] = removingResult.data;
                }
            });
            
            return {status: 'ok'}
        },
        closeWorldline: ()=>{
            useUIStore.getState().actions.closeUiMode();
            set({
            worldlineData: null,
            atomPointer: {
                atomId: null,
                electronId: null
            },
            isLoading: false,
            error: null,
        })},
        clearError:()=>set({error:null}),  
    },
    
})
));

export const useWorldlineActions = ()=> useWorldlineStore((state)=>state.actions);
