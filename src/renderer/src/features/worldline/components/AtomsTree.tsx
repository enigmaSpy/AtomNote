import { useUIActions } from "@renderer/shared/store/uiStore";
import { useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";

import { Fragment } from "react/jsx-runtime";
import styles from './Worldline.module.css';
import { AtomWrapper } from "./tree/AtomWrapper";

/**
 * Zwraca drzewo aotomów 
 * 
 * @param atoms  atomy z bierzącego wordline
 * @returns 
 */
export const AtomsTree = () => {
    const worldline = useWorldlineStore((state)=> state.worldlineData);
    const {setActiveUiMode} = useUIActions();

    const handleCreate=()=>{
        setActiveUiMode({
            type: 'modal',
            uiType: {
                modal: 'createAtom'
            }
        })
    }
    const atoms = Object.values(worldline?.worldline.atoms??{})
    return (
        <div>
            <button 
                className={styles.newElectronBtn}
                onClick={handleCreate}
            >
                + Dodaj Atom
            </button>
            <ul>
                {atoms.map((atom)=>(
                    <Fragment key={atom.meta.id}>
                        <AtomWrapper atom={atom}/>
                    </Fragment>
                ))}
            </ul>
        </div>
    )
}

