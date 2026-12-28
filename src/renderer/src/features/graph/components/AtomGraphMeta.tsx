import { DomainPicker } from '@renderer/features/domain/DomainPicker';
import { AtomRenameInput } from '@renderer/features/worldline/components/tree/inputs/AtomRenameInput';
import { useWorldlineActions, useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { ReturnButton } from '@renderer/shared/components/ReturnButton';
import { EditSVG } from '@renderer/shared/icons/AtomIcons';
import { useUIActions } from '@renderer/shared/store/uiStore';
import type { ErrorCode } from '@shared/domain/errors.types';
import type { Domain } from '@shared/domain/worldline.types';
import { formatDate } from '@shared/utils/formatDate';
import { useState, type FormEvent } from 'react';
import { getAtomStats } from '../utils/getAtomStats';
import styles from './Graph.module.css';
import { AtomDescriptionEditor } from './AtomDescriptionEditor';

export const AtomGraphMeta = () => {
  const atomId = useWorldlineStore(state => state.atomPointer.atomId);
  const { updateAtom } = useWorldlineActions();
  const atom = useWorldlineStore(state =>atomId
        ?state.worldlineData?.worldline.atoms[atomId]
        :undefined
  );
  const domainId = atom?.meta.domainId;
  const domains = useWorldlineStore(state =>state.worldlineData?.worldline.domains)
  const domain = domainId&&domains?domains[domainId]:undefined
  const references = useWorldlineStore(state =>atomId
        ?state.worldlineData?.worldline.references[atomId]
        :undefined
  );

  const links = useWorldlineStore(state => state.worldlineData?.worldline.links);
  const {setSidePanel,setLayout}=useUIActions();
  const [editingName, setEditingName] = useState(false);
  const [editingDomain, setEditingDomain] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [domainDraft, setDomainDraft] = useState<Domain | null>(null);
  const [localError,setLocalError] = useState<ErrorCode|null>(null);
  if(!atom) return null;
  const {electronCount,referenceCount,wormholeCount} = getAtomStats(atom, references, links);

  const mastery = Math.round(atom.mastery * 100);
  const handleBack = ()=>{
    setSidePanel('meta');
    setLayout('mainGarden');
  }
  const handleDomainEdit = () => {
      setDomainDraft(domain ?? null);
      setLocalError(null);
      setEditingDomain(true);
  };
  
  const handleDomainSave = async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!atomId) return;
      setLocalError(null);
      const result = await updateAtom(atomId, {
          domain: domainDraft
      });
      if (result.status === 'error') {
          setLocalError(result.code);
          return;
      }
      setEditingDomain(false);
  };
  const handleDomainCancel = () => {
      setEditingDomain(false);
      setLocalError(null);
  };
  return (
    <>
      <ReturnButton handleBack={handleBack}/>
      <section className={styles.identity}>
        {editingName?
          <AtomRenameInput atom={atom} onBlur={()=>setEditingName(false)}/>
          :<h2 className={styles.name}>
            <button type='button' onClick={()=>setEditingName(true)} title="Zmień nazwę atomu">{atom.name}</button>
          </h2>
        }
        <div className={styles.domain}>
    {localError && (
        <div className="errorInfo">{localError}</div>
    )}

    {editingDomain ? (
        <form
            onSubmit={handleDomainSave}
            onKeyDown={e => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    handleDomainCancel();
                }
            }}
          >
              <DomainPicker
                  domains={domains ?? {}}
                  onChange={setDomainDraft}
                  value={domainDraft}
              />
              <button type="submit" className="btn">
                  Zapisz
              </button>
              <button type="button" onClick={handleDomainCancel}>
                  Anuluj
              </button>
          </form>
      ) : (
          <>
              <span
                  className={styles.domainDot}
                  style={{ backgroundColor: domain?.color ?? '#888' }}
              />

              <span>{domain?.name ?? 'Brak domeny'}</span>

              <button type="button" onClick={handleDomainEdit}>
                  <EditSVG />
              </button>
          </>
      )}
  </div>
        {/*<textarea value={atom.meta.description} className='textarea' placeholder='Dodaj opis'/>*/}
        {editingDescription?(<AtomDescriptionEditor key={atom.meta.id} atomId={atom.meta.id} description={atom.meta.description} onClose={()=>setEditingDescription(false)}/>):(
          <p className={styles.description} onClick={()=>setEditingDescription(true)}>{atom.meta.description||'Brak opisu'}</p>
        )}
        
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
