import { useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore'
import type { JSX } from 'react'
import { WorldlineManagerPanel } from './manager/WorldlineManagerPanel'
import { AtomTree } from './tree/AtomTree'
import styles from './WorldlineLeftBar.module.css'
import { useUIStore } from '@renderer/shared/store/uiStore'

/**
 * Nawigacja plików aktywnego Worldline.
 */
export const WorldlineLeftBar = (): JSX.Element => {
  const worldlineData = useWorldlineStore((state) => state.worldlineData);
  const isLoading = useWorldlineStore((state) => state.isLoading);
  const sidePanel = useUIStore(state=>state.sidePanel);
  if (isLoading) {
    return <div className="cursor-progress">Pobieranie struktury Atomów...</div>
  }

  return (
    <nav className={styles.sidebar} aria-label="Nawigacja Worldline">
      {sidePanel ==='meta' &&<WorldlineManagerPanel />}
      <div className={styles.content}>
        {worldlineData?.worldline.atoms ? (
          <AtomTree />
        ) : (
          <p className={styles.emptyState}>Otwórz Worldline</p>
        )}
      </div>
    </nav>
  )
}
