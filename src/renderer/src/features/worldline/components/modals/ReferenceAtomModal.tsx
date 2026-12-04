import { useUIStore } from "@renderer/shared/store/uiStore";
import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { AtomId } from "@shared/schemas/ids";
import type { ErrorCode } from "@shared/utils/errors";
import { useMemo, useState } from "react";
import { ChoiceInput } from "@renderer/shared/ui/ChoiceInput";

export const ReferenceAtomModal = () => {
    const atoms = useWorldlineStore(state => state.worldlineData?.worldline.atoms);
    const atomId = useUIStore(state=>state.creatingAtomReference);
    const referencedAtoms = useWorldlineStore(state=>{
        if(atomId===null) return;
        return state.worldlineData?.worldline.references[atomId]?.atoms;
    });
    const {addAtomReference} = useWorldlineActions();
    const [addingError, setAddingError] = useState<ErrorCode|null>(null);

    const filteredQuery = useMemo(():Record<AtomId, string> =>{
        const referencesInUse = new Set([
            ...(referencedAtoms??[]),
            atomId
        ]);
        const atomsQuery = Object.fromEntries(
        Object.entries(atoms ?? {})
            .filter(([id,_])=>!referencesInUse.has(id as AtomId))
            .map(
                    ([id, view]) => [id, view.name] as const
                )
            ) as Record<AtomId, string>;
        return atomsQuery;
    },[atoms, referencedAtoms, atomId]);
    
    if (!atomId) return null;
    const handleSave = async(id: AtomId)=>{
        setAddingError(null);
        if(!atomId){
            setAddingError('ERR_ATOM_NOT_FOUND');
            return;
        }
        const addingRes = await addAtomReference(atomId, {type: 'atom', id});
        if(addingRes.status === 'error'){
            setAddingError(addingRes.code);
            return;
        }        
    }
    return (
        <>
            {addingError}
            <ChoiceInput query={filteredQuery} onAdd={handleSave}/>
        </>
    )
}
