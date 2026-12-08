import { AddAtomBondSVG, AddCovalentAtomSVG, AddElectronSVG } from "@renderer/shared/icons/AtomIcons";
import { useUIActions } from "@renderer/shared/store/uiStore";
import type { AtomId } from "@shared/schemas/ids.schema";
import type { MouseEvent } from "react";
import style from './AtomTree.module.css';

export const AtomActions = ({atomId}: {atomId:AtomId}) => {
    const {setActiveUiMode} = useUIActions();
    const handleCreate=(e:MouseEvent<HTMLButtonElement>)=>{
        e.stopPropagation();
        setActiveUiMode({
            type: 'createElectron',
            atomId: atomId
        })
    }

    const handleReferenceElectron =(e:MouseEvent<HTMLButtonElement>)=>{
        e.stopPropagation();
        setActiveUiMode({
            type: 'modal',
            uiType: {
                modal: 'referenceElectron',
                sourceAtomId: atomId
            }
        })
    }

    const handleReferenceEAtom =(e:MouseEvent<HTMLButtonElement>)=>{
        e.stopPropagation();
        setActiveUiMode({
            type: 'modal',
            uiType: {
                modal: 'referenceAtom',
                sourceAtomId: atomId
            }
        })
    }
    return (
        <div className={style.operationWrapper}>
            <button type="button" className="icon-btn" aria-label="Dodaj elektron" onClick={handleCreate}>
                <AddElectronSVG/>
            </button>
            <button type="button" className="icon-btn" aria-label="Dodaj elektron kowalencyjny" onClick={handleReferenceElectron}>
                <AddCovalentAtomSVG/>
            </button>
            <button type="button" className="icon-btn" aria-label="Dodaj splątanie atomowe" onClick={handleReferenceEAtom}> 
                <AddAtomBondSVG/>
            </button>
        </div>
    )
}
