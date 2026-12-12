import { useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore'
import { useUIActions } from '@renderer/shared/store/uiStore'
import type { JSX } from 'react'
import { AtomTreeNode } from './AtomTreeNode'
import styles from './AtomTree.module.css'

/**
 * Renderuje drzewo atomów dla aktywnego Worldline.
 */
export const AtomTree = (): JSX.Element => {
  const worldline = useWorldlineStore((state) => state.worldlineData)
  const { setActiveUiMode } = useUIActions()

  const handleCreate = (): void => {
    setActiveUiMode({
      type: 'modal',
      uiType: {
        modal: 'createAtom'
      }
    })
  }

  const atoms = Object.values(worldline?.worldline.atoms ?? {})

  return (
    <section className={styles.tree} aria-label="Drzewo atomów">
      <div className={styles.header}>
        <button
          type="button"
          className={`btn btn-full btn-secondary`}
          onClick={handleCreate}
        >
          + Dodaj Atom
        </button>
      </div>
      <ul className={styles.rootList} role="tree" aria-label="Atomy">
        {atoms.map((atom) => (
          <AtomTreeNode key={atom.meta.id} atom={atom} />
        ))}
      </ul>
    </section>
  )
}
