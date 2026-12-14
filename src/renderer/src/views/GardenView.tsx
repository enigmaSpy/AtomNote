import { NoteMeta } from "@renderer/features/editor/components/NoteMeta"
import { NoteEditor } from "@renderer/features/editor/components/NoteEditor"
import { WorldlineLeftBar } from "@renderer/features/worldline/components/WorldlineLeftBar"
import { StudySyncManager } from "@renderer/features/study/components/StudySyncManager"
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore"
import { WorldlineGraph } from "@renderer/features/graph/components/WorldlineGraph"

import { useUIStore } from "@renderer/shared/store/uiStore"

import { QuizPreview } from "@renderer/features/study/components/QuizPreview"
import { FlashcardsPreview } from "@renderer/features/study/components/FlashcardsPreview"
import { WorkspaceLayout } from "@renderer/layouts/WorkspaceLayout"
import { AtomGraphMeta } from "@renderer/features/graph/components/AtomGraphMeta"
import { AtomGraph } from "@renderer/features/graph/components/AtomGraph"

/**
 * Widok Ogrodu
 * 
 * @returns Zwraca wiodok Ogrodu (Notatki ustrukturyzwne)
 */
export const GardenView = () => {
  return (
    <StudySyncManager>
      <WorkspaceLayout
        sidebar={<WorldlineLeftBar/>}
        content={<GardenViewManager/>}
        rightPanel={<RightPanelManager/>}
      />
    </StudySyncManager>
  )
}
const GardenViewManager = ()=>{
  const atomPointer = useWorldlineStore(state => state.atomPointer);
  const sidePanel = useUIStore(state=>state.sidePanel);
  return(
    <>
      {atomPointer.electronId? (
            <NoteEditor/>
          ):(
            sidePanel==='atomGraph'?<AtomGraph/>:<WorldlineGraph/>
          )}
    </>
  )
}

const RightPanelManager = () => {
  const sidePanel = useUIStore(state => state.sidePanel);
  const atomPointer = useWorldlineStore(state => state.atomPointer);

  if (!atomPointer.electronId&&sidePanel!=='atomGraph') {
    return null
  }

  switch (sidePanel) {
    case 'flashcardsPreview':
      return <FlashcardsPreview />
    case 'meta':
      return <NoteMeta />
    case 'quizzesPreview':
      return <QuizPreview />
    case 'atomGraph':
      return <AtomGraphMeta/>
    default:
      return null
  }
}