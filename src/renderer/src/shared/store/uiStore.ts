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
    };
export type SidePanelView = 'meta' | 'flashcardsPreview' | 'quizzesPreview';

interface PanelState {width: number; isCollapsed: boolean}
export interface PanelsState{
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
    };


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
    }|null;

type UIView = 'garden'|'stream'
interface UIStoreActions{

    setSidePanel: (type: SidePanelView)=>void;
    setActiveUiMode:(ui:ActiveOperation)=>void;
    setActiveView: (view:UIView)=>void;
    setPanels: (side:'left'|'right', panel: Partial<PanelState>)=>void;
    closeUiMode:()=>void;
}
interface UIState{
    uiMode: ActiveOperation|null;
    sidePanel: SidePanelView;
    activeView: UIView;
    actions: UIStoreActions;
    panels: PanelsState;
}

export const useUIStore = create<UIState>((set)=>({
    sidePanel: 'meta',
    uiMode: null,
    activeView: 'garden',
    panels:{
        left:{
            width: 180,
            isCollapsed: false
        },
        right:{
            width: 240,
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
        setPanels:(side, panel)=>set(state=>({
            panels: {
                ...state.panels,
                [side]:{...state.panels[side], ...panel}
            }
        })),
        closeUiMode:()=>set({uiMode:null})
    }
}));

export const useUIActions =()=> useUIStore(state => state.actions);