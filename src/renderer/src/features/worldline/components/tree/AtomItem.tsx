import { useUIActions, useUIStore } from "@renderer/shared/store/uiStore";
import type { AtomView } from "@shared/domain/atom.types";
import { memo, useCallback, type MouseEvent } from "react";
import style from './AtomTree.module.css'
import { AtomActions } from "./AtomActions";
import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import { AtomRenameInput } from "@renderer/features/worldline/components/inputs/AtomRenameInput";
import { CreateElectron } from "@renderer/features/worldline/components/inputs/ElectronNameInput";

export const AtomItem = memo(({ atom }: { atom: AtomView }) => {
    const {setActiveUiMode} = useUIActions();
    const { setAtomPointer } = useWorldlineActions();
    const isEditing = useUIStore(state=>{
        return(state.uiMode?.type === 'editAtom' && state.uiMode.atomId === atom.meta.id)
    });
    const isCreatingElectron = useUIStore(state=>{
        return (state.uiMode?.type === 'createElectron' && state.uiMode.atomId === atom.meta.id )
    });
    const atomPointer = useWorldlineStore(state=>state.atomPointer);

    const handleContextMenu = useCallback((e:MouseEvent) => {
        e.preventDefault();
        setActiveUiMode({
            type: 'contextMenu',
            menu:{
                x: e.clientX,
                y: e.clientY,
                target: {
                    type: 'atom' as const,
                    atomId: atom.meta.id
                }
            } 
        })
    }, [atom.meta.id, setActiveUiMode]);
    const handleOnClick =()=>{
        if(atomPointer.electronId===null){
            setAtomPointer({atomId: atom.meta.id,electronId: null})
        }
    }
    return (
        <div className="cursor-pointer bg-amber-300 text-balance">
            {isEditing?(
                <AtomRenameInput atom={atom}/>
            ):(
                <>
                    <div className={style.atomItem} onContextMenu={handleContextMenu}>
                        <button 
                            className={style.atomBtn}
                            type="button" 
                            onClick={handleOnClick} 
                            
                        >
                            {atom.name} 
                        </button>
                        <AtomActions atomId={atom.meta.id}/>
                    </div>
                    {isCreatingElectron&&(
                        <CreateElectron atomId={atom.meta.id}/>
                    )}
                </>
            )}
        </div>
    );
});
