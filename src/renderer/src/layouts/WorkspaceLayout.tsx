import { type ReactNode } from "react"
import style from './WorkspaceLayout.module.css'
import { ResizablePanel } from "./components/ResizablePanel";
import { useUIStore } from "@renderer/shared/store/uiStore";

interface WorkspaceLayoutProps {
    sidebar: ReactNode;
    sidebarCollapsed?:boolean;
    content: ReactNode;
    rightPanel?: ReactNode;
    rightPanelCollapsed?:boolean;
}

export const WorkspaceLayout = ({sidebar, content, rightPanel}:WorkspaceLayoutProps ) => {
    const panels = useUIStore(state=>state.panels);
    const sidePanel = useUIStore(state=>state.sidePanel);
    return (
        <main className={style.workspace}>
            
            <ResizablePanel 
                side="left"
                width={panels.left.width}
                minWidth={180}
                maxWidth={420}
                collapsed={panels.left.isCollapsed}
            >
                {sidebar}
            </ResizablePanel>
            <section className={style.content}>
                {content}
            </section>
            {rightPanel&&(
                    <ResizablePanel
                        side="right"
                        width={panels.right.width}
                        minWidth={340}
                        maxWidth={
                            sidePanel!=='meta'? 720: 560
                        }
                        collapsed={panels.right.isCollapsed}
                        
                    >
                        {rightPanel}
                    </ResizablePanel>
            )}
        </main>
    )
}
