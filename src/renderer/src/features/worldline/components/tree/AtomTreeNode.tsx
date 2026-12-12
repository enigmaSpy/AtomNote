import { useUIStore } from '@renderer/shared/store/uiStore'
import type { AtomView } from '@shared/domain/atom.types'
import { useCallback, useId, useState, type JSX } from 'react'
import { AtomTreeRow } from './AtomTreeRow'
import { ElectronTreeNode } from './ElectronTreeNode'
import { CreateElectronInput } from './inputs/ElectronNameInput'
import { ReferenceTreeNodes } from './ReferenceTreeNodes'
import styles from './AtomTree.module.css'

interface AtomTreeNodeProps {
  atom: AtomView
}

export const AtomTreeNode = ({ atom }: AtomTreeNodeProps): JSX.Element => {
  const [isOpen, setIsOpen] = useState(false)
  const [prevIsCreatingElectron, setPrevIsCreatingElectron] = useState(false)
  const childrenId = useId()
  const isCreatingElectron = useUIStore(
    (state) => state.uiMode?.type === 'createElectron' && state.uiMode.atomId === atom.meta.id
  )
  const electrons = Object.values(atom.electrons)

  if (isCreatingElectron !== prevIsCreatingElectron) {
    setPrevIsCreatingElectron(isCreatingElectron)
    if (isCreatingElectron) {
      setIsOpen(true)
    }
  }

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev)
  }, [])

  const isExpanded = isOpen || isCreatingElectron

  return (
    <li className={styles.atomNode} role="treeitem" aria-expanded={isExpanded}>
      <AtomTreeRow
        atom={atom}
        isOpen={isExpanded}
        childrenId={childrenId}
        onToggle={handleToggle}
      />
      {isExpanded && (
        <ul id={childrenId} className={styles.childrenList} role="group">
          {isCreatingElectron && (
            <li className={styles.inlineInputNode} role="none">
              <CreateElectronInput atomId={atom.meta.id} />
            </li>
          )}
          <ReferenceTreeNodes atomId={atom.meta.id} />
          {electrons.map((electron) => (
            <ElectronTreeNode key={electron.id} electron={electron} />
          ))}
        </ul>
      )}
    </li>
  )
}
