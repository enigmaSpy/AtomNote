import { useUIActions, useUIStore } from "@renderer/shared/store/uiStore";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AtomContextMenu } from "./AtomContextMenu";
import { ElectronContextMenu } from "./ElectronContextMenu";
import { AtomRefContextMenu } from "./AtomRefContextMenu";
import { ElectronRefContextMenu } from "./ElectronRefContextMenu";
import styles from './ContextMenu.module.css'
import { EditorContextMenu } from "./EditorContextMenu";
export const GlobalContextMenu=()=>{
    const menu = useUIStore(state=>{
        return state.uiMode?.type==='contextMenu'?state.uiMode.menu:null;
    });
    const {closeUiMode} = useUIActions();

    const menuRef = useRef<HTMLDivElement>(null);
    useEffect(()=>{
        if (!menu) return;

        const handlePointerDown = (e: PointerEvent)=>{
            if(menuRef.current&&!menuRef.current.contains(e.target as Node)){
                closeUiMode();
            }
        };

        const handleEscape = (e: KeyboardEvent)=>{
            if(e.key === 'Escape'){
                closeUiMode();
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleEscape);

        return ()=>{
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleEscape);
        }
    }, [menu, closeUiMode]);
    if (!menu) return null;

    return createPortal(
        <div
            ref={menuRef}
            role="menu"
            onContextMenu={(e)=>e.preventDefault()}
            style={{
                position: "fixed",
                top: menu.y,
                left: menu.x,
                zIndex: 9999
            }}
            className={styles.content}
        >
            {(menu.target.type === "atom")&& <AtomContextMenu atomId={menu.target.atomId} />}
            {(menu.target.type === "electron")&& <ElectronContextMenu
                    atomId={menu.target.atomId}
                    electronId={menu.target.electronId}
            />}
            {(menu.target.type === "reference"&&menu.target.refer.type==="atom")&&<AtomRefContextMenu 
                sourceId={menu.target.sourceAtomId} refer={menu.target.refer}
            />}
            {(menu.target.type === "reference"&&menu.target.refer.type==="electron")&&<ElectronRefContextMenu 
                sourceId={menu.target.sourceAtomId} refer={menu.target.refer}
            />}
            {(menu.target.type === 'editor'&&(
                <EditorContextMenu sourceElectronId={menu.target.sourceElectronId}/>
            ))}
        </div>,
        document.body
    )
}