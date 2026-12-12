import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from './ResizablePanel.module.css'
import { useUIActions } from "@renderer/shared/store/uiStore";

interface ResizablePanelProps{
    side: 'left' |'right';
    width: number;
    minWidth: number;
    maxWidth: number;
    collapsedWidth?: number;
    collapsed: boolean;
    children:ReactNode;
}
interface DragState{
    startX: number;
    startWidth: number;
    pointerId: number;
}

export const ResizablePanel = ({
    side, width, minWidth, maxWidth, collapsedWidth=0, collapsed, children
}:ResizablePanelProps) => {
    const {setPanels} = useUIActions();
    const dragRef = useRef<DragState|null>(null);
    const [isResizing, setIsResizing] = useState(false);

    const handlePointerDown=(e: PointerEvent<HTMLDivElement>)=>{
        if(collapsed||e.button!==0)return;
        e.preventDefault();
        dragRef.current={
            startX: e.clientX,
            startWidth: width,
            pointerId: e.pointerId
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsResizing(true);
    }
    const handlePointerMove=(e:PointerEvent<HTMLDivElement>)=>{
        const drag = dragRef.current;
        if(!drag||drag.pointerId !== e.pointerId)return;
        const delta = e.clientX-drag.startX;
        const nextWidth = side === 'left'
            ?drag.startWidth+delta
            :drag.startWidth-delta;
            
            const clampedWidth = Math.min(maxWidth, Math.max(minWidth, nextWidth));
            setPanels(side,{width: clampedWidth});
    };
    const stopResizing =()=>{
        dragRef.current = null;
        setIsResizing(false);
    }
    return (
        <aside
            className={styles.panel}
            data-side={side}
            data-collapsed={collapsed}
            data-resizing={isResizing}
            style={{
                width: collapsed?collapsedWidth:width
            }}
        >
            <div className={styles.content}>
                {children}
            </div>
            {!collapsed&&(
                <div
                    className={styles.resizeHandle}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={stopResizing}
                    onPointerCancel={stopResizing}
                    onLostPointerCapture={stopResizing}
                />
            )}
        </aside>
    )
}
