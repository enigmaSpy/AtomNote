import type { ElectronId } from "@shared/schemas/ids.schema"
import { useWorldlineActions, useWorldlineStore } from "../../store/worldlineStore"
import { useUIActions } from "@renderer/shared/store/uiStore";
import type { NodeRef } from "@shared/domain/edges.types";

interface WormholeModalProps{
    sourceElectronId: ElectronId,
    targetType: 'atom'|'electron'
}

export const WormholeModal = ({sourceElectronId, targetType}:WormholeModalProps) => {
    const atoms = useWorldlineStore(state=>state.worldlineData?.worldline.atoms);
    const {setActiveUiMode} = useUIActions();

    if(!atoms) return null;
    const handleSelect = (target: NodeRef, label: string)=>{
        setActiveUiMode({
            type: 'insertWormhole',
            sourceElectronId,
            target,
            label
        });
    }
    return (
        <div>
            <h2>
                {targetType === 'atom'? 'Wybierz atom':'Wybierz elektron'}
            </h2>
            {Object.values(atoms).map(atom=>(
                <div key={atom.meta.id}>
                    {targetType === 'atom'?(
                        <button
                            type="button"
                            onClick={()=>handleSelect({type:'atom', id: atom.meta.id}, atom.name)}
                        >
                            {atom.name}
                        </button>
                    ):(
                        <>
                            <h3>{atom.name}</h3>
                            {Object.values(atom.electrons)
                                .filter(electron=> electron.id !== sourceElectronId)
                                .map(electron=>(
                                <button
                                    type="button"
                                    onClick={()=>handleSelect({type: 'electron', id: electron.id}, electron.filename)}
                                >
                                    {electron.filename}
                                </button>
                            ))}
                        </>
                    )}
                </div>
            ))}
        </div>
    )
}
