import { useWorldlineActions } from '@renderer/features/worldline/store/worldlineStore'
import { useUIActions } from '@renderer/shared/store/uiStore'
import type { AtomView } from '@shared/domain/atom.types'
import { validateFileName } from '@shared/utils/fileName'
import { useEffect, useRef, useState, type JSX, type KeyboardEvent } from 'react'
import styles from '../AtomTree.module.css'

interface AtomRenameInputProps {
  atom: AtomView;
  onBlur: ()=>void;
}

export const AtomRenameInput = ({ atom, onBlur }: AtomRenameInputProps): JSX.Element => {
  const { renameAtom } = useWorldlineActions()
  const { setActiveUiMode } = useUIActions()
  const [atomError, setAtomError] = useState<string | null>(null)
  const [newAtomName, setNewAtomName] = useState(atom.name)
  const renameInputRef = useRef<HTMLInputElement>(null)
  const validationStatus = validateFileName(newAtomName)

  const handleKeyDown = async (e: KeyboardEvent<HTMLInputElement>): Promise<void> => {
    if (e.key === 'Enter') {
      if (!validationStatus.valid) {
        renameInputRef.current?.focus()
        return
      }
      const renameResult = await renameAtom(atom.meta.id, newAtomName)
      if (renameResult.status === 'error') {
        setAtomError(renameResult.code)
        return
      }
      onBlur()
      setActiveUiMode(null)
    } else if (e.key === 'Escape') {
      setNewAtomName(atom.name)
      setActiveUiMode(null)
    }
  }

  useEffect(() => {
    if (!renameInputRef.current) return
    renameInputRef.current.focus()
    renameInputRef.current.select()
  }, [])

  const errorMessage = atomError ?? (!validationStatus.valid ? validationStatus.reason : null)

  return (
    <div className={styles.inlineInput}>
      <input
        ref={renameInputRef}
        className={styles.inlineTextInput}
        value={newAtomName}
        onChange={(e) => {
          setNewAtomName(e.target.value)
          setAtomError(null)
        }}
        onKeyDown={handleKeyDown}
        onBlur={onBlur}
        placeholder="Nazwa atomu"
        aria-label="Nazwa atomu"
      />
      {errorMessage && (
        <span className={styles.inlineError} role="alert">
          {errorMessage}
        </span>
      )}
    </div>
  )
}
