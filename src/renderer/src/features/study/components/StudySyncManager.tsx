import { useStudyActions } from "@renderer/features/study/store/studyStore";
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import { useEffect, type ReactNode } from "react";

interface StudySyncManagerProps{
    children: ReactNode;
}
export const StudySyncManager = ({children}:StudySyncManagerProps) => {
    const activeElectronId = useWorldlineStore((state)=>state.atomPointer.electronId);
    const {loadStudyData, clearStudyData} = useStudyActions();
    useEffect(()=>{
        if(activeElectronId){
            loadStudyData();
        }else{
            clearStudyData();
        }                
    },[activeElectronId, loadStudyData, clearStudyData]);
    return(
        <>
            {children}
        </>
    )
}
