import { useUIActions } from "@renderer/shared/store/uiStore";
import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore"
import type { AtomId } from "@shared/schemas/ids.schema"

interface Props{
    atomId: AtomId
}

export const AtomContextMenu = ({atomId}:Props) => {
    const atom = useWorldlineStore(state => state.worldlineData?.worldline.atoms[atomId]);

    const {deleteAtom} = useWorldlineActions()
    //const {setEditingAtomId, closeContextMenu} = useUIActions()
    const {setActiveUiMode, closeUiMode} = useUIActions()
    if (!atom) return null

    const handleRename =()=>{
        closeUiMode();
        setActiveUiMode({
            type:'editAtom',
            atomId: atomId
        })
    }
    const handleDelete =()=>{
        closeUiMode();
        deleteAtom(atomId);
    }
    return (
        <>
            {atom.name}
            <button type="button" role="menuitem" onClick={handleRename}> 
                Zmień nazwę
            </button>
            <button type="button" role="menuitem" onClick={handleDelete}>
                Usuń Atom
            </button>
        </>
    )
}
