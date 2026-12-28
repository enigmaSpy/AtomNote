import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";
import type { ErrorCode } from "@shared/domain/errors.types";
import type { AtomId } from "@shared/schemas/ids.schema";
import { useState } from "react";

interface AtomDescriptionEditorProps {
    atomId: AtomId;
    description: string;
    onClose: () => void;
}
export const AtomDescriptionEditor = ({atomId, description, onClose}:AtomDescriptionEditorProps) => {
    const {updateAtom} =useWorldlineActions();
    const [draft, setDraft] = useState(description);
    const [localError, setLocalError] = useState<ErrorCode | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async()=>{
        setLocalError(null);
        setIsSaving(true);
        const result = await updateAtom(atomId, {
            description: draft
        });
        setIsSaving(false);
        if(result.status === 'error'){
            setLocalError(result.code);
            return;
        }
        onClose();
    }
    
    return (
        <div>
            {localError&&<div className="errorInfo">{localError}</div>}
            <textarea onKeyDown={e => {
                if (e.key === 'Escape') {
                    onClose();
                }
                if (e.ctrlKey && e.key === 'Enter') {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                }
            }} value={draft} onChange={(e)=>setDraft(e.target.value)}/>
            <button type="button" onClick={handleSave} disabled={isSaving}>Zapisz</button>
            <button type="button" onClick={onClose} disabled={isSaving}>Anuluj</button>
        </div>
    )
}
