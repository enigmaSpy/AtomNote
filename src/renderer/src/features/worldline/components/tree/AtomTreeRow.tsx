import {
  useWorldlineActions,
  useWorldlineStore
} from '@renderer/features/worldline/store/worldlineStore'
import { useUIActions, useUIStore } from '@renderer/shared/store/uiStore'
import type { AtomView } from '@shared/domain/atom.types'
import { memo, useCallback, type JSX, type MouseEvent } from 'react'
import { AtomRowActions } from './AtomRowActions'
import { AtomRenameInput } from './inputs/AtomRenameInput'
import styles from './AtomTree.module.css'

interface AtomTreeRowProps {
  atom: AtomView
  isOpen: boolean
  childrenId: string
  onToggle: () => void
}

export const AtomTreeRow = memo(function AtomTreeRow({
  atom,
  isOpen,
  childrenId,
  onToggle
}: AtomTreeRowProps): JSX.Element {
  const { setActiveUiMode } = useUIActions();
  const { setAtomPointer } = useWorldlineActions();
  const isEditing = useUIStore(
    (state) => state.uiMode?.type === 'editAtom' && state.uiMode.atomId === atom.meta.id
  )
  const atomPointer = useWorldlineStore((state) => state.atomPointer)

  const handleContextMenu = useCallback(
    (e: MouseEvent) => {
      e.preventDefault()
      setActiveUiMode({
        type: 'contextMenu',
        menu: {
          x: e.clientX,
          y: e.clientY,
          target: {
            type: 'atom',
            atomId: atom.meta.id
          }
        }
      })
    },
    [atom.meta.id, setActiveUiMode]
  )

  const handleAtomClick = (): void => {
    if (atomPointer.electronId === null) {
      setAtomPointer({ atomId: atom.meta.id, electronId: null })
    }
    onToggle()
  }

  if (isEditing) {
    return (
      <div className={styles.atomRow}>
        <AtomRenameInput atom={atom} onBlur={() => setActiveUiMode(null)}/>
      </div>
    )
  }

  return (
    <div className={styles.atomRow} onContextMenu={handleContextMenu}>
      <button
        type="button"
        className={styles.atomTrigger}
        onClick={handleAtomClick}
        aria-expanded={isOpen}
        aria-controls={childrenId}
        title={atom.name}
      >
        {<span className={styles.atomLabel}>{atom.name}</span>}
      </button>
      <AtomRowActions atomId={atom.meta.id} />
    </div>
  )
})
