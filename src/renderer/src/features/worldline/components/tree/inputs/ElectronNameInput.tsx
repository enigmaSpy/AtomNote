import {
  useWorldlineActions,
  useWorldlineStore
} from '@renderer/features/worldline/store/worldlineStore'
import { useUIActions } from '@renderer/shared/store/uiStore'
import type { Status } from '@shared/domain/status.types'
import type { AtomId, ElectronId } from '@shared/schemas/ids.schema'
import { validateFileName } from '@shared/utils/fileName'
import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type JSX,
  type KeyboardEvent
} from 'react'
import styles from '../AtomTree.module.css'

const BaseInput = (props: ComponentPropsWithRef<'input'>): JSX.Element => (
  <input
    placeholder="Nazwa elektronu"
    aria-label="Nazwa elektronu"
    className={styles.inlineTextInput}
    {...props}
  />
)

interface ElectronNameInputProps {
  initialValue?: string
  onSubmit: (name: string) => Promise<Status>
  onClose: () => void
}

const ElectronNameInput = ({
  initialValue = '',
  onSubmit,
  onClose
}: ElectronNameInputProps): JSX.Element => {
  const [electronName, setElectronName] = useState(initialValue)
  const [electronError, setElectronError] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const validationStatus = validateFileName(electronName)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const handleKeyDown = async (e: KeyboardEvent<HTMLInputElement>): Promise<void> => {
    if (e.key === 'Escape') {
      onClose()
      return
    }
    if (e.key !== 'Enter') return
    if (!validationStatus.valid) {
      inputRef.current?.focus()
      return
    }
    const result = await onSubmit(electronName)
    if (result.status === 'error') {
      setElectronError(result.code)
      return
    }
    onClose()
  }

  const errorMessage = electronError ?? (!validationStatus.valid ? validationStatus.reason : null)

  return (
    <div className={styles.inlineInput}>
      <BaseInput
        ref={inputRef}
        value={electronName}
        onKeyDown={handleKeyDown}
        onBlur={onClose}
        onChange={(e) => {
          setElectronName(e.target.value)
          setElectronError(null)
        }}
      />
      {errorMessage && (
        <span className={styles.inlineError} role="alert">
          {errorMessage}
        </span>
      )}
    </div>
  )
}

interface CreateElectronInputProps {
  atomId: AtomId
}

export const CreateElectronInput = ({ atomId }: CreateElectronInputProps): JSX.Element => {
  const { createElectron } = useWorldlineActions()
  const { setActiveUiMode } = useUIActions()

  return (
    <ElectronNameInput
      onSubmit={(name) => createElectron(atomId, name)}
      onClose={() => setActiveUiMode(null)}
    />
  )
}

interface RenameElectronInputProps {
  atomId: AtomId
  electronId: ElectronId
}

export const RenameElectronInput = ({
  atomId,
  electronId
}: RenameElectronInputProps): JSX.Element | null => {
  const { renameElectron } = useWorldlineActions()
  const { setActiveUiMode } = useUIActions()
  const electron = useWorldlineStore(
    (state) => state.worldlineData?.worldline.atoms[atomId]?.electrons[electronId]
  )

  if (!electron) return null

  return (
    <ElectronNameInput
      initialValue={electron.filename.replace(/\.[^/.]+$/, '')}
      onSubmit={(name) => renameElectron(atomId, electronId, name)}
      onClose={() => setActiveUiMode(null)}
    />
  )
}
