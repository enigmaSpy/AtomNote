import { useWorldlineActions } from '@renderer/features/worldline/store/worldlineStore'
import { useUIActions, useUIStore } from '@renderer/shared/store/uiStore'
import type { ElectronView } from '@shared/domain/electron.types'
import { memo, useCallback, type JSX, type MouseEvent } from 'react'
import { RenameElectronInput } from './inputs/ElectronNameInput'
import styles from './AtomTree.module.css'

interface ElectronTreeNodeProps {
  electron: ElectronView
}

export const ElectronTreeNode = memo(function ElectronTreeNode({
  electron
}: ElectronTreeNodeProps): JSX.Element {
  const { setAtomPointer } = useWorldlineActions()
  const { setActiveUiMode } = useUIActions()
  const isEditing = useUIStore(
    (state) => state.uiMode?.type === 'editElectron' && state.uiMode.electronId === electron.id
  )

  const displayName = electron.filename.replace(/\.[^/.]+$/, '')

  const handleSelect = useCallback(() => {
    setAtomPointer({ atomId: electron.ownerAtomId, electronId: electron.id })
  }, [electron.ownerAtomId, electron.id, setAtomPointer])

  const handleContextMenu = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setActiveUiMode({
        type: 'contextMenu',
        menu: {
          x: e.clientX,
          y: e.clientY,
          target: {
            type: 'electron',
            atomId: electron.ownerAtomId,
            electronId: electron.id
          }
        }
      })
    },
    [electron.ownerAtomId, electron.id, setActiveUiMode]
  )

  return (
    <li className={styles.leafNode} role="treeitem">
      {isEditing ? (
        <RenameElectronInput atomId={electron.ownerAtomId} electronId={electron.id} />
      ) : (
        <button
          type="button"
          onClick={handleSelect}
          onContextMenu={handleContextMenu}
          className={styles.leafButton}
          aria-label={`Otwórz elektron ${displayName}`}
          title={displayName}
        >
          {displayName}
        </button>
      )}
    </li>
  )
})
