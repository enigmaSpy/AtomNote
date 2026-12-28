import type { Status } from "@shared/domain/status.types";
import type { JournalDate, StreamData, StreamPointer } from "@shared/domain/stream.types";
import { getLocalJournalDate } from "@shared/utils/getLocalJournalDate";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

interface StreamActions {
    initializeStream: (rootPath: string)=>Promise<Status>;
    openStream: ()=>Promise<Status>;
    setStreamPointer: (pointer: StreamPointer) => void;

    createQuickNote: (name: string) => Promise<Status>;
    renameQuickNote: (filename: string, newName: string) => Promise<Status>;
    deleteQuickNote: (filename: string) => Promise<Status>;
    saveQuickNote: (filename: string,content: string) => Promise<Status>;

    saveJournalEntry: (date: JournalDate,content: string) => Promise<Status>;
}

interface StreamStore {
    streamData: StreamData | null;
    streamPointer: StreamPointer;
    isLoading: boolean;
    actions: StreamActions;
}

export const useStreamStore =create<StreamStore>()(immer((set,get)=>({
    streamData: null,
    streamPointer: null,
    isLoading: false,
    actions:{
        initializeStream: async(rootPath)=>{
            const result = await window.api.stream.initialize(rootPath);
            if(result.status === 'error') return result;
            set({
                streamData: null,
                streamPointer: null
            });
            return get().actions.openStream();
        },
        openStream: async()=>{
            set({isLoading: true});
            try {
                const result = await window.api.stream.open();
                if(result.status === 'error') return result;
                set({
                    streamData: result.data,
                    streamPointer:{
                        type: 'journal',
                        date: getLocalJournalDate()
                    }
                });
                return {status: 'ok'}
            } catch (error) {
                return{
                    status: 'error',
                    code: 'ERR_UNKNOWN',
                    details: String(error)
                }
            }finally{
                set({isLoading: false});
            }
        },
        setStreamPointer: (pointer)=>set({streamPointer: pointer}),
        createQuickNote: async(name)=>{
            const stream = get().streamData;
            if(!stream) return{
                status: 'error',
                code: 'ERR_STREAM_NOT_CONFIGURED'
            }
            const result = await window.api.stream.notes.create(name);
            if(result.status==='error') return result;
            const note = result.data;
            set(state=>{
                if(state.streamData?.rootPath!==stream.rootPath) return;
                state.streamData.notes.unshift(note);
                state.streamPointer={
                    type: 'note',
                    filename: note.filename
                }
            });
            return {status: 'ok'}
        },
        renameQuickNote:async(filename, newName)=>{
            const stream = get().streamData;
            if (!stream) return {
                status: 'error',
                code: 'ERR_STREAM_NOT_CONFIGURED'
            };
            const result = await window.api.stream.notes.rename(filename, newName);
            if(result.status === 'error') return result;
            const newFilename = result.data;
            set(state=>{
                if(state.streamData?.rootPath!==stream.rootPath)return;
                const note = state.streamData.notes.find(note=>note.filename===filename);
                if(note){
                    note.filename =newFilename;
                }
                const pointer = state.streamPointer;
                if(pointer?.type==='note'&&pointer.filename===filename){
                    pointer.filename = newFilename;
                }
            })
            return {status: 'ok'}
        },
        deleteQuickNote: async(filename)=>{
            const stream = get().streamData;
            if (!stream) return {
                status: 'error',
                code: 'ERR_STREAM_NOT_CONFIGURED'
            };
            const result = await window.api.stream.notes.delete(filename);
            if(result.status === 'error') return result;
            set(state=>{
                if(state.streamData?.rootPath!==stream.rootPath)return;
                state.streamData.notes = state.streamData.notes.filter(note=>note.filename!==filename);
                const pointer = state.streamPointer;
                if(pointer?.type === 'note'&&pointer.filename === filename){
                    state.streamPointer={
                        type: 'journal',
                        date: getLocalJournalDate()
                    }
                }
            })
            return {status: 'ok'}
        },
        saveQuickNote: async(filename, content)=>{
            const stream = get().streamData;
            if(!stream)return {
                status: 'error',
                code: 'ERR_STREAM_NOT_CONFIGURED'
            };
            const result = await window.api.stream.notes.save(filename,content);
            if (result.status === 'error') return result;

            set(state=>{
                if(state.streamData?.rootPath !== stream.rootPath) return;
                const notes = state.streamData.notes;
                const index = notes.findIndex(note=>note.filename ===filename);
                if(index === -1)return;
                notes.splice(index,1);
                notes.unshift(result.data);
            })
            return {status: 'ok'}
        },
        saveJournalEntry: async (date, content) => {
            const stream = get().streamData;
            if (!stream) return {
                status: 'error',
                code: 'ERR_STREAM_NOT_CONFIGURED'
            };
            const result = await window.api.stream.journal.save(date,content);
            if (result.status === 'error') return result;

            set(state => {
                if (state.streamData?.rootPath !== stream.rootPath) return;
                const dates = state.streamData.journalDates;
                if(!dates.includes(date)){
                    dates.unshift(date);
                }
            });
            return {status: 'ok'}
        }
    }
})));

export const useStreamActions =()=> useStreamStore(state=>state.actions);