import { useUIActions, useUIStore } from '@renderer/shared/store/uiStore';
import styles from './AppComponents.module.css';

export const ViewSwitch = () => {
    const view = useUIStore(state => state.activeView);
    const prev = useUIStore(state=>state.prevState);
    const { setActiveView,setLayout,setPanels } = useUIActions();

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
                onClick={() => {
                    setActiveView('garden');
                    prev&&setPanels(prev)
                }}
            >
                Garden
            </button>

            <button
                type="button"
                aria-pressed={view === 'stream'}
                onClick={() => {
                    setActiveView('stream');
                    setLayout('mainStream');
                }}
                
            >
                Stream
            </button>

        </div>
    );
};