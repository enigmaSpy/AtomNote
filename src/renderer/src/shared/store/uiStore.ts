import type { NodeRef } from "@shared/domain/edges.types";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";
import { create } from "zustand";

export type ModalType = 
    |{modal:'createAtom'
    } 
    |{modal:'flashcardsSession'
    } 
    |{modal:'quizzesSession'
    } 
    |{modal:'referenceAtom'
        sourceAtomId: AtomId
    } 
    |{modal:'referenceElectron'
        sourceAtomId: AtomId
    }|{
        modal: 'wormhole',
        sourceElectronId: ElectronId,
        targetType: 'atom'|'electron'
    };
export type SidePanelView = 'meta' | 'flashcardsPreview' | 'quizzesPreview'|'atomGraph';

interface PanelState {width: number; isCollapsed: boolean}
export interface LayoutState{
    left: PanelState;
    right: PanelState;
}

export type ContextMenuTarget =
    |{
        type: "atom";
        atomId: AtomId;
    }
    |{
        type: "electron";
        atomId: AtomId;
        electronId: ElectronId;
    }|{
        type: 'reference';
        sourceAtomId: AtomId;
        refer: {
            type: 'atom';
            id: AtomId
        }|{
            type: 'electron';
            id: ElectronId
        }
    }|{
        type: 'editor',
        sourceElectronId: ElectronId
    };

export type LayoutMode = 'studyPreview'|'mainGarden'|'atomGraph'|'mainStream'|'focusMode';
const PANEL_LAYOUTS: Record<LayoutMode, [boolean,boolean]>={
    mainGarden: [false, false],
    mainStream: [false, true],
    atomGraph: [true, false],
    studyPreview: [true,false],
    focusMode: [true, true]
}
export interface ContextMenuState {
    x: number;
    y: number;
    target: ContextMenuTarget;
}
export type ActiveOperation =
    |{
        type: 'modal',
        uiType: ModalType
    }|{
        type: 'contextMenu';
        menu: ContextMenuState
    }|{
        type: 'editAtom';
        atomId: AtomId;
    }|{
        type: 'editElectron';
        electronId: ElectronId;
    }|{
        type: 'createElectron';
        atomId: AtomId;
    }|{
        type: 'insertWormhole';
        sourceElectronId: ElectronId;
        target: NodeRef;
        label: string;
    }|null;

type UIView = 'garden'|'stream'
interface UIStoreActions{

    setSidePanel: (type: SidePanelView)=>void;
    setActiveUiMode:(ui:ActiveOperation)=>void;
    setActiveView: (view:UIView)=>void;

    setPanels:(panel: LayoutState)=>void;
    setPanel: (side:'left'|'right', panel: Partial<PanelState>)=>void;
    setLayout: (layout:LayoutMode)=>void;
    closeUiMode:()=>void;
}
interface UIState{
    uiMode: ActiveOperation;
    sidePanel: SidePanelView;
    activeView: UIView;
    actions: UIStoreActions;
    prevState: LayoutState|null;
    panels: LayoutState;
}

export const useUIStore = create<UIState>((set)=>({
    sidePanel: 'meta',
    uiMode: null,
    activeView: 'garden',
    prevState: null,
    panels:{
        left:{
            width: 180,
            isCollapsed: false
        },
        right:{
            width: 340,
            isCollapsed: false
        }
    },
    actions: {
        setActiveUiMode:(ui)=>set({
            uiMode: ui
        }),
        setSidePanel:(type)=>set({
            sidePanel: type
        }),
        setActiveView: (view)=>set({
            activeView: view
        }),
        setPanel:(side, panel)=>set(state=>({
            panels: {
                ...state.panels,
                [side]:{...state.panels[side], ...panel}
            }
        })),
        setPanels:(panel)=>set({panels:{...panel}}),
        closeUiMode:()=>set({uiMode:null}),
        setLayout: (mode)=>set(state=>({
            prevState: {...state.panels},
            panels: {
                left: {
                    ...state.panels.left, isCollapsed: PANEL_LAYOUTS[mode][0]
                }, 
                right:{
                    ...state.panels.right, isCollapsed: PANEL_LAYOUTS[mode][1]
                }
            }
        }))
    }
}));

export const useUIActions =()=> useUIStore(state => state.actions);