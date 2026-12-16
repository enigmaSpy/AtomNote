import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import { useState } from "react";
import styles from './NoteEditor.module.css'
export const NoteTags = () => {
    const activeAtomId = useWorldlineStore(state=>state.atomPointer.atomId);
    const activeElectronId = useWorldlineStore(state=>state.atomPointer.electronId);
    const atoms = useWorldlineStore(state=>state.worldlineData?.worldline.atoms);
    const {addTags, deleteTags} = useWorldlineActions();
    const [tagErrorCode, setTagErrorCode] = useState<string|null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [newTag, setNewTag] = useState<string>('');

    if(!activeAtomId || !activeElectronId|| !atoms) return null;
    const electronTags = atoms[activeAtomId]?.electrons[activeElectronId]?.tags ?? [];
    const addTagHandle =async(e: React.SubmitEvent<HTMLFormElement>)=>{
        e.preventDefault();
        const tags = newTag.split(',').map((t) => t.trim()).filter(Boolean);
        if (tags.length === 0) return;

        setTagErrorCode(null);
        const addResult = await addTags(activeAtomId, activeElectronId, tags);
        setIsSaving(false);
        if(addResult.status === 'error'){
            setTagErrorCode(addResult.code);
            return;
        }
        
        setNewTag('');
    }
    const deleteTagHandle =async(tagName: string)=>{
        setIsSaving(true);
        const tags = [tagName];

        setTagErrorCode(null);
        const deleteResult =await deleteTags(activeAtomId, activeElectronId, tags);
        setIsSaving(false);
        if(deleteResult.status === 'error'){
            setTagErrorCode(deleteResult.code);
            return;
        }
        
    }
    return (
        <>
            {tagErrorCode}
            <div>
                <h4>Tagi</h4>
                <div className={styles.tags}>
                    {electronTags.length > 0 ? (
                        electronTags.map((tagName)=>(
                            <div key={tagName} className={styles.tag}>
                                <span className={styles.tagName}>{tagName}</span>
                                {!isSaving&&<span onClick={()=>deleteTagHandle(tagName)} className={styles.tagDelete}>ˣ</span>}
                            </div>
                        ))
                    ):(
                        <div className={styles.emptyTags}>Brak tagów do wyświetlenia</div>
                    )}
                </div>
            </div>
            <form className={styles.tagForm} onSubmit={addTagHandle}>
                <input 
                    disabled={isSaving}
                    className="input"
                    placeholder="tag" 
                    value={newTag}
                    onChange={(e)=>setNewTag(e.target.value)}/>
                <button 
                    type="submit"
                    className="btn btn"
                    disabled={isSaving}
                >+ Dodaj tag</button>
            </form>
        </>
    )
}
