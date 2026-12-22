import { markdown } from "@codemirror/lang-markdown";
import { CodeRefTools, type CodeRefEditorView } from "@renderer/features/code-reference/components/CodeRefTools";
import { useActiveAtomName } from "@renderer/features/worldline/hooks/useActiveAtomName";
import { useActiveElectronName } from "@renderer/features/worldline/hooks/useActiveElectronName";
import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { ElectronSavePayload } from "@shared/domain/electron.types";
import { type ErrorCode } from "@shared/domain/errors.types";
import ReactCodeMirror, { Text } from "@uiw/react-codemirror";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { MarkdownPreview } from "./markdown/MarkdownPreview";
import styles from "./NoteEditor.module.css";
import type { ElectronId } from "@shared/schemas/ids.schema";
import { useUIActions, useUIStore } from "@renderer/shared/store/uiStore";
interface LoadedElectron extends ElectronSavePayload{
    isDirty: boolean;
}
interface EditorSelection{
    from: number;
    to: number;
    selectedText: string;
    electronId: ElectronId;
    doc: Text;
}
/**
 *  Widk notatki, pozwala edytować oraz wyświetlać notatkę
 * 
 * @returns zwraca widok notatki
 */
export const NoteEditor = () => {
    const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [content, setContent] = useState<string>("");
    const [codeError, setCodeError] = useState<ErrorCode|null>(null);
    const worldline = useWorldlineStore(state=> state.worldlineData?.worldline);
    const rootPath = worldline?.rootPath;
    const {saveElectron} = useWorldlineActions();
    const atomName = useActiveAtomName();
    const filename  = useActiveElectronName();
    const {setActiveUiMode} = useUIActions();
    const pendingWormhole = useUIStore(state=>state.uiMode?.type === 'insertWormhole'?state.uiMode:null);
    const electronId = useWorldlineStore(state =>state.atomPointer.electronId);
    
    const saveTimerRef =useRef<ReturnType<typeof setTimeout>|null>(null);
    const selectionRef = useRef<EditorSelection|null>(null);

    const codeView = useRef<CodeRefEditorView>(null);
    const loadedElectronRef = useRef<LoadedElectron|null>(null);

    const savePending = useCallback(async(electron: LoadedElectron)=>{
        if (!electron.isDirty)return;
        setCodeError(null);
        const {isDirty, ...payload} = electron;
        electron.isDirty = false;
        
        try{
            const saveResult = await saveElectron(payload);
            if(saveResult.status === 'error'){
                electron.isDirty = true;
                if(loadedElectronRef.current === electron){
                    setCodeError(saveResult.code);
                }else{
                    console.error(saveResult);
                }
            }
        }catch(error){
            electron.isDirty =true;
            console.error(error);
            if(loadedElectronRef.current==electron){
                setCodeError('ERR_UNKNOWN');
            }
        }
    },[saveElectron]);
    
    useEffect(()=>{
        if (!filename)return;        
        setCodeError(null);
        let isCancelled = false;
        const loadNewElectron=async()=>{
            setIsLoading(true);
            try {
                if (rootPath&&atomName) {
                    const noteContent = await window.api.electron.read(rootPath, atomName, filename);
                    if (!isCancelled && electronId) {
                        setContent(noteContent);
                        loadedElectronRef.current ={
                            rootPath: rootPath,
                            atomName: atomName,
                            filename,
                            content: noteContent,
                            electronId,
                            isDirty: false
                        };
                    }
                }
            } catch (error) {
                console.error("Błąd załadowania elektronu: ", error);
                setCodeError('ERR_ELECTRON_READ_FAILED');
            }finally{
                if (!isCancelled) setIsLoading(false);
            }
        }
        
        loadNewElectron();
        return ()=>{
            isCancelled = true;
            if(saveTimerRef.current!==null){
                clearTimeout(saveTimerRef.current);
                saveTimerRef.current = null;
            }
            const electron = loadedElectronRef.current;
            loadedElectronRef.current = null;
            if(electron){
                savePending(electron);
            }
        }
    },[rootPath, electronId, savePending]);
    useEffect(()=>{
        if(!pendingWormhole) return;
        const selection = selectionRef.current;
        if(!selection||!electronId)return;
        if(pendingWormhole.sourceElectronId!== electronId)return;
        if(selection.electronId !== electronId) return;
        const view = codeView.current;
        if(!view) return;
        if(view.state.doc !== selection.doc){
            selectionRef.current=null;
            return;
        }
        const {target} = pendingWormhole;
        const label = selection.selectedText.trim()?selection.selectedText:pendingWormhole.label;
        const link = `[${label}](wormhole:${target.type}/${target.id})`
        view.dispatch({
            changes:{
                from: selection.from,
                to: selection.to,
                insert: link
            },selection:{
                anchor: selection.from + link.length
            }
        });
        view.focus();
        selectionRef.current=null;
    },[pendingWormhole, electronId]);
    useEffect(()=>{
        const electron = loadedElectronRef.current;
        if(!electron||!atomName||!filename)return;
        if(electron.rootPath!==rootPath)return;
        if(electron.electronId!==electronId)return;
        electron.atomName = atomName;
        electron.filename = filename
    },[rootPath, atomName, filename, electronId]);

    const handleContentChange=(value: string)=>{
        const electron = loadedElectronRef.current;
        if(!electron||electron.content === value) return;
        setContent(value);
        electron.content = value;
        electron.isDirty = true;
        if(saveTimerRef.current !== null){
            clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = setTimeout(()=>{
            saveTimerRef.current = null;
            void savePending(electron);
        },500);
    }

    const handleContextMenu =(e:MouseEvent<HTMLDivElement>)=>{
        const view = codeView.current;
        if(!view||!electronId)return;
        e.preventDefault();
        const {from, to} = view.state.selection.main;

        selectionRef.current ={from, to, selectedText: view.state.sliceDoc(from,to), electronId,doc:view.state.doc}
        setActiveUiMode({
            type: 'contextMenu',
            menu:{
                x: e.clientX,
                y: e.clientY,
                target:{
                    type: 'editor',
                    sourceElectronId: electronId
                }
            }
        })
    }

    if (isLoading) {
        return <div>Wczytywanie Elektronu...</div>;
    }
    if (!loadedElectronRef.current || loadedElectronRef.current.electronId !== electronId ||
        loadedElectronRef.current.rootPath !== rootPath) {
        return <div>{codeError ?? "Wczytywanie elektronu..."}</div>;
    }
    return (
        <div className={styles.noteWrapper}>
            <div>
                {!isPreviewMode&&!isLoading&&electronId&&(
                    <CodeRefTools key={electronId} editor={codeView}/>
                )}
                <button className={styles.switchMode}
                    onClick={()=>setIsPreviewMode((prev)=>!prev)}>{!isPreviewMode?"Podgląd":"Edycja"}
                </button>
            </div>
            {codeError&&<div className="errorInfo">{codeError}</div>}
            {isPreviewMode?(
                <MarkdownPreview 
                    content={content}
                    onContentChange={handleContentChange}    
                /> 
            ):(
                //TODO: Dostosować zmiaę motywu to obecnej kolorysyki
                <div onContextMenu={handleContextMenu}>
                    <ReactCodeMirror 
                        value={content}
                        className={styles.editMode}
                        height="96svh"
                        extensions={[markdown()]}
                        onChange={handleContentChange}
                        onCreateEditor={view=>{codeView.current=view}}
                        theme='dark'
                    />
                </div>
            )}
        </div>
    );
};
