import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import { useUIActions } from "@renderer/shared/store/uiStore";
import { useStudyActions, useStudyStore } from "../store/studyStore";
import { useStudySessionActions, useStudySessionStore } from "../store/studySessionStore";
import { useMemo, useState, type MouseEvent } from "react";
import type { QuizQuestionId } from "@shared/schemas/ids.schema";
import type { QuizQuestionDraft } from "@shared/domain/study.types";
import type { Status } from "@shared/domain/status.types";
import type { ErrorCode } from "@shared/domain/errors.types";
import { ReturnButton } from "@renderer/shared/components/ReturnButton";
import { QuizQuestionForm } from "./QuizQuestionForm";
import styles from './Study.module.css'
import { DeleteSVG, EditSVG } from "@renderer/shared/icons/AtomIcons";

export const QuizPreview = () => {
    const currentElectronId = useWorldlineStore(state => state.atomPointer.electronId);
    const { setSidePanel, setPanel, setLayout } = useUIActions();
    const quizzesDict = useStudyStore(state => state.quizzes);
    const isLoading = useStudyStore(state => state.isLoading);
    const { addStudyData, editStudyData,  deleteStudyData} = useStudyActions();
    const { closeSession } = useStudySessionActions();
    const session = useStudySessionStore(state =>currentElectronId? state.quizzesSession[currentElectronId]: undefined);

    const [searchInput, setSearchInput] = useState("");
    const [editingId, setEditingId] = useState<QuizQuestionId|null>(null);
    const [errorResultCode, setErrorResultCode] = useState<ErrorCode|null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const visibleQuestions = useMemo(()=>{
        const searchQuery = searchInput.toLowerCase();
        return Object.values(quizzesDict).filter(({id, question, answers})=>id!==editingId&&(
            question.toLowerCase().includes(searchQuery)||answers.some(({answer})=>answer.toLowerCase().includes(searchQuery))
        ));
    },[searchInput, quizzesDict, editingId]);

    if(!currentElectronId) return null;
    const isSavingSession = session?.saveState ==="saving";
    const editingQuestion = editingId?quizzesDict[editingId]:undefined;
    
    const handleSubmit = async(draft: QuizQuestionDraft):Promise<Status>=>{
        setErrorResultCode(null);
        const payload = {
            kind: 'quizzes' as const,
            content: draft
        }
        const result = editingId?await editStudyData(payload,editingId): await addStudyData(payload);
        if(result.status === 'error'){
            setErrorResultCode(result.code)
            return result;
        }
        closeSession(currentElectronId, 'quizzes');
        return {status: 'ok'};
    }
    const handleDelete = async(id: QuizQuestionId, e:MouseEvent<HTMLButtonElement>)=>{
        e.preventDefault();
        if(isDeleting||isSavingSession) return;

        setIsDeleting(true);
        setErrorResultCode(null);
        try {
            const result = await deleteStudyData(id, 'quizzes');
            if(result.status === 'error'){
                setErrorResultCode(result.code);
                return;
            }
            if(editingId === id) setEditingId(null);
            closeSession(currentElectronId, 'quizzes');
        } catch (error) {
            setErrorResultCode('ERR_QUIZ_DELETE_FAILED');
        }finally{
            setIsDeleting(false);
        }
    }

    const handleEdit = (id:QuizQuestionId, e:MouseEvent<HTMLButtonElement>)=>{
        e.preventDefault();
        if(!quizzesDict[id])return;
        setErrorResultCode(null);
        setEditingId(id);
    }
    const handleCancelEdit=()=>{
        setErrorResultCode(null);
        setEditingId(null);
    }
    const handleBack=()=>{
        setSidePanel("meta");
        setLayout("mainGarden");
        setPanel("right", {width:350});
    }
    return (
        <>
            <ReturnButton handleBack={handleBack}/>
            {errorResultCode &&(
                <div className="errorInfo" role="alert">
                    {errorResultCode}
                </div>
            )}
            <QuizQuestionForm
                key={editingId??"create"}
                initialValue={editingQuestion}
                disabled={isSavingSession||isDeleting}
                onSubmit={handleSubmit}
                onCancel={handleCancelEdit}
                onError={setErrorResultCode}
            />

            <div className={styles.searchWrapper}>
                <input
                    className="searchInput"
                    placeholder="Szukaj pytań..."
                    value={searchInput}
                    onChange={(e)=>setSearchInput(e.target.value)}
                />
            </div>
            <div className={styles.listSection}>
                <div className={styles.cardsList}>
                    {isLoading?(
                        <div className={styles.emptyListInfo}>Łatodanie pytań...</div>
                    ):(
                        visibleQuestions.map(question=>(
                            <div key={question.id} className={styles.flashcardItem}>
                                <div className={styles.cardContent}>
                                    <div className={styles.cardFront}>
                                        {question.question}
                                    </div>
                                    <ul className={styles.QuizPreviewAnswers}>
                                        {question.answers.map((answer, index)=>(
                                            <li key={index} className={styles.QuizPreviewAnswer} data-correct={answer.isCorrect}>
                                                {answer.isCorrect? 'x ':'- '}{answer.answer}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className={styles.manageWrapper}>
                                        <span className={styles.masteryBadge}>mastery: {Number(question.mastery).toFixed(2)}</span>
                                        <div className={styles.buttonsWrapper}>
                                            <button
                                                type="button"
                                                className={styles.deleteButton}
                                                disabled={isSavingSession || isDeleting }
                                                onClick={(e)=>handleDelete(question.id,e)}
                                            >
                                                <DeleteSVG className={styles.svgBtn}/>
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.editButton}
                                                disabled={isSavingSession || isDeleting }
                                                onClick={(e)=>handleEdit(question.id,e)}
                                            >
                                                <EditSVG className={styles.svgBtn}/>
                                            </button>
                                        </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    )
}
