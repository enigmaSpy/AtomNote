import type { StudyType } from "@shared/domain/study.types";
import type { ElectronId, FlashcardId, QuizQuestionId } from "@shared/schemas/ids.schema";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

export interface SessionTrack<TId>{
    queue: TId[];
    initialCount: number;
    round: number;
    remainingInRound: number;
}
export interface StudySessionActions{
    ensureFlashcardSessions: (electronId: ElectronId, flashcardsIds: FlashcardId[], withRestart?: boolean)=>void;
    ensureQuizSessions: (electronId: ElectronId, quizzesIds: QuizQuestionId[], withRestart?: boolean)=>void;

    nextFlashcardItem: ( electronId: ElectronId, isKnown: boolean) => void;
    nextQuizItem: ( electronId: ElectronId, isKnown: boolean) => void;
    closeSession:(electronId: ElectronId, target: StudyType) => void;
}
export interface StudySessionStore{
    flashcardsSession: Record<ElectronId, SessionTrack<FlashcardId>>,
    quizzesSession: Record<ElectronId, SessionTrack<QuizQuestionId>>,
    actions: StudySessionActions
}
const advanceTrack=<TId>(track: SessionTrack<TId>, isKnown:boolean):void=>{
    const currentId = track.queue.shift();
    if(currentId === undefined) return;
    if(!isKnown){
        track.queue.push(currentId);
    }
    track.remainingInRound -=1;
    if(track.remainingInRound === 0 && track.queue.length>0){
        track.round +=1;
        track.remainingInRound = track.queue.length
    }
}

export const useStudySessionStore = create<StudySessionStore>()(immer((set) => ({
    flashcardsSession: {},
    quizzesSession: {},
    actions: {
        ensureFlashcardSessions: (electronId, ids,withRestart=false)=>set((state)=>{
            if (ids.length === 0) return;
            const session = state.flashcardsSession[electronId];

            if(session && session.queue.length!==0&&!withRestart) return;
            state.flashcardsSession[electronId] = {
                queue: [...ids],
                initialCount: ids.length,
                round: 1,
                remainingInRound: ids.length
            };
        }),
        ensureQuizSessions: (electronId, ids,withRestart=false)=>set((state)=>{//TODO: zmiana logiki pod quizy
            if (ids.length === 0) return;
            const session = state.quizzesSession[electronId];

            if(session && session.queue.length!==0&&!withRestart) return;
            state.quizzesSession[electronId] = {
                queue: [...ids],
                initialCount: ids.length,
                round: 1,
                remainingInRound: ids.length
            };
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
        })
    }
})));

export const useStudySessionActions =()=> useStudySessionStore(state=>state.actions);