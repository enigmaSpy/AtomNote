import { useUIActions, useUIStore } from "@renderer/shared/store/uiStore";
import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";
import type { ElectronView } from "@shared/domain/types";
import { memo, useCallback } from "react";
import { RenameElectron } from "@renderer/features/worldline/components/inputs/ElectronNameInput";

export const ElectronTreeItem  = memo(({ electron, borrowedFrom }: { electron: ElectronView, borrowedFrom?:string }) => {
    const { setAtomPointer } = useWorldlineActions();
    const {openContextMenu} = useUIActions();
    const editingElectron = useUIStore(s=>s.editingElectron);

    
    const handleSelect = useCallback(() => {
        setAtomPointer({atomId: electron.ownerAtomId, electronId: electron.id});
    }, [electron.ownerAtomId, electron.id, setAtomPointer]);
    const handleContextMenu = useCallback((e:React.MouseEvent) => {
            e.preventDefault();
            openContextMenu({
                x: e.clientX,
                y: e.clientY,
                target: {
                    type: 'electron' as const,
                    atomId: electron.ownerAtomId,
                    electronId: electron.id
                }
            })
        }, [electron.id, openContextMenu]);
    return (
        <li>
            {editingElectron?.atomId === electron.ownerAtomId && editingElectron.electronId === electron.id?(
                    <RenameElectron atomId={electron.ownerAtomId} electronId={electron.id}/>
                ):(
            <button 
                type="button" 
                onClick={handleSelect}
                onContextMenu={handleContextMenu} 
                className="truncate flex-1 w-full text-left"
                aria-label="Otwórz elektron"
            >
                {electron.filename.replace(/\.[^/.]+$/, "")}{borrowedFrom?`/${borrowedFrom}`:""} 
            </button>
        )}
        </li>
    );
});