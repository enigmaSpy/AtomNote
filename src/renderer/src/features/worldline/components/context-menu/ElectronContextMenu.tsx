import { useUIActions } from "@renderer/shared/store/uiStore";
import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";
import { ElectronSVG } from "@renderer/shared/icons/AtomIcons";

interface ElectronContextMenuProps {
  atomId: AtomId;
  electronId: ElectronId;
}

export const ElectronContextMenu = ({ atomId, electronId }: ElectronContextMenuProps) => {
  const name = useWorldlineStore(state => state.worldlineData?.worldline.atoms[atomId]?.electrons[electronId]?.filename);
  const {setActiveUiMode,closeUiMode}=useUIActions();
  const {deleteElectron} = useWorldlineActions();
  const handleRename=()=>{
    closeUiMode();
    //setEditingElectronRef({atomId, electronId});
    setActiveUiMode({
      type: 'editElectron',
      electronId: electronId
    })
  }
  const handleDelete=()=>{
    closeUiMode();
    deleteElectron(atomId, electronId);
  }
  return (
    <>
      <h2><ElectronSVG/>{name}</h2>
      <button type="button" role="menuitem" onClick={handleRename}> 
          Zmień nazwę
      </button>
      <button type="button" role="menuitem" onClick={handleDelete}>
        Usuń Elektrob
      </button>
    </>
  )
}
