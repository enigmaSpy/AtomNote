import { useUIActions } from "@renderer/shared/store/uiStore";
import type { AtomId } from "@shared/schemas/ids.schema";
import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";

interface AtomRefProps{
    sourceId: AtomId;
    refer: {
            type: 'atom';
            id: AtomId
        }
}
export const AtomRefContextMenu = ({sourceId, refer}:AtomRefProps) => {
    const {closeUiMode}=useUIActions();
    const {removeAtomReference} = useWorldlineActions();
    const handleDelete=()=>{
        removeAtomReference(sourceId, refer);
        closeUiMode();
    }
        return (
        <>
            <button type="button" role="menuitem" onClick={handleDelete}>
            Usuń powiązany Atom
            </button>
        </>
    )
}
