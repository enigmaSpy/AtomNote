import { useUIActions, useUIStore } from "@renderer/shared/store/uiStore";
import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";
import type { ElectronView } from "@shared/domain/electron.types";
import { memo, useCallback } from "react";
import { RenameElectron } from "@renderer/features/worldline/components/inputs/ElectronNameInput";

export const ElectronTreeItem  = memo(({ electron }: { electron: ElectronView}) => {
    const { setAtomPointer } = useWorldlineActions();
    const {setActiveUiMode} = useUIActions();
    const editingElectron = useUIStore(state=>{
        return (state.uiMode?.type === 'editElectron'&&state.uiMode.electronId === electron.id)
    });

    const handleSelect = useCallback(() => {
        setAtomPointer({atomId: electron.ownerAtomId, electronId: electron.id});
    }, [electron.ownerAtomId, electron.id, setAtomPointer]);
    const handleContextMenu = useCallback((e:React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setActiveUiMode({
                type: 'contextMenu',
                menu: {
                    x: e.clientX,
                    y: e.clientY,
                    target: {
                        type: 'electron' as const,
                        atomId: electron.ownerAtomId,
                        electronId: electron.id
                    }
                }
            })
        }, [electron.id, setActiveUiMode]);
    return (
        <li>
            {editingElectron?(
                    <RenameElectron atomId={electron.ownerAtomId} electronId={electron.id}/>
                ):(
            <button 
                type="button" 
                onClick={handleSelect}
                onContextMenu={handleContextMenu} 
                className="truncate flex-1 w-full text-left"
                aria-label="Otwórz elektron"
            >
                {electron.filename.replace(/\.[^/.]+$/, "")}
            </button>
        )}
        </li>
    );
});