import { useStudyActions, useStudyStore } from "@renderer/features/study/store/studyStore"
import { useState, type MouseEvent } from "react";
import styles from './Study.module.css'
import { useStudySessionActions, useStudySessionStore } from "@renderer/features/study/store/studySessionStore";
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { FlashcardId } from "@shared/schemas/ids.schema";
import { buildSessionResult } from "../utils/buildSessionResult";

export const FlashcardSession = () => {
    const { nextFlashcardItem, ensureFlashcardSessions, setSessionSaveState } = useStudySessionActions();
    const { completeSession } = useStudyActions();
    const flashcards = useStudyStore(state => state.flashcards);
    const activeElectronId = useWorldlineStore(state => state.atomPointer.electronId);
    const session = useStudySessionStore(state => activeElectronId ? state.flashcardsSession[activeElectronId] : undefined);
    const [isFrontCard, setIsFrontCard] = useState(true);
    if (!session || !activeElectronId) return null;

    const saveCompletedSession = async () => {
        const currentSession = useStudySessionStore.getState().flashcardsSession[activeElectronId];
        if (!currentSession?.completedAt) return;
        if (currentSession.saveState === 'saving' || currentSession.saveState === 'saved') return;

        const result = buildSessionResult(currentSession);
        if (!result) {
            setSessionSaveState(activeElectronId, 'flashcards', 'error');
            return;
        }
        setSessionSaveState(activeElectronId, 'flashcards', 'saving');
        try {
            const saveResult = await completeSession(activeElectronId, {
                kind: 'flashcards',
                items: result.items.map(({ id, attempts }) => ({
                    id,
                    attempts
                }))
            });

            const latestSession = useStudySessionStore.getState().flashcardsSession[activeElectronId];
            if (latestSession?.startedAt !== currentSession.startedAt) return;

            setSessionSaveState(
                activeElectronId,
                'flashcards',
                saveResult.status === 'ok' ? 'saved' : 'error'
            );
        } catch (error) {
            console.error(error);
            const latestSession = useStudySessionStore.getState().flashcardsSession[activeElectronId];
            if (latestSession?.startedAt !== currentSession.startedAt) return;
            setSessionSaveState(activeElectronId, 'flashcards', 'error');
        }
    };

    const nextCardHandler = async (isKnown: boolean, e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        if (session.completedAt) return;
        setIsFrontCard(true);
        nextFlashcardItem(activeElectronId, isKnown);

        const updateSession = useStudySessionStore.getState().flashcardsSession[activeElectronId];
        if (updateSession?.completedAt) {
            await saveCompletedSession();
        }
    };

    const startNewSessionHandler = () => {
        setIsFrontCard(true);
        ensureFlashcardSessions(
            activeElectronId,
            Object.keys(flashcards) as FlashcardId[],
            true
        );
    };

    if (session.completedAt) {
        const result = buildSessionResult(session);
        if (!result) return <div>Błąd obliczania wyniku sesji</div>
        return (
            <div className={styles.studyCover}>
                <h1>Wynik: {(result.mastery * 100).toFixed(1)}%</h1>
                <span>Ukończone fiszki: {result.items.length}</span>
                <span>Liczba prób: {result.totalAttempts}</span>
                <span>Za pierwszym razem: {result.firstTryKnown}/{result.initialCount}</span>
                <span>Liczba rund: {result.rounds}</span>

                {session.saveState === 'saving' && (<span>Zapisywanie postępów...</span>)}
                {session.saveState === 'error' && (<span>
                    Nie udało się zapisać wyniku sesji
                    <button type="button" onClick={saveCompletedSession}>Ponów zapis</button>
                </span>)}
                <button type="button" onClick={startNewSessionHandler}>
                    Zacznij od nowa
                </button>
            </div>
        )
    }
    const currentId = session.queue[0];
    if (!currentId) {
        return <div>Nie znaleziono aktualnej fiszki</div>
    }
    const currentCard = flashcards[currentId];
    if (!currentCard) {
        return <div>Nie znaleziono aktualnej fiszki</div>
    }
    return (
        <div className={styles.studyCover}>
            <span>Pozostało: {session.queue.length}{' z '}{session.initialCount}</span>
            <h2>Runda: {session.round}</h2>
            <span>Próba: {' '}{(session.progress[currentId]?.attempts ?? 0) + 1}</span>
            <div className={styles.flashcard} onClick={() => setIsFrontCard(prev => !prev)}>
                <span>
                    {isFrontCard ? currentCard.front : currentCard.back}
                </span>
                <div>
                    <button
                        type="button"
                        onClick={(e) => nextCardHandler(false, e)}
                    >
                        Nie wiem
                    </button>
                    <button
                        type="button"
                        onClick={(e) => nextCardHandler(true, e)}
                    >
                        Wiem
                    </button>
                </div>
            </div>
        </div>
    )
}
