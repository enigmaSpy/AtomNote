import { useRef, useState, type FormEvent } from "react";
import type {QuizAnswer, QuizQuestion} from "@shared/schemas/quiz.schema";
import type { QuizQuestionDraft } from "@shared/domain/study.types";
import type { Status } from "@shared/domain/status.types";
import styles from "./Study.module.css";
import type { ErrorCode } from "@shared/domain/errors.types";

interface QuizQuestionFormProps {
    initialValue?: QuizQuestion | undefined;
    disabled?: boolean | undefined;
    onSubmit: (draft: QuizQuestionDraft) => Promise<Status>;
    onCancel: () => void;
    onError: (error: ErrorCode | null) => void;
}
const createAnswer = (): QuizAnswer => ({
    answer: "",
    isCorrect: false
});

export const QuizQuestionForm = ({
    initialValue,
    disabled = false,
    onSubmit,
    onCancel,
    onError
}: QuizQuestionFormProps) => {
    const [question, setQuestion] = useState(initialValue?.question ?? "");
    const [answers, setAnswers] = useState<QuizAnswer[]>(() => initialValue
            ?.answers.map(answer => ({ ...answer }))
            ?? [createAnswer(), createAnswer()]
    );
    const [isSaving, setIsSaving] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(true);

    const questionRef = useRef<HTMLTextAreaElement>(null);
    const isFormDisabled = isSaving || disabled;

    const addAnswer = () => {
        setAnswers(prev => [...prev, createAnswer()]);
    };
    const removeAnswer = (index: number) => {
        if (answers.length <= 2) return;
        setAnswers(prev =>prev.filter((_, i) => i !== index));
    };
    const updateAnswer = (index: number, patch: Partial<QuizAnswer>) => {
        setAnswers(prev =>prev.map((answer, i)=>i===index?{...answer, ...patch }:answer));
    };
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isFormDisabled) return;
        onError(null);
        const trimmedQuestion = question.trim();
        const trimmedAnswers = answers.map(answer => ({
            ...answer,
            answer: answer.answer.trim()
        }));

        if (!trimmedQuestion) {
            onError('ERR_QUESTION_CONTENT_EMPTY');
            questionRef.current?.focus();
            return;
        }

        if (trimmedAnswers.some(answer => !answer.answer)) {
            onError('ERR_QUESTION_ANSWERS_INCOMPLETE');
            return;
        }

        if (!trimmedAnswers.some(answer => answer.isCorrect)) {
            onError('ERR_QUESTION_NO_CORRECT_ANSWER');
            return;
        }

        const uniqueAnswers = new Set(
            trimmedAnswers.map(answer =>
                answer.answer.toLowerCase()
            )
        );

        if (uniqueAnswers.size !== trimmedAnswers.length) {
            onError('ERR_QUESTION_ANSWERS_DUPLICATE');
            return;
        }

        setIsSaving(true);

        try {
            const result = await onSubmit({
                question: trimmedQuestion,
                answers: trimmedAnswers
            });

            if (result.status === "error") {
                onError(result.code);
                return;
            }

            if (initialValue) {
                onCancel();
            } else {
                setQuestion("");
                setAnswers([createAnswer(), createAnswer()]);
                questionRef.current?.focus();
            }
        } catch {
            onError('ERR_WRITE_FAILED');
        } finally {
            setIsSaving(false);
        }
    };
    const handleHide=()=>{
        if(initialValue) return
        setIsFormOpen(prev=>!prev);
    }
    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <h2 className={styles.formTitle} onClick={handleHide}>{initialValue ? "Edytuj pytanie" : "Dodaj nowe pytanie"}</h2>
            <div className={styles.formActions} data-form-open={isFormOpen}>
                <div className={styles.inputsGroup}>
                    <textarea
                        className={`${styles.textareas} textarea`}
                        rows={2}
                        placeholder="Treść pytania"
                        ref={questionRef}
                        value={question}
                        disabled={isFormDisabled}
                        onChange={e => setQuestion(e.target.value)}
                    />
                    {answers.map((answer, index) => (
                        <div key={index} className={styles.quizAnswerRow}>
                            <input
                                type="checkbox"
                                className={styles.quizAnswerCheckbox}
                                checked={answer.isCorrect}
                                disabled={isFormDisabled}
                                aria-label="Poprawna odpowiedź"
                                title="Poprawna odpowiedź"
                                onChange={e => updateAnswer(index, {
                                    isCorrect: e.target.checked
                                })}
                            />

                            <input
                                type="text"
                                className={`input ${styles.quizAnswerInput}`}
                                placeholder={`Odpowiedź ${index + 1}`}
                                value={answer.answer}
                                disabled={isFormDisabled}
                                onChange={e => updateAnswer(index, {
                                    answer: e.target.value
                                })}
                            />

                            <button
                                type="button"
                                className={styles.removeAnswerBtn}
                                disabled={answers.length <= 2 || isFormDisabled}
                                title="Usuń odpowiedź"
                                onClick={() => removeAnswer(index)}
                            >
                                x
                            </button>
                        </div>
                    ))}

                    
                </div>
                <div className={styles.buttonsActionQuiz}>
                    <button
                    type="button"
                    className={`btn btn-sm ${styles.addAnswerBtn}`}
                    disabled={isFormDisabled}
                    onClick={addAnswer}
                >
                    + Dodaj odpowiedź
                </button>
                {!initialValue ? (
                    <button
                        type="submit"
                        className="btn-submit"
                        disabled={isFormDisabled}
                    >
                        Dodaj pytanie
                    </button>
                    ) : (
                        <div className={styles.editButtonsWrapper}>
                            <button
                                type="button"
                                disabled={isFormDisabled}
                                onClick={onCancel}
                            >
                                Anuluj
                            </button>
                            <button
                                type="submit"
                                className={`btn-submit ${styles.submitButton}`}
                                disabled={isFormDisabled}
                            >
                                Aktualizuj pytanie
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </form>
    );
};