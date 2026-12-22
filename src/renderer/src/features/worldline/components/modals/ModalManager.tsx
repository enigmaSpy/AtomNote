import { Modal } from '@renderer/shared/ui/Modal'
import { CreateAtomModal } from './CreateAtomModal'
import { FlashcardSession } from '@renderer/features/study/components/FlashcardSession'
import { QuizSession } from '@renderer/features/study/components/QuizSession'
import { ReferenceAtomModal } from './ReferenceAtomModal'
import { ReferenceElectronModal } from './ReferenceElectronModal'
import { useUIActions, useUIStore } from '@renderer/shared/store/uiStore'
import { WormholeModal } from './WormholeModal'

export const ModalManager = () => {
    const uiModal = useUIStore(state=>{
        return state.uiMode?.type==='modal'? state.uiMode.uiType:null
    })
    const {closeUiMode} = useUIActions()

    if(!uiModal?.modal) return;
    return (
        <Modal isOpen={uiModal !==null} onClose={closeUiMode}>
            {uiModal.modal === 'createAtom' && <CreateAtomModal />}
            {uiModal.modal === 'flashcardsSession' && <FlashcardSession />}
            {uiModal.modal === 'quizzesSession' && <QuizSession />}
            {uiModal.modal === 'referenceAtom' && <ReferenceAtomModal atomId={uiModal.sourceAtomId}/>}
            {uiModal.modal === 'referenceElectron' && <ReferenceElectronModal atomId={uiModal.sourceAtomId}/>}
            {uiModal.modal === 'wormhole' && <WormholeModal sourceElectronId={uiModal.sourceElectronId} targetType={uiModal.targetType}/>}
        </Modal>
    )
}
