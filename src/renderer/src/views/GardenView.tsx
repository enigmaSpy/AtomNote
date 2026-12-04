import { NoteMeta } from "@renderer/features/editor/components/NoteMeta"
import { NoteEditor } from "@renderer/features/editor/components/NoteEditor"
import { WorldlineLeftBar } from "@renderer/features/worldline/components/WorldlineLeftBar"
import { StudySyncManager } from "@renderer/features/study/components/StudySyncManager"
import { Modal } from "@renderer/shared/ui/Modal"
import styles from './GardenView.module.css'
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore"
import { WorldlineGraph } from "@renderer/features/graph/components/WorldlineGraph"
import { CreateAtomModal } from "@renderer/features/worldline/components/modals/CreateAtomModal"

import { useUIActions, useUIStore } from "@renderer/shared/store/uiStore"
import { FlashcardSession } from "@renderer/features/study/components/FlashcardSession"
import { QuizPreview } from "@renderer/features/study/components/QuizPreview"
import { FlashcardsPreview } from "@renderer/features/study/components/FlashcardsPreview"
import { GlobalContextMenu } from "@renderer/features/worldline/components/context-menu/GlobalContextMenu"
import { ReferenceAtomModal } from "@renderer/features/worldline/components/modals/ReferenceAtomModal"
import { ReferenceElectronModal } from "@renderer/features/worldline/components/modals/ReferenceElectronModal"

/**
 * Widok Ogrodu
 * 
 * @returns Zwraca wiodok Ogrodu (Notatki ustrukturyzwne)
 */
export const GardenView = () => {
  const activeModal = useUIStore(state=>state.activeModal);
  const sidePanel = useUIStore(state=>state.sidePanel);
  const {setModalType} = useUIActions();

  const atomPointer = useWorldlineStore(state => state.atomPointer);
  

  //TODO: Przenieść logikę renderowania Grafu do głównego widoku
  return (
      <StudySyncManager>
      <GlobalContextMenu/>
      <Modal isOpen={activeModal !==null} onClose={()=>setModalType(null)}>
        {activeModal === 'createAtom' && <CreateAtomModal />}
        {activeModal === 'flashcardsSession' && <FlashcardSession />}
        {activeModal === 'quizzesSession' && <QuizPreview />}
        {activeModal === 'referenceAtom' && <ReferenceAtomModal/>}
        {activeModal === 'referenceElectron' && <ReferenceElectronModal/>}
      </Modal>
      <main className={styles.gardenView}>
          <WorldlineLeftBar collapsed={sidePanel!=='meta'}/>
          {atomPointer.electronId? (
            <>
                <NoteEditor/>
                {sidePanel === 'flashcardsPreview' && <FlashcardsPreview />}
                {sidePanel === 'meta' && <NoteMeta />}
                {sidePanel === 'quizzesPreview' && <QuizPreview />}
            </>
          ):(
            <WorldlineGraph/>
          )}
      </main>
      <div>
        tutaj będzie mini terminal
      </div>
    </StudySyncManager>
  )
}
