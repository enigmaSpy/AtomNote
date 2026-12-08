import { useMemo, useState } from 'react';
import { useWorldlineActions, useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { ChoiceInput } from '@renderer/shared/ui/ChoiceInput';
import type { AtomId, ElectronId } from '@shared/schemas/ids.schema';
import type { ElectronView } from '@shared/domain/electron.types';
import type { ErrorCode } from '@shared/domain/errors.types';

interface ReferenceElectronModalProps {
    atomId: AtomId;
}

export const ReferenceElectronModal = ({ atomId }: ReferenceElectronModalProps) => {
    const atoms = useWorldlineStore(state => state.worldlineData?.worldline.atoms);
    const referencedElectrons = useWorldlineStore(
        state => state.worldlineData?.worldline.references[atomId]?.electrons
    );
    const { addAtomReference } = useWorldlineActions();
    const [addingError, setAddingError] = useState<ErrorCode | null>(null);

    const filteredQuery = useMemo(() => {
        if (!atoms) return {} as Record<ElectronId, string>;

        const referencesInUse = new Set<string>([
            ...(referencedElectrons ?? []),
            ...Object.keys(atoms[atomId]?.electrons ?? {})
        ]);

        return Object.fromEntries(
            Object.values(atoms).flatMap((atom) =>
                Object.values(atom.electrons ?? {})
                    .filter((electron: ElectronView) => !referencesInUse.has(electron.id))
                    .map((electron): [ElectronId, string] => [
                        electron.id,
                        `${atom.name}/${electron.filename}`
                    ])
            )
        ) as Record<ElectronId, string>;
    }, [atoms, referencedElectrons, atomId]);

    const handleSave = async (id: ElectronId) => {
        setAddingError(null);
        const addingRes = await addAtomReference(atomId, { type: 'electron', id });

        if (addingRes.status === 'error') {
            setAddingError(addingRes.code);
        }
    };

    return (
        <>
            {addingError}
            <ChoiceInput query={filteredQuery} onAdd={handleSave} />
        </>
    );
};