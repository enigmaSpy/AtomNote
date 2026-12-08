import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { AtomId } from "@shared/schemas/ids.schema";
import type { ErrorCode } from "@shared/domain/errors.types";
import { useMemo, useState } from "react";
import { ChoiceInput } from "@renderer/shared/ui/ChoiceInput";

interface ReferenceAtomModalProps {
    atomId: AtomId;
}
export const ReferenceAtomModal = ({atomId}:ReferenceAtomModalProps) => {
    const atoms = useWorldlineStore(state => state.worldlineData?.worldline.atoms);
    const referencedAtoms = useWorldlineStore(state=>state.worldlineData?.worldline.references[atomId]?.atoms);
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
    
    const handleSave = async(id: AtomId)=>{
        setAddingError(null);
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
