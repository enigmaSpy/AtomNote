import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import { useUIActions } from "@renderer/shared/store/uiStore";
import { parseWormholeHref } from "@shared/utils/parseWormholeHref";
import type { ComponentProps } from "react";
import type { ExtraProps } from "react-markdown";

type MarkdownLinkProps = ComponentProps<'a'>&ExtraProps;

export const MarkdownLink = ({href, children}:MarkdownLinkProps)=>{
    const {setLayout, setSidePanel} = useUIActions();
    const {setAtomPointer} = useWorldlineActions();
    
    const target = href?parseWormholeHref(href):null;

    const handleClick=()=>{
        if(!target)return;
        const { worldlineData } = useWorldlineStore.getState();
        if (!worldlineData) return;
        const { worldline, electronToAtom } = worldlineData;
        if(target.type==='atom'){
            if(!worldline.atoms[target.id])return;
            setAtomPointer({atomId: target.id, electronId: null});
            setLayout('atomGraph');
            setSidePanel('atomGraph');
        }else{
            const ownerAtomId = electronToAtom[target.id];
            if(!ownerAtomId) return;
            if (!worldline.atoms[ownerAtomId]?.electrons[target.id]) return;
            setAtomPointer({
                atomId: ownerAtomId,
                electronId: target.id
            });
            setLayout('mainGarden');
            setSidePanel('meta');
        }
        
    }
    if(!target){
        return <span>{children}</span>
    }
    return (
        <button type="button" onClick={handleClick}>
            {children}
        </button>
    )
}