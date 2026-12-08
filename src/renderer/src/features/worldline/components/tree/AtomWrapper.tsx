import { useEffect, useState } from "react";
import { AtomItem } from "./AtomItem";
import type { AtomView } from "@shared/domain/atom.types";

import { ElectronTreeItem } from "./ElectronTreeItem";
import { useUIStore } from "@renderer/shared/store/uiStore";
import { ReferenceTreeItem } from "./ReferenceTreeItem";

export const AtomWrapper = ({ atom }: { atom: AtomView }) => {
    const [isOpen, setIsOpen] = useState(false);
    const isCreatingElectron = useUIStore(state=>{
        return(state.uiMode?.type === 'createElectron' && state.uiMode.atomId === atom.meta.id)
    });
    const electrons = Object.values(atom.electrons);

    useEffect(()=>{
        if(isCreatingElectron){
            setIsOpen(true)
        }
    },[isCreatingElectron])
    return (
        <li>
            <div 
                onClick={()=>setIsOpen(prev=>!prev)}
                aria-expanded={isOpen}
                aria-label={
                    isOpen? "Zwiń Atom": "Rozwiń Atom"
                }
            >
                <AtomItem atom={atom}/>
            </div>
            {isOpen&&(<ul className="p-4">
                <ReferenceTreeItem atomId={atom.meta.id}/>
                {electrons.map(electron=>(
                    <ElectronTreeItem   
                        key={electron.id}
                        electron={electron}
                    />
                ))}
            </ul>
        )}
        </li>
    )
}