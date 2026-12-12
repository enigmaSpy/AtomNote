import {
  useWorldlineActions,
  useWorldlineStore
} from '@renderer/features/worldline/store/worldlineStore'
import { useUIActions } from '@renderer/shared/store/uiStore'
import type { AtomId, ElectronId } from '@shared/schemas/ids.schema'
import type { JSX, MouseEvent } from 'react'
import styles from './AtomTree.module.css'

interface ReferenceTreeNodesProps {
  atomId: AtomId
}

export const ReferenceTreeNodes = ({ atomId }: ReferenceTreeNodesProps): JSX.Element | null => {
  const references = useWorldlineStore((state) => state.worldlineData?.worldline.references[atomId])
  const atoms = useWorldlineStore((state) => state.worldlineData?.worldline.atoms)
  const electronToAtom = useWorldlineStore((state) => state.worldlineData?.electronToAtom)
  const { setAtomPointer } = useWorldlineActions()
  const { setActiveUiMode } = useUIActions()

  if (!references || !atoms || !electronToAtom) {
    return null
  }

  const handleSelect = (
    e: MouseEvent<HTMLButtonElement>,
    targetAtomId: AtomId,
    electronId: ElectronId | null = null
  ): void => {
    e.preventDefault()
    e.stopPropagation()
    setAtomPointer({ atomId: targetAtomId, electronId })
  }

  const handleContextMenu = (
    e: MouseEvent<HTMLButtonElement>,
    targetAtomId: AtomId,
    electronId: ElectronId | null = null
  ): void => {
    e.preventDefault()
    e.stopPropagation()
    const ref: { type: 'atom'; id: AtomId } | { type: 'electron'; id: ElectronId } =
      electronId === null
        ? { type: 'atom', id: targetAtomId }
        : { type: 'electron', id: electronId }
    setActiveUiMode({
      type: 'contextMenu',
      menu: {
        x: e.clientX,
        y: e.clientY,
        target: {
          type: 'reference',
          sourceAtomId: atomId,
          refer: ref
        }
      }
    })
  }

  return (
    <>
      {references.atoms.map((refId) => {
        const atom = atoms[refId]
        if (!atom) return null
        const label = `ref/${atom.name}`
        return (
          <li key={`ref-atom-${refId}`} className={styles.leafNode} role="treeitem">
            <button
              type="button"
              className={`${styles.leafButton} ${styles.referenceButton}`}
              onClick={(e) => handleSelect(e, refId)}
              onContextMenu={(e) => handleContextMenu(e, refId)}
              title={label}
            >
              {label}
            </button>
          </li>
        )
      })}

      {references.electrons.map((electronId) => {
        const ownerAtomId = electronToAtom[electronId]
        if (!ownerAtomId) return null
        const ownerAtom = atoms[ownerAtomId]
        const electron = ownerAtom?.electrons[electronId]
        if (!ownerAtom || !electron) return null
        const label = `${ownerAtom.name}/${electron.filename.replace(/\.[^/.]+$/, '')}`
        return (
          <li key={`ref-electron-${electronId}`} className={styles.leafNode} role="treeitem">
            <button
              type="button"
              className={`${styles.leafButton} ${styles.referenceButton}`}
              onClick={(e) => handleSelect(e, ownerAtomId, electronId)}
              onContextMenu={(e) => handleContextMenu(e, ownerAtomId, electronId)}
              title={label}
            >
              {label}
            </button>
          </li>
        )
      })}
    </>
  )
}
