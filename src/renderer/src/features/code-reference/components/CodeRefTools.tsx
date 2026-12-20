import type { ResolvedCodeRef } from "@shared/domain/codeRef.types";
import { CodeRefSchema, type CodeRef } from "@shared/schemas/codeSources.schema";
import type ReactCodeMirror from "@uiw/react-codemirror";
import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import { useCodeSourceStore, useCodeSourceStoreActions } from "../store/codeSourceStore";
import type { ErrorCode } from "@shared/domain/errors.types";
import { formatCodeRef, planInsertion, previewKey } from "../utils/codeRefBlock";
import styles from './CodeReference.module.css'
import { CodeSourceManager } from "./CodeSourceManager";

export type CodeRefEditorView = Parameters<NonNullable<ComponentProps<typeof ReactCodeMirror>["onCreateEditor"]>>[0];

interface CodeRefToolsProps{
    editor: {readonly current: CodeRefEditorView|null}
}
interface Preview{
    key: string;
    ref: CodeRef
    data: ResolvedCodeRef;
}
interface Target{
    view: CodeRefEditorView;
    at: number;
    doc: CodeRefEditorView['state']['doc']
};
export const CodeRefTools = ({editor}:CodeRefToolsProps) => {
    const dialog = useRef<HTMLDialogElement>(null);
    const target = useRef<Target|null>(null);
    const sources = useCodeSourceStore(state=>state.sources);
    const {loadSources} = useCodeSourceStoreActions();
    const [page, setPage] = useState<'projects'|'insert'>('insert');
    const [isBusy, setIsBusy] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [sourceId, setSourceId] = useState("");
    const [file, setFile] = useState('');
    const [start, setStart] = useState('1');
    const [end, setEnd] = useState('1');
    const [pin, setPin] = useState(true);
    const [errorCode, setErrorCode] = useState<ErrorCode|null>(null);
    const [preview, setPreview] = useState<Preview|null>(null)

    const active = Object.values(sources).find(item=>item.id===sourceId);
    const key = previewKey(sourceId, active?.rootPath??'', file,start,end);
    const current = preview?.key?preview:null;

    const handleClear=()=>{
        setErrorCode(null);
        setPreview(null);
    }

    const handleLoad =async()=>{
        setIsReady(false);
        setIsBusy(true);
        handleClear();
        try {
            const loadResult = await loadSources();
            if(loadResult.status==='error'){
                setErrorCode(loadResult.code);
                return;
            }
            const entries = Object.values(useCodeSourceStore.getState().sources);
            setSourceId(entries.find(entry=>entry.id===sourceId)?.id??entries[0]?.id??'');
            setPage(entries.length?'insert':'projects');
            setIsReady(true);
        } catch (error) {
            console.error('cannot read projects registry');
            setErrorCode('ERR_CODESOURCE_NOT_FOUND')
        }finally{
            setIsBusy(false);
        }
    }
    const handleOpen =()=>{
        const view = editor.current;
        if(!view||!dialog.current||dialog.current.open)return;
        target.current = {view, at: view.state.selection.main.to, doc: view.state.doc};
        dialog.current.showModal();
        void handleLoad();
    }
    const handleCheck =async(e:FormEvent<HTMLFormElement>)=>{
        e.preventDefault();
        if(isBusy) return;
        handleClear();
        const parsed = CodeRefSchema.safeParse({source:sourceId, file: file.trim(), mode: 'lines', start: Number(start), end: Number(end)});
        if(!active||!parsed.success||/[\r\n\0:]/.test(file)){
            setErrorCode('ERR_CODESOURCE_INVALID')
            console.log(parsed.error?.message);
            
            return;
        }
        setIsBusy(true);
        try {
            const resolveResult = await window.api.codeRef.resolveCodeRef(parsed.data);
            if(resolveResult.status === 'error'){
                setErrorCode(resolveResult.code);
                return;
            }
            setPreview({key, ref: parsed.data, data: resolveResult.data});
        } catch (error) {
            setErrorCode('ERR_CANNOT_CONNECT_WITH_MAIN_PROCESS');
        }finally{
            setIsBusy(false);
        }
    }
    const handleInsert=()=>{
        const saved = target.current;
        if(isBusy||!current||current.data.truncated||!active)return;
        if(!saved||saved.view!==editor.current||saved.doc!==saved.view.state.doc){
            setErrorCode('ERR_OUTDATED_CURSOR_POSITION');
            return;
        }
        const block = formatCodeRef(pin?{...current.ref, hash: current.data.currentHash}:current.ref);
        if(block.status === 'error'){
            setErrorCode(block.code);
            return
        }
        const transaction = planInsertion(saved.doc.toString(), saved.at, block.data);
        if(transaction.status === 'error'){
            setErrorCode(transaction.code);
            return;
        }
        saved.view.dispatch({...transaction.data, scrollIntoView: true});
        dialog.current?.close();
        saved.view.focus();
    }
    const handleCancel=(e)=>{
        if(isBusy){
            e.preventDefault();
        }
    }
    const handleClose =()=>{
        target.current=null;
        handleClear();
        setIsReady(false);
    }
    return (
        <>
            <button type="button" onClick={handleOpen}>
                Referencja do kodu
            </button>
            <dialog ref={dialog} className={styles.dialog}
                onCancel={handleCancel}
                onClose={handleClose}
            >
                <div className={styles.stack}>
                    <div className={styles.bar}>
                        <button type="button" 
                            disabled={isBusy||!isReady} 
                            aria-pressed={page==='insert'} 
                            onClick={()=>{handleClear(); setPage('insert')}}
                        >
                            Fragment
                        </button>
                        <button type="button" 
                            disabled={isBusy||!isReady} 
                            aria-pressed={page==='projects'} 
                            onClick={()=>{handleClear(); setPage('projects')}}
                        >
                            Projekty
                        </button>
                        <button type="button" 
                            disabled={isBusy} 
                            onClick={()=>dialog.current?.close()}
                        >
                            Zamknij
                        </button>
                    </div>
                    {errorCode&&<div className="errorInfo" role="alert">{errorCode}</div>}
                    {isBusy&&<small role="status">Przetwarzanie...</small>}
                    {!isReady||!isBusy &&<button type="button" onClick={handleLoad}>Wczytaj rejestr ponownie</button>}
                    {isReady&&page==='projects'&&(
                        <CodeSourceManager busy={isBusy} setBusy={setIsBusy}
                            onSelect={(id)=>{
                                if(id!==sourceId) setFile('');
                                setSourceId(id);
                                handleClear();
                                setPage('insert');
                            }}
                            onRemove={(id)=>{
                                if(id===sourceId)setSourceId('');
                                handleClear();
                            }}
                        />
                    )}
                    {isReady&&page==='insert'&&(
                        <form onSubmit={handleCheck}>
                            <fieldset className={styles.stack} disabled={isBusy}>
                                <label>Projekt
                                    <select value={sourceId} required
                                        onChange={(e)=>{
                                            setSourceId(e.target.value);
                                            setFile('');
                                            handleClear();
                                        }}
                                    >
                                        {Object.values(sources).map(source=>(
                                            <option key={source.id}>{source.label}: {source.rootPath}</option>
                                        ))}
                                    </select>
                                </label>
                                <label>Plik względem katalogu
                                        <input required placeholder="src/main/utils/appPaths/ts" value={file} 
                                            onChange={(e)=>{setFile(e.target.value); handleClear()}} className="input"/>
                                </label>
                                <div className={styles.row}>
                                        <label>Od lini  
                                            <input required type="number" className="input" min={1} value={start}
                                                onChange={(e)=>{setStart(e.target.value); handleClear();}}
                                            />
                                        </label>
                                        <label>Do lini
                                            <input required type="number" className="input" min={Number(start)||1} value={end}
                                                onChange={(e)=>{setEnd(e.target.value); handleClear();}}
                                            />
                                        </label>
                                    <button type="submit" disabled={!active}>Sprawdź fragment</button>
                                </div>
                                {current&&(
                                    <>
                                        {current.data.truncated&&(
                                            <div className="errorInfo">Skróć zakres do lini {current.data.end}</div>
                                        )}
                                        <small>Lineie: {current.data.start}-{current.data.end} z {current.data.totalLines}</small>
                                        <pre className={styles.code}>
                                            <code>{current.data.code}</code>
                                        </pre>
                                        <label className={styles.checked}>
                                            <input type="checkbox" checked={pin} onChange={(e)=>setPin(e.target.checked)}/>Zapamiętaj wersję fragmentu
                                        </label>
                                        <button className='btn' onClick={handleInsert}>Wstaw do notatki</button>
                                    </>
                                )}
                            </fieldset>
                        </form>
                    )}
                </div>
            </dialog>
        </>
    )
}
