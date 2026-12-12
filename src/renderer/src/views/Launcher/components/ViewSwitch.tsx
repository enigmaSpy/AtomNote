import { useUIActions, useUIStore } from '@renderer/shared/store/uiStore';
import styles from './AppComponents.module.css';

export const ViewSwitch = () => {
    const view = useUIStore(state => state.activeView);
    const { setActiveView } = useUIActions();

    return (
        <div className={styles.switch}>
            <span
                aria-hidden="true"
                className={`${styles.thumb} ${
                    view === 'stream' &&styles.streamPicked
                }`}
            />
            <button
                type="button"
                aria-pressed={view === 'garden'}
                onClick={() => setActiveView('garden')}
            >
                Garden
            </button>

            <button
                type="button"
                aria-pressed={view === 'stream'}
                onClick={() => setActiveView('stream')}
                
            >
                Stream
            </button>

        </div>
    );
};