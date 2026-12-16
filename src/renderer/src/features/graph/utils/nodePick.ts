import { useUIStore } from "@renderer/shared/store/uiStore";
import type { WorldlineGraphNode } from "./buildWorldlineGraph";
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";

export const nodePick=((node:WorldlineGraphNode)=>{
    const {setSidePanel, setLayout} = useUIStore.getState().actions;
    const {setAtomPointer} = useWorldlineStore.getState().actions;
    if(node.type==='atom'){
        setSidePanel('atomGraph');
        setLayout('atomGraph');
        setAtomPointer({
            atomId: node.id,
            electronId: null
        });
    }else{
        setSidePanel('meta');
        setLayout('mainGarden')
        setAtomPointer({atomId: node.ownerAtomId, electronId:node.id});
    }
});