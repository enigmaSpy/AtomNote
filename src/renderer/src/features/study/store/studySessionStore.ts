import type { StudyType } from "@shared/domain/study.types";
import type { ElectronId, FlashcardId, QuizQuestionId } from "@shared/schemas/ids.schema";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

export type SessionSaveState =
    | 'idle'
    | 'saving'
    | 'saved'
    | 'error';
export interface ItemProgress {
    attempts: number;
    isKnown: boolean;
}
export interface SessionTrack<TId extends string>{
    queue: TId[];
    initialCount: number;
    round: number;
    remainingInRound: number;
    progress: Partial<Record<TId, ItemProgress>>;
    startedAt: string;
    completedAt: string | null;
    saveState: SessionSaveState;
}
export interface StudySessionActions{
    ensureFlashcardSessions: (electronId: ElectronId, flashcardsIds: FlashcardId[], withRestart?: boolean)=>void;
    ensureQuizSessions: (electronId: ElectronId, quizzesIds: QuizQuestionId[], withRestart?: boolean)=>void;

    setSessionSaveState:(electronId: ElectronId, target: StudyType, saveState: SessionSaveState)=>void,


    nextFlashcardItem: ( electronId: ElectronId, isKnown: boolean) => void;
    nextQuizItem: ( electronId: ElectronId, isKnown: boolean) => void;
    closeSession:(electronId: ElectronId, target: StudyType) => void;
}
export interface StudySessionStore{
    flashcardsSession: Record<ElectronId, SessionTrack<FlashcardId>>,
    quizzesSession: Record<ElectronId, SessionTrack<QuizQuestionId>>,
    actions: StudySessionActions,
}
const createTrack=<TId extends string>(ids: TId[]): SessionTrack<TId>=> {
    const uniqueIds = [...new Set(ids)];
    return {
        queue: uniqueIds,
        initialCount: uniqueIds.length,
        round: 1,
        remainingInRound: uniqueIds.length,
        progress: {},
        startedAt: new Date().toISOString(),
        completedAt: null,
        saveState: 'idle'
    };
}
const advanceTrack=<TId extends string>(track: SessionTrack<TId>, isKnown:boolean):void=>{
    const currentId = track.queue.shift();
    if(currentId === undefined) return;
    const previousProgress = track.progress[currentId];
    track.progress[currentId] = {
        attempts: (previousProgress?.attempts ?? 0) + 1,
        isKnown
    };
    if(!isKnown){
        track.queue.push(currentId);
    }
    track.remainingInRound-=1;
    if(track.queue.length===0){
        track.completedAt = new Date().toISOString();
        return;
    }
    if(track.remainingInRound===0){
        track.round+=1;
        track.remainingInRound = track.queue.length;
    }
}

export const useStudySessionStore = create<StudySessionStore>()(immer((set) => ({
    flashcardsSession: {},
    quizzesSession: {},
    actions: {
        ensureFlashcardSessions: (electronId, ids, withRestart = false) => set(state => {
            if (ids.length === 0) return;
            const session =state.flashcardsSession[electronId];

            if (session && !withRestart) return;
            state.flashcardsSession[electronId] = createTrack(ids);
        }),
        ensureQuizSessions: (electronId, ids,withRestart=false)=>set((state)=>{
            if (ids.length === 0) return;
            const session = state.quizzesSession[electronId];

            if(session && !withRestart) return;
            state.quizzesSession[electronId]=createTrack(ids);
        }),
        nextFlashcardItem: (electronId, isKnown) => set((state)=>{
            const session = state.flashcardsSession[electronId];
            if(!session) return;
            advanceTrack(session, isKnown);
        }),
        nextQuizItem: (electronId, isKnown) => set((state)=>{
            const session = state.quizzesSession[electronId];
            if(!session) return;
            advanceTrack(session, isKnown);
        }),
        closeSession:(electronId, target)=>set((state)=>{
            const session = target === 'flashcards'?state.flashcardsSession :state.quizzesSession;
            if(!Object.hasOwn(session, electronId)) return;
            delete session[electronId];
        }),
        setSessionSaveState:(electronId, target, saveState)=>set(state=>{
            const session = target === 'flashcards'
                ? state.flashcardsSession[electronId]
                : state.quizzesSession[electronId];

            if(!session) return;
            session.saveState = saveState;
        })
    }
})));

export const useStudySessionActions =()=> useStudySessionStore(state=>state.actions);