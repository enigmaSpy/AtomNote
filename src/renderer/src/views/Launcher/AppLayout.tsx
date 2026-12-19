import { useUIStore } from "@renderer/shared/store/uiStore";

import { GardenView } from "../GardenView";
import { StreamView } from "../StreamView";
import { ModalManager } from "@renderer/features/worldline/components/modals/ModalManager";
import { GlobalContextMenu } from "@renderer/features/worldline/components/context-menu/GlobalContextMenu";
import { useWorldlineActions } from "@renderer/features/worldline/store/worldlineStore";
import { useEffect } from "react";
import { ViewSwitch } from "./components/ViewSwitch";

export function AppLayout() {
  const {fetchRegistry} = useWorldlineActions();
  const activeView = useUIStore(state=>state.activeView);
  useEffect(()=>{
    void fetchRegistry()
  },[])
  return (
    <>
      <GlobalContextMenu/>
      <ModalManager/>
      <div className="mainWrapper">
        <ViewSwitch/>
        {
          activeView === 'garden'?
            <GardenView/>:<StreamView/>
        }
      </div>
    </>
    
  );
}