import type { Status } from "@shared/domain/status.types";
import { type CodeSourcePatch, type CodeSourceRegistry } from "@shared/schemas/codeSources.schema";
import type { CodeSourceId } from "@shared/schemas/ids.schema";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

interface CodeSourceStoreActions{
    loadSources: ()=> Promise<Status>;
    registerSource: (id:CodeSourceId, label: string, rootPath: string)=>Promise<Status>;
    updateSource:(id: CodeSourceId, patch: CodeSourcePatch)=>Promise<Status>;
    unregisterSource:(id:CodeSourceId)=>Promise<Status>;
}

interface CodeSourceStore{
    sources: CodeSourceRegistry['sources'];
    isLoading: boolean;
    actions: CodeSourceStoreActions;
}

export const useCodeSourceStore = create<CodeSourceStore>()(immer((set) => ({
        sources: {},
        isLoading: false,
        actions: {
            loadSources:async()=>{
                set({
                    isLoading: true
                });
                try {
                    const getRegistryResult=await window.api.codeSources.getCodeSourceRegistry();
                    if(getRegistryResult.status === 'error')return getRegistryResult;
                    set({
                        sources: getRegistryResult.data.sources
                    })
                    return {status: 'ok'}
                } catch (error) {
                    console.warn(error);
                    return {status: 'error', code: 'ERR_UNKNOWN'}
                }finally{
                    set({
                        isLoading: false
                    });
                }
            },
            registerSource:async(id, label, rootPath)=>{
                const result = await window.api.codeSources.registerCodeSource(id, label, rootPath);
                if(result.status === 'error') return result;
                set(state=>{
                    state.sources[result.data.id]=result.data
                });
                return {status: 'ok'}
            },
            updateSource:async(id, patch)=>{
                const result = await window.api.codeSources.updateCodeSource(id, patch);
                if(result.status==='error') return result;
                set(state=>{
                    state.sources[id]=result.data;
                });
                return {status: 'ok'}
            },
            unregisterSource:async(id)=>{
                const result = await window.api.codeSources.unregisterCodeSource(id);
                if(result.status==='error') return result;
                set(state=>{
                    delete state.sources[id];
                });
                return {status: 'ok'}
            }
        }
    }))
);

export const useCodeSourceStoreActions =()=>useCodeSourceStore((state)=>state.actions);
