import { useStudyStore } from "@renderer/features/study/store/studyStore"
import { useState } from "react";
import styles from './Study.module.css'
import { useStudySessionActions, useStudySessionStore } from "@renderer/features/study/store/studySessionStore";
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { FlashcardId } from "@shared/schemas/ids.schema";

export const FlashcardSession = () => {
    const {nextFlashcardItem, ensureFlashcardSessions} = useStudySessionActions();
    const flashcards = useStudyStore(state=>state.flashcards)
    const activeElectronId=useWorldlineStore(state=>state.atomPointer.electronId);
    const session = useStudySessionStore(state=>state.flashcardsSession);
    const [isFrontCard, setIsFrontCard] = useState(true);
    
    if(!session || !activeElectronId) return null;
    const sessionQueue = session[activeElectronId]?.queue
    const sessionInitialLength = session[activeElectronId]?.initialCount;
    const round = session[activeElectronId]?.round;
    if(!sessionQueue) return null;
        
    const nextCardHandler=(isKnown:boolean)=>{
        setIsFrontCard(true);
        nextFlashcardItem(activeElectronId, isKnown);
    }
    const startNewSessionHandler=()=>{
        ensureFlashcardSessions(
            activeElectronId, 
            Object.keys(flashcards) as FlashcardId[],
            true
        )
    }

    return (
        <div className={styles.studyCover}>
            Pozostało: {`${sessionQueue.length} z ${sessionInitialLength}`}
            <h2>Rudna: {round}</h2>
            <>    
                {sessionQueue.length !== 0 && sessionQueue[0]!==undefined?(
                    <div 
                        className={styles.flashcard}
                        onClick={()=>setIsFrontCard(prev=>!prev)}
                    >
                        {(isFrontCard?(
                            <span>{flashcards[sessionQueue[0]]?.front}</span>
                        ):(
                            <span>{flashcards[sessionQueue[0]]?.back}</span>
                        ))}
                    </div>
                ):(
                <div>
                    <button onClick={startNewSessionHandler}>Zacznij od nowa!</button>
                </div>
                )}
                {sessionQueue.length !== 0&&(
                    <div>
                        <button onClick={()=>nextCardHandler(false)}>
                            Nie wiem
                        </button>
                        <button onClick={()=>nextCardHandler(true)}>
                            Wiem
                        </button>
                    </div>
                )}
            </>
        </div>
    )
}
