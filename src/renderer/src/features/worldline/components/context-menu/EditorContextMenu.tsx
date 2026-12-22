import { useUIActions } from "@renderer/shared/store/uiStore";
import type { ElectronId } from "@shared/schemas/ids.schema";

interface EditorContextMenu {
    sourceElectronId: ElectronId
}

export const EditorContextMenu=({sourceElectronId}:EditorContextMenu)=>{
    const {setActiveUiMode} = useUIActions();

    const openWormhole =(targetType: 'atom'|'electron')=>{
        setActiveUiMode({
            type: 'modal',
            uiType:{
                modal: 'wormhole',
                sourceElectronId,
                targetType
            }
        })
    }

    return(
        <>
            <button type="button" onClick={()=>openWormhole('atom')}>Wormhole do Atomu</button>
            <button type="button" onClick={()=>openWormhole('electron')}>Wormhole do Elektronu</button>
        </>
    )
}