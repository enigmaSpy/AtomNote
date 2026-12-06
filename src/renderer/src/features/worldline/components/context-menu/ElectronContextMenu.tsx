import { useUIActions } from "@renderer/shared/store/uiStore"
import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";

export const ElectronContextMenu = ({atomId, electronId}) => {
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
      {atomId}-{electronId}
      <button type="button" role="menuitem" onClick={handleRename}> 
          Zmień nazwę
      </button>
      <button type="button" role="menuitem" onClick={handleDelete}>
        Usuń Elektrob
      </button>
    </>
  )
}
