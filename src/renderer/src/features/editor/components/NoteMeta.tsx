import { useStudyStore } from '@renderer/features/study/store/studyStore';
import styles from './NoteEditor.module.css'
import { NoteTags } from './NoteTags';
import { useActiveElectronName } from '@renderer/features/worldline/hooks/useActiveElectronName';
import { useWorldlineActions, useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { useStudySessionActions } from '@renderer/features/study/store/studySessionStore';
import type { FlashcardId, QuizQuestionId } from '@shared/schemas/ids.schema';
import type { StudyType } from '@shared/domain/study.types';
import { useUIActions } from '@renderer/shared/store/uiStore';
import { ReturnButton } from '@renderer/shared/components/ReturnButton';

/**
 * Widok ten jest panelem, który umożliwa odtworzenie, stworzenie, edycję i usunięcie pytań i fiszek.
 * Umożliwia podgląd mastery
 * 
 * @returns Widok danych wybranej notatki notatki
 */
export const  NoteMeta = () => {
    const activeElectronId = useWorldlineStore(state=>state.atomPointer.electronId);
    const flashcards = useStudyStore(state=>state.flashcards);
    const {setAtomPointer} = useWorldlineActions();
    const isFlashcardEmpty = Object.keys(flashcards).length === 0;
    const quizzes = useStudyStore(state=>state.quizzes);
    const isQuizEmpty = Object.keys(quizzes).length === 0;
    const {ensureFlashcardSessions, ensureQuizSessions}=useStudySessionActions();
    const {setPanel, setSidePanel, setActiveUiMode, setLayout} = useUIActions();
    const fileName = useActiveElectronName();
    
    const handlePreview =(type: "flashcardsPreview" | "quizzesPreview")=>{
        setLayout('studyPreview');
        setPanel('right', {width: 700})
        setSidePanel(type);
    }
    const handleStartSession=(targetType: StudyType)=>{
        if (!activeElectronId) return;
        
        setActiveUiMode({
            type: 'modal',
            uiType: {
                modal:targetType==='flashcards'?'flashcardsSession':'quizzesSession'
            }
        })
        if(targetType === 'flashcards'){
            ensureFlashcardSessions(activeElectronId, (Object.keys(flashcards) as FlashcardId[]));
        }else{
            ensureQuizSessions(activeElectronId, (Object.keys(quizzes) as QuizQuestionId[]));
        }
        
    }
    const handleBack =()=>{
        setSidePanel('meta');
        setLayout('mainGarden');
        setAtomPointer({atomId:null, electronId: null})
    }   
    return (
        <>
            <ReturnButton ownText='Powrót do widoku grafu' handleBack={handleBack}/>
            <h3>{fileName??"Błąd odczytu nazwy atomu"}</h3>
            <NoteTags/>
            <div className={styles.studyPanel}>
                <button onClick={()=>handlePreview('flashcardsPreview')} className='btn'>
                    {!isFlashcardEmpty  ? "Edytuj Fiszki":"Stwórz Fiszki"}
                </button>
                
                <button 
                    onClick={()=>handleStartSession('flashcards')} className='btn'
                    disabled={isFlashcardEmpty}
                >
                    Rozpocznij Sesję
                </button>
                
            </div>
            <div className={styles.studyPanel}>
                <button onClick={()=>handlePreview('quizzesPreview')} className='btn'>
                    {!isQuizEmpty? "Edytuj Quiz":"Stwórz Quiz"}
                </button>
                
                <button 
                    onClick={()=>handleStartSession('quizzes')} className='btn'
                    disabled={isQuizEmpty}
                >
                    Rozpocznij Sesję
                </button>
                    
            </div>
        </>
    )
}
