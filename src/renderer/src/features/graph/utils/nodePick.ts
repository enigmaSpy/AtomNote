import { useUIStore } from "@renderer/shared/store/uiStore";
import type { WorldlineGraphNode } from "./buildWorldlineGraph";
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";

export const nodePick=((node:WorldlineGraphNode)=>{
    const {setSidePanel, setLayout} = useUIStore.getState().actions;
    const {setAtomPointer} = useWorldlineStore.getState().actions;
    if(node.type==='atom'){
        setSidePanel('atomGraph');
        setLayout('atomGraph')
    }else{
        setAtomPointer({atomId: node.ownerAtomId, electronId:node.id});
    }
});