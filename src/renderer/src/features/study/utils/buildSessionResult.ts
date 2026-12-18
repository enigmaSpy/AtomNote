import { calculateAverageMastery, calculateItemMastery } from "@shared/utils/mastery";
import type { SessionTrack } from "../store/studySessionStore";

export interface SessionItemResult<TId extends string>{
    id: TId,
    attempts: number;
    mastery: number;
}

export interface SessionResult<TId extends string>{
    items: SessionItemResult<TId>[];

    initialCount: number;
    totalAttempts: number;
    firstTryKnown: number;
    mastery: number;
    rounds: number;
    startedAt: string;
    completedAt: string;
}

export function buildSessionResult<TId extends string>(track:SessionTrack<TId>):SessionResult<TId>|null{
    if(track.queue.length!==0||!track.completedAt) return null;
    const items: SessionItemResult<TId>[]=[];

    for(const id of Object.keys(track.progress) as TId[]){
        const progress = track.progress[id];
        if(!progress?.isKnown) continue;
        items.push({
            id,
            attempts: progress.attempts,
            mastery: calculateItemMastery(progress.attempts)
        });
    }

    if(items.length !== track.initialCount)return null;
    return{
        items,
        initialCount: track.initialCount,
        totalAttempts: items.reduce((sum,item)=>sum+item.attempts,0),
        firstTryKnown: items.filter(item=>item.attempts===1).length,
        mastery: calculateAverageMastery(items.map(item=>item.mastery)),
        rounds: track.round,
        startedAt: track.startedAt,
        completedAt: track.completedAt,
    }
}