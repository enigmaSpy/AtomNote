import { useUIStore } from '@renderer/shared/store/uiStore';
import { useWorldlineActions, useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import type { ElectronId } from '@shared/schemas/ids';
import { useMemo, useState } from 'react'
import { ChoiceInput } from '@renderer/shared/ui/ChoiceInput';
import type { ErrorCode } from '@shared/utils/errors';
import type { ElectronView } from '@shared/domain/types';

export const ReferenceElectronModal = () => {
    const atomId = useUIStore(state=>state.creatingAtomReference);
    const atoms = useWorldlineStore(state => state.worldlineData?.worldline.atoms);
    const referencedElectrons = useWorldlineStore(state=>{
        if(atomId===null) return;
            return state.worldlineData?.worldline.references[atomId]?.electrons;
    });
    const {addAtomReference} = useWorldlineActions();
    const [addingError, setAddingError] = useState<ErrorCode|null>(null);
    const filteredQuery = useMemo(()=>{
        if(!atoms || !atomId) return;
        const referencesInUse = new Set([
            ...(referencedElectrons??[]),
            ...(
                Object.keys(atoms[atomId]?.electrons??{})
            )
        ]);
        const query = Object.fromEntries(
            Object.values(atoms).flatMap((atom)=>
                Object.values(atom.electrons??{})
                .filter((electron:ElectronView)=>!referencesInUse.has(electron.id))
                .map((electron):[ElectronId,string]=>[
                    electron.id,
                    `${atom.name}/${electron.filename}`
                ])
            )
        )as Record<ElectronId, string>;
        return query;
    },[atoms, referencedElectrons, atomId]);
    if (!atomId) return null;
    const handleSave = async(id: ElectronId)=>{
        setAddingError(null);
        if(!atomId){
            setAddingError('ERR_ATOM_NOT_FOUND');
                return;
        }
        const addingRes = await addAtomReference(atomId, {type: 'electron', id});
        if(addingRes.status === 'error'){
            setAddingError(addingRes.code);
            return;
        }
    }
    return (
        <>
            {addingError}
            <ChoiceInput query={filteredQuery ?? {}} onAdd={handleSave}/>
        </>
    )
}
