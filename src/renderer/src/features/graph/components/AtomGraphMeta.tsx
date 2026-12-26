import { AtomRenameInput } from '@renderer/features/worldline/components/tree/inputs/AtomRenameInput';
import { useWorldlineActions, useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { ReturnButton } from '@renderer/shared/components/ReturnButton'
import { useUIActions } from '@renderer/shared/store/uiStore'
import { useState } from 'react';
import { getAtomStats } from '../utils/getAtomStats';
import styles from './Graph.module.css'
import { formatDate } from '@shared/utils/formatDate';
export const AtomGraphMeta = () => {
  const atomId = useWorldlineStore(state => state.atomPointer.atomId);
  const { updateAtom } = useWorldlineActions();
  const atom = useWorldlineStore(state =>atomId
        ?state.worldlineData?.worldline.atoms[atomId]
        :undefined
  );
  const domainId = atom?.meta.domainId;
  const domain = useWorldlineStore(state =>domainId
        ?state.worldlineData?.worldline.domains[domainId]
        : undefined
    );
    const references = useWorldlineStore(state =>atomId
          ?state.worldlineData?.worldline.references[atomId]
          :undefined
    );

    const links = useWorldlineStore(state => state.worldlineData?.worldline.links);
  const {setSidePanel,setLayout}=useUIActions();
  const [editing, setEditing] = useState(false);

  if(!atom) return null;
    const {electronCount,referenceCount,wormholeCount} = getAtomStats(atom, references, links);

    const mastery = Math.round(atom.mastery * 100);
  const handleBack = ()=>{
    setSidePanel('meta');
    setLayout('mainGarden');
  }
  return (
    <>
      <ReturnButton handleBack={handleBack}/>
      <section className={styles.identity}>
        {editing?
          <AtomRenameInput atom={atom} onBlur={()=>setEditing(false)}/>
          :<h2 className={styles.name}>
            <button type='button' onClick={()=>setEditing(true)} title="Zmień nazwę atomu">{atom.name}</button>
          </h2>
        }
        <div className={styles.domain}>
          <span className={styles.domainDot} style={{backgroundColor:domain?.color??'#888'}}/>
          {domain?.name??'Brak domeny'}
        </div>
        {/*<textarea value={atom.meta.description} className='textarea' placeholder='Dodaj opis'/>*/}
        <p className={styles.description}>{atom.meta.description||'Brak opisu'}</p>
      </section>
      <section className={styles.section}>
        <div className={styles.row}>
          <span>Opanowanie materiału</span>
          <strong>{mastery}%</strong>
        </div>
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{width:`${mastery}%`, backgroundColor: domain?.color ?? '#6FA3A8'}}/>
        </div>
      </section>
      <section className={styles.section}>
        <h3>Struktura atomu</h3>
          <div className={styles.row}>
            <span>Elektrony</span>
            <strong>{electronCount}</strong>
          </div>

          <div className={styles.row}>
            <span>Referencje</span>
            <strong>{referenceCount}</strong>
          </div>

          <div className={styles.row}>
            <span>Wormhole</span>
            <strong>{wormholeCount}</strong>
          </div>
        </section>
        {atom.tags.length>0&&(
          <section className={styles.section}>
            <h3>Tagi</h3>
            <div className={styles.tags}>
              {atom.tags.map(tag=>(<span key={tag}>#{tag}</span>))}
            </div>
          </section>
        )}
        <section className={styles.dates}>
          <small>
            Utworzono: {formatDate(atom.meta.createdAt)}
          </small>

          <small>
            Zmodyfikowano: {formatDate(atom.meta.updatedAt)}
          </small>
        </section>
    </>
  )
}
