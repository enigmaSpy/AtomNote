import { useUIActions } from "@renderer/shared/store/uiStore";
import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore"
import type { AtomId } from "@shared/schemas/ids.schema"
import { AtomSVG } from "@renderer/shared/icons/AtomIcons";
import styles from './ContextMenu.module.css'
interface Props{
    atomId: AtomId
}

export const AtomContextMenu = ({atomId}:Props) => {
    const atom = useWorldlineStore(state => state.worldlineData?.worldline.atoms[atomId]);

    const {deleteAtom} = useWorldlineActions()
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
            
            <h2><AtomSVG/>{atom.name}</h2>

            <button type="button" role="menuitem" onClick={handleRename}> 
                Zmień nazwę
            </button>
            <button type="button" role="menuitem" onClick={handleDelete}>
                Usuń Atom
            </button>
        </>
    )
}
