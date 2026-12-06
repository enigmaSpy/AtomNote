import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";
import { useEffect, useRef, useState } from "react";
import { validateFileName } from "@shared/utils/fileName";
import { useUIActions } from "@renderer/shared/store/uiStore";


export const AtomRenameInput = ({atom}) => {
    const { renameAtom } = useWorldlineActions();
    const [atomError, setAtomError] = useState<string|null>(null);
    const [newAtomName, setNewAtomName] = useState(atom.name);
    const {setActiveUiMode} = useUIActions();
    const validationStatus = validateFileName(newAtomName);
    const renameInputRef = useRef<HTMLInputElement>(null);
    
    const handleKeyDown =async(e:React.KeyboardEvent)=>{
        if(e.key === "Enter"){
            if(!validationStatus.valid){
                renameInputRef.current?.focus(); 
                return;
            }
            const renameResult = await renameAtom(atom.meta.id, newAtomName);
            if(renameResult.status==='error'){
                setAtomError(renameResult.code)
                return;
            }
            setActiveUiMode(null);
        }else if(e.key === "Escape"){
            setNewAtomName(atom.name);
            setActiveUiMode(null);
        }
    }
    useEffect(()=>{
        if (!renameInputRef.current) return;
        renameInputRef.current.focus();
        renameInputRef.current.select();
    }, []);
    return (
    <>
        {atomError}
        {!validationStatus.valid?validationStatus.reason:""}
        <input 
            value={newAtomName} 
            onChange={(e)=>setNewAtomName(e.target.value)}
            onKeyDown={handleKeyDown}
            ref={renameInputRef}
            placeholder="Nazwa atomu" 
            onBlur={()=>setActiveUiMode(null)}
        />        
    </>
  )
}
