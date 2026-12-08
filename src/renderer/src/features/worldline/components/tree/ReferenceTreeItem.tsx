import { useUIActions } from "@renderer/shared/store/uiStore";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";
import type { MouseEvent } from "react";
import {
    useWorldlineActions,
    useWorldlineStore
} from "../../store/worldlineStore";

interface ReferenceTreeItemProps {
    atomId: AtomId;
}

export const ReferenceTreeItem = ({atomId}: ReferenceTreeItemProps) => {
    const references = useWorldlineStore(state => state.worldlineData?.worldline.references[atomId]);
    const atoms = useWorldlineStore(state => state.worldlineData?.worldline.atoms);
    const electronToAtom = useWorldlineStore(state => state.worldlineData?.electronToAtom);
    const {setAtomPointer} = useWorldlineActions();
    const {setActiveUiMode} = useUIActions();
    
    if (!references || !atoms || !electronToAtom) {
        return null;
    }
    
    const handleSelect =(e: MouseEvent<HTMLButtonElement>,targetAtomId: AtomId,electronId: ElectronId | null = null)=>{
        e.preventDefault();
        e.stopPropagation();
        setAtomPointer({ atomId: targetAtomId, electronId });
    }
    const handleOnContext = (e: MouseEvent<HTMLButtonElement>, targetAtomId: AtomId,electronId: ElectronId | null = null) => {
        e.stopPropagation();
        const ref: { type: "atom"; id: AtomId } | { type: "electron"; id: ElectronId } =
            electronId === null
                ? { type: "atom", id: targetAtomId }
                : { type: "electron", id: electronId };
        setActiveUiMode({ 
            type: 'contextMenu', 
            menu: { x: e.clientX, y: e.clientY, 
                target: { 
                    type: 'reference', 
                    sourceAtomId: atomId,
                    refer:ref
                } 
            } 
        });
    };
    
    return (
        <>
            {references.atoms.map(refId => {
                const atom = atoms[refId];
                if (!atom) return null;
                return (
                    <li key={`ref-atom-${refId}`}>
                        <button
                            type="button"
                            onClick={(e)=>handleSelect(e, refId)}
                            onContextMenu={e => handleOnContext(e, refId)}
                        >
                            ref/{atom.name}
                        </button>
                    </li>
                );
            })}

            {references.electrons.map(electronId => {
                const ownerAtomId = electronToAtom[electronId];
                if (!ownerAtomId) return null;
                const ownerAtom = atoms[ownerAtomId];
                const electron = ownerAtom?.electrons[electronId];
                if (!ownerAtom || !electron) return null;
                return (
                    <li key={`ref-electron-${electronId}`}>
                        <button
                            type="button"
                            onClick={(e)=>handleSelect(e, ownerAtomId, electronId)}
                            onContextMenu={e =>
                                handleOnContext(e, ownerAtomId, electronId)
                            }
                        >
                            {ownerAtom.name}/{electron.filename.replace(/\.[^/.]+$/, "")}
                        </button>
                    </li>
                );
            })}
        </>
    );
};