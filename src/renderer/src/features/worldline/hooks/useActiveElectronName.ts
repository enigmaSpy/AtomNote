import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";

export const useActiveElectronName = (withoutExt:boolean=false) => useWorldlineStore((state)=>{
    const {atomId, electronId} = state.atomPointer;
    if(!atomId || !electronId) return undefined;
    const filename =  state.worldlineData?.worldline.atoms[atomId]?.electrons[electronId]?.filename;
    if(!filename) return undefined;
    if(withoutExt) return filename.replace(/\.[^/.]+$/, "");
    return filename;
})
