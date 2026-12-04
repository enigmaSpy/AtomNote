import { AddAtomBondSVG, AddCovalentAtomSVG, AddElectronSVG } from "@renderer/shared/icons/AtomIcons";
import style from './AtomTree.module.css'
import { useUIActions } from "@renderer/shared/store/uiStore";
import type { AtomId } from "@shared/schemas/ids";

export const AtomActions = ({atomId}: {atomId:AtomId}) => {
    const {setCreatingElectron, setCreatingAtomReference, setCreatingElectronReference} = useUIActions();

  
    return (
        <div className={style.operationWrapper}>
            <button type="button" className="icon-btn" aria-label="Dodaj elektron" onClick={()=>setCreatingElectron(atomId)}>
                <AddElectronSVG/>
            </button>
            <button type="button" className="icon-btn" aria-label="Dodaj elektron kowalencyjny" onClick={()=>setCreatingElectronReference(atomId)}>
                <AddCovalentAtomSVG/>
            </button>
            <button type="button" className="icon-btn" aria-label="Dodaj splątanie atomowe" onClick={()=>setCreatingAtomReference(atomId)}> 
                <AddAtomBondSVG/>
            </button>
        </div>
    )
}
