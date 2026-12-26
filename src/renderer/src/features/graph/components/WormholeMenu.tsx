import type { ReferenceObject } from '@shared/schemas/edges.schema';
import styles from './Graph.module.css'
import { useWorldlineActions, useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { useUIActions } from '@renderer/shared/store/uiStore';
import type { NodeRef } from '@shared/domain/edges.types';
import { AtomSVG, ElectronSVG } from '@renderer/shared/icons/AtomIcons';

interface WormholeMenuProps{
    name: string;
    externalLinks: ReferenceObject;
    onClose:()=>void;
}
export const WormholeMenu = ({name, externalLinks, onClose}:WormholeMenuProps) => {
    const atoms = useWorldlineStore(state=>state.worldlineData?.worldline.atoms);
    const electronToAtom = useWorldlineStore(state=>state.worldlineData?.electronToAtom);
    const {setAtomPointer} = useWorldlineActions();
    const {setLayout, setSidePanel} = useUIActions();

    if(!atoms||!electronToAtom) return null;
    const handleNavigate = (target: NodeRef)=>{
        if(target.type === 'atom'){
            if(!atoms[target.id]) return;

            onClose();
            setAtomPointer({
                atomId: target.id,
                electronId: null
            });
            setLayout('atomGraph');
            setSidePanel('atomGraph');
            return;
        }
        const ownerId = electronToAtom[target.id];
        if(!ownerId||!atoms[ownerId]?.electrons[target.id]) return;

        onClose();
        setAtomPointer({
            atomId: ownerId,
            electronId: target.id
        })
        setLayout('mainGarden');
        setSidePanel('meta');
    }
    return (
        <section className={styles.wormholeMenu}>
            <header>
                <strong>{name}</strong>
                <button type='button' onClick={onClose} aria-label='Zamknij'>
                    ×
                </button>
            </header>
            <span>Powiązania zewnętrzne</span>
            {externalLinks.atoms.map(id=>{
                const atom = atoms[id];
                if(!atom) return null;
                return(
                    <button type='button' key={id} onClick={()=>handleNavigate({type: 'atom',id})}>
                        <AtomSVG/>{atom.name}
                    </button>
                )
            })}
            {externalLinks.electrons.map(id=>{
                const ownerId = electronToAtom[id];
                if(!ownerId) return null;
                const atom = atoms[ownerId];
                const electron = atom?.electrons[id];
                if(!atom||!electron) return null;
                return(
                    <button type='button' key={id} onClick={()=>handleNavigate({type:'electron',id})}>
                        <ElectronSVG/> {atom.name}/{electron.filename}
                    </button>
                )
            })}
        </section>
    )
}
