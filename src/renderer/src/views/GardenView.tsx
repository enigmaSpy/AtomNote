import { NoteMeta } from "@renderer/features/editor/components/NoteMeta"
import { NoteEditor } from "@renderer/features/editor/components/NoteEditor"
import { WorldlineLeftBar } from "@renderer/features/worldline/components/WorldlineLeftBar"
import { StudySyncManager } from "@renderer/features/study/components/StudySyncManager"
import styles from './GardenView.module.css'
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore"
import { WorldlineGraph } from "@renderer/features/graph/components/WorldlineGraph"

import { useUIStore } from "@renderer/shared/store/uiStore"

import { QuizPreview } from "@renderer/features/study/components/QuizPreview"
import { FlashcardsPreview } from "@renderer/features/study/components/FlashcardsPreview"
import { GlobalContextMenu } from "@renderer/features/worldline/components/context-menu/GlobalContextMenu"
import { ModalManager } from "@renderer/features/worldline/components/modals/ModalManager"


/**
 * Widok Ogrodu
 * 
 * @returns Zwraca wiodok Ogrodu (Notatki ustrukturyzwne)
 */
export const GardenView = () => {
  const sidePanel = useUIStore(state=>state.sidePanel);

  const atomPointer = useWorldlineStore(state => state.atomPointer);
  

  return (
      <StudySyncManager>
      <GlobalContextMenu/>
      <ModalManager/>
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
