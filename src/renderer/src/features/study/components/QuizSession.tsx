import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import { useStudyActions, useStudyStore } from "../store/studyStore";
import { useStudySessionActions, useStudySessionStore } from "../store/studySessionStore";
import { useState } from "react";
import { buildSessionResult } from "../utils/buildSessionResult";
import type { QuizQuestionId } from "@shared/schemas/ids.schema";
import styles from './Study.module.css';
import { checkQuizAnswers } from "../utils/checkQuizAnwsers";

export const QuizSession = () => {
    const { nextQuizItem, ensureQuizSessions, setSessionSaveState } = useStudySessionActions();
    const { completeSession } = useStudyActions();
    const quizzes = useStudyStore(state => state.quizzes);
    const activeElectronId = useWorldlineStore(state => state.atomPointer.electronId);
    const session = useStudySessionStore(state => activeElectronId ? state.quizzesSession[activeElectronId] : undefined);
    const [selectedAnswers, setSelectedAnswers] = useState<Set<number>>(() => new Set());
    const [isChecked, setIsChecked] = useState(false);
    if (!activeElectronId || !session) return null;

    const saveCompletedSession = async () => {
        const currentSession = useStudySessionStore.getState().quizzesSession[activeElectronId];
        if (!currentSession?.completedAt) return;
        if (currentSession.saveState === 'saving' || currentSession.saveState === 'saved') return;

        const result = buildSessionResult(currentSession);
        if (!result) {
            setSessionSaveState(activeElectronId, 'quizzes', 'error');
            return;
        }
        setSessionSaveState(activeElectronId, 'quizzes', 'saving');
        try {
            const saveResult = await completeSession(activeElectronId, {
                kind: 'quizzes',
                items: result.items.map(({ id, attempts }) => ({
                    id,
                    attempts
                }))
            });

            const latestSession = useStudySessionStore.getState().quizzesSession[activeElectronId];
            if (latestSession?.startedAt !== currentSession.startedAt) return;

            setSessionSaveState(
                activeElectronId,
                'quizzes',
                saveResult.status === 'ok' ? 'saved' : 'error'
            );
        } catch (error) {
            console.error(error);
            const latestSession = useStudySessionStore.getState().quizzesSession[activeElectronId];
            if (latestSession?.startedAt !== currentSession.startedAt) return;
            setSessionSaveState(activeElectronId, 'quizzes', 'error');
        }
    };

    const startNewSessionHandler = () => {
        setSelectedAnswers(new Set());
        setIsChecked(false);
        ensureQuizSessions(
            activeElectronId,
            Object.keys(quizzes) as QuizQuestionId[],
            true
        );
    };

    if (session.completedAt) {
        const result = buildSessionResult(session);
        if (!result) return <div>Błąd obliczania wyniku sesji</div>
        return (
            <div className={styles.studyCover}>
                <h1>Wynik: {(result.mastery * 100).toFixed(1)}%</h1>
                <span>Ukończone pytania: {result.items.length}</span>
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
        return <div>Nie znaleziono aktualnego pytania</div>
    }
    const question = quizzes[currentId];
    if (!question) {
        return <div>Nie znaleziono aktualnego pytania</div>
    }

    const isCorrect = checkQuizAnswers(question.answers, selectedAnswers);

    const toggleAnswer = (index: number) => {
        if (isChecked) return;

        setSelectedAnswers(prev => {
            const updated = new Set(prev);
            if (updated.has(index)) {
                updated.delete(index);
            } else {
                updated.add(index);
            }
            return updated;
        });
    };

    const handleNext = async () => {
        if (!isChecked || session.completedAt) return;
        nextQuizItem(activeElectronId, isCorrect);
        setSelectedAnswers(new Set());
        setIsChecked(false);

        const updatedSession = useStudySessionStore.getState().quizzesSession[activeElectronId];
        if (updatedSession?.completedAt) {
            await saveCompletedSession();
        }
    };

    return (
        <div className={styles.studyCover}>
            <span>Pozostało: {session.queue.length}{' z '}{session.initialCount}</span>
            <h2>Runda: {session.round}</h2>
            <span>Próba: {' '}{(session.progress[currentId]?.attempts ?? 0) + 1}</span>
            <div className={styles.quizCard}>
                <span className={styles.quizQuestionText}>
                    {question.question}
                </span>

                <div className={styles.quizAnswers}>
                    {question.answers.map((answer, index) => {
                        const selected = selectedAnswers.has(index);

                        return (
                            <label
                                key={index}
                                className={styles.quizAnswer}
                                data-selected={selected}
                                data-correct={
                                    isChecked ? answer.isCorrect : undefined
                                }
                            >
                                <input
                                    type="checkbox"
                                    checked={selected}
                                    disabled={isChecked}
                                    onChange={() => toggleAnswer(index)}
                                />
                                <span>{answer.answer}</span>
                            </label>
                        );
                    })}
                </div>

                <div className={styles.quizCardFooter}>
                    {isChecked && (
                        <span
                            className={styles.quizFeedback}
                            data-correct={isCorrect}
                        >
                            {isCorrect ? 'Poprawna odpowiedź' : 'Niepoprawna odpowiedź'}
                        </span>
                    )}
                    {!isChecked ? (
                        <button
                            type="button"
                            className={styles.quizCheckBtn}
                            disabled={selectedAnswers.size === 0}
                            onClick={() => setIsChecked(true)}
                        >
                            Sprawdź
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={isCorrect ? styles.quizNextSuccessBtn : styles.quizNextErrorBtn}
                            onClick={handleNext}
                        >
                            {session.queue.length === 1 && isCorrect ? 'Zakończ' : 'Dalej'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
