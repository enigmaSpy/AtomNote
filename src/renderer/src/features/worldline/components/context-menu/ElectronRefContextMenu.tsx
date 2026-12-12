import { useUIActions } from "@renderer/shared/store/uiStore";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";
import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";
interface ElectronRefProps{
    sourceId: AtomId;
    refer:{
            type: 'electron';
            id: ElectronId
        }
}
export const ElectronRefContextMenu = ({sourceId, refer}:ElectronRefProps) => {
  const {closeUiMode}=useUIActions();
  const {removeAtomReference} = useWorldlineActions();
  const handleDelete=()=>{
    removeAtomReference(sourceId, refer);
    closeUiMode();
  }
  return (
    <>
      <button type="button" role="menuitem" onClick={handleDelete}>
        Usuń powiązany elektron
      </button>
    </>
  )
}


