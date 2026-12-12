import { useStudyStore } from '@renderer/features/study/store/studyStore';
import styles from './NoteEditor.module.css'
import { NoteTags } from './NoteTags';
import { useActiveElectronName } from '@renderer/features/worldline/hooks/useActiveElectronName';
import { useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { useStudySessionActions } from '@renderer/features/study/store/studySessionStore';
import type { FlashcardId, QuizQuestionId } from '@shared/schemas/ids.schema';
import type { StudyType } from '@shared/domain/study.types';
import { useUIActions, useUIStore } from '@renderer/shared/store/uiStore';
import { useRef } from 'react';

/**
 * Widok ten jest panelem, który umożliwa odtworzenie, stworzenie, edycję i usunięcie pytań i fiszek.
 * Umożliwia podgląd mastery
 * 
 * @returns Widok danych wybranej notatki notatki
 */
export const  NoteMeta = () => {
    const activeElectronId = useWorldlineStore(state=>state.atomPointer.electronId);
    const flashcards = useStudyStore(state=>state.flashcards);
    const isFlashcardEmpty = Object.keys(flashcards).length === 0;
    const quizzes = useStudyStore(state=>state.quizzes);
    const isQuizEmpty = Object.keys(quizzes).length === 0;
    const {ensureFlashcardSessions, ensureQuizSessions}=useStudySessionActions();
    const {setPanels, setSidePanel, setActiveUiMode} = useUIActions();
    const fileName = useActiveElectronName();
    
    const handlePreview =(type: "flashcardsPreview" | "quizzesPreview")=>{
        setPanels('left', {isCollapsed: true});
        setPanels('right', {width: 700})
        setSidePanel(type);
    }
    const handleStartSession=(targetType: StudyType)=>{
        if (!activeElectronId) return;
        
        setActiveUiMode({
            type: 'modal',
            uiType: {
                modal:'flashcardsSession'
            }
        })
        if(targetType === 'flashcards'){
            ensureFlashcardSessions(activeElectronId, (Object.keys(flashcards) as FlashcardId[]));
        }else{
            ensureQuizSessions(activeElectronId, (Object.keys(quizzes) as QuizQuestionId[]));
        }
        
    }    
    return (
        <div className={styles.noteMeta}>
            <h3>{fileName??"Błąd odczytu nazwy atomu"}</h3>
            <NoteTags/>
            <div>
                <button onClick={()=>handlePreview('flashcardsPreview')}>
                    {!isFlashcardEmpty  ? "Edytuj Fiszki":"Stwórz Fiszki"}
                </button>
                {!isFlashcardEmpty? 
                    (
                        <button onClick={()=>handleStartSession('flashcards')}>
                            ▶
                        </button>
                    ):
                    (null)
                }
            </div>

            <div>
                <button>
                    {!isQuizEmpty? "Edytuj Quiz":"Stwórz Quiz"}
                </button>
                {!isQuizEmpty? 
                    (
                        <button onClick={()=>handlePreview('quizzesPreview')}>
                            ▶
                        </button>
                    ):
                    (null)
                }
            </div>
        </div>
    )
}
