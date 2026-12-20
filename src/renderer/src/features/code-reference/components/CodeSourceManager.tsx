import type { CodeSourceId } from "@shared/schemas/ids.schema"
import { useCodeSourceStore, useCodeSourceStoreActions } from "../store/codeSourceStore";
import { useState, type FormEvent } from "react";
import { CodeSourceSchema, type CodeSource } from "@shared/schemas/codeSources.schema";
import type { ErrorCode } from "@shared/domain/errors.types";
import styles from './CodeReference.module.css'
interface CodeSourceManagerProps{
    onSelect: (id: CodeSourceId)=>void;
    onRemove: (id: CodeSourceId)=>void;
    busy: boolean;
    setBusy: (busy:boolean)=>void;
}

export const CodeSourceManager = ({onSelect, onRemove, busy, setBusy}:CodeSourceManagerProps) => {
    const sources = useCodeSourceStore(state=>state.sources);
    const {updateSource, registerSource, unregisterSource} = useCodeSourceStoreActions();
    const [editingId, setEditingId] = useState<CodeSourceId|null>(null);
    const [id, setId] = useState("");
    const [label, setLabel] = useState('')
    const [rootPath, setRootPath] = useState('');
    const [removingId, setRemovingId] = useState<CodeSourceId|null>(null);
    const [errorCode, setErrorCode] = useState<ErrorCode|null>(null);

    const handleEdit=(source?:CodeSource)=>{
        setEditingId(source?.id??null);
        setId(source?.id??"");
        setLabel(source?.label??"");
        setErrorCode(null);
        setRemovingId(null);
    }
    const runBusy=async(task:()=>Promise<void>)=>{
        if(busy)return;
        setBusy(true);
        setErrorCode(null);
        try {
            await task();
        } catch (error) {
            setErrorCode('ERR_CANNOT_CONNECT_WITH_MAIN_PROCESS');
        }finally{
            setBusy(false);
        }
    }
    const handleSubmit =(e: FormEvent<HTMLFormElement>)=>{
        e.preventDefault();
        const parsed = CodeSourceSchema.safeParse({id: id.trim(), label, rootPath});
        if(!parsed.success){
            setErrorCode('ERR_INVALID_INPUT');
            return;
        }
        const source = parsed.data;
        void runBusy(async()=>{
            const result = editingId ?await updateSource(editingId, {label:source.label, rootPath:source.rootPath})
                :await registerSource(source.id, source.label, source.rootPath);
            if(result.status==='error'){
                setErrorCode(result.code);
                return;
            }
            onSelect(source.id);
        })
    }
    const handleRemove=(targetId: CodeSourceId)=>{
        void runBusy(async()=>{
            const unregisterResult =await unregisterSource(targetId);
            if(unregisterResult.status === 'error'){
                setErrorCode(unregisterResult.code);
                return;
            }
            if(editingId===targetId) handleEdit();
            setRemovingId(null);
            onRemove(targetId);
        })
    }
    const handlePickDir=()=>{
        void runBusy(async()=>{
            const path = await window.api.helpers.pickDirectory();
            if(path) setRootPath(path);
        })
    }
    return (
        <fieldset disabled={busy} className={styles.stack}>
            <form className={styles.stack} onSubmit={handleSubmit}>
                <h3>{editingId?'Edytuj projekt':'Dodaj projekt'}</h3>
                <div className={styles.row}>
                    <label>SOURCE w Markdown
                        <input required value={id} disabled={editingId!==null} onChange={(e)=>setId(e.target.value)} className="input"/>
                    </label>
                    <label>Nazwa
                        <input required value={label} onChange={(e)=>setLabel(e.target.value)} className="input"/>
                    </label>
                    <div className={styles.row}>
                        <label>Folder projektu
                            <input readOnly value={rootPath} placeholder="Nie wybrano katalogu"/>
                        </label>
                        <button type="button" onClick={handlePickDir}>
                            Wybierz folder
                        </button>
                    </div>
                    <div className={styles.row}>
                        <button disabled={!rootPath} type="submit" className="btn">
                            {editingId?"Zapisz i wybierz":"Dodaj i wybierz"}
                        </button>
                        {editingId&&<button type="button" onClick={()=>handleEdit()}>Anuluj</button>}
                    </div>
                </div>
            </form>
            {errorCode&&<div role="alert" className="errorInfo">{errorCode}</div>}
            {Object.values(sources).map(source=>(
                <div className={styles.project} key={source.id}>
                    <strong>{source.label}_{source.id}</strong>
                    <small>{source.rootPath}</small>
                    {removingId===source.id?(
                        <>
                            <p>Pliki pozostaną na dysku, w celu przywrucenia ponownie przypisz ID</p>
                            <div className={styles.row}>
                                <button type="button" onClick={()=>handleRemove(source.id)} className="btn">
                                    Potwierdź odpięcie
                                </button>
                                <button type="button" onClick={()=>setRemovingId(null)} className="btn">
                                    Anuluj
                                </button>
                            </div>
                        </>
                    ):(
                        <div className={styles.row}>
                            <button type="button" onClick={()=>onSelect(source.id)} className="btn">Wybierz</button>
                            <button type="button" onClick={()=>handleEdit(source)} className="btn">Edytuj</button>
                            <button type="button" onClick={()=>setRemovingId(source.id)} className="btn">Odepnij</button>
                        </div>
                    )}
                </div>
            ))}
        </fieldset>
    )
}
