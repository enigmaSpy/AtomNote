import {
  AddAtomBondSVG,
  AddCovalentAtomSVG,
  AddElectronSVG
} from '@renderer/shared/icons/AtomIcons'
import { useUIActions } from '@renderer/shared/store/uiStore'
import type { AtomId } from '@shared/schemas/ids.schema'
import type { JSX, MouseEvent } from 'react'
import styles from './AtomTree.module.css'

interface AtomRowActionsProps {
  atomId: AtomId
}

export const AtomRowActions = ({ atomId }: AtomRowActionsProps): JSX.Element => {
  const { setActiveUiMode } = useUIActions()

  const handleCreateElectron = (e: MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation()
    setActiveUiMode({
      type: 'createElectron',
      atomId
    })
  }

  const handleReferenceElectron = (e: MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation()
    setActiveUiMode({
      type: 'modal',
      uiType: {
        modal: 'referenceElectron',
        sourceAtomId: atomId
      }
    })
  }

  const handleReferenceAtom = (e: MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation()
    setActiveUiMode({
      type: 'modal',
      uiType: {
        modal: 'referenceAtom',
        sourceAtomId: atomId
      }
    })
  }

  return (
    <div className={styles.atomActions} role="group" aria-label="Akcje atomu">
      <button
        type="button"
        className="icon-btn"
        aria-label="Dodaj elektron"
        onClick={handleCreateElectron}
      >
        <AddElectronSVG />
      </button>
      <button
        type="button"
        className="icon-btn"
        aria-label="Dodaj elektron kowalencyjny"
        onClick={handleReferenceElectron}
      >
        <AddCovalentAtomSVG />
      </button>
      <button
        type="button"
        className="icon-btn"
        aria-label="Dodaj splątanie atomowe"
        onClick={handleReferenceAtom}
      >
        <AddAtomBondSVG />
      </button>
    </div>
  )
}
