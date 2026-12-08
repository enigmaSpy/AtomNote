import { useWorldlineActions, useWorldlineStore } from "@renderer/features/worldline/store/worldlineStore";
import type { AtomMeta } from "@shared/schemas/atom.schema";
import type { DomainId } from "@shared/schemas/ids.schema";
import { validateFileName } from "@shared/utils/fileName";
import { useRef, useState } from "react";
import styles from '@renderer/features/worldline/components/Worldline.module.css';
import type { AtomCreatePayload } from "@shared/domain/atom.types";
import { randomColor } from "../../utils/randomColor";
export const CreateAtomModal = () => {
    const domains = useWorldlineStore(state=> state.worldlineData?.worldline.domains);
    const {createAtom} = useWorldlineActions();

    const [atomName, setAtomName] = useState("");
    const [atomDomain, setAtomDomain] = useState<string>("");
    const [atomDescription, setAtomDescription] = useState("");
    const [createError, setCreateError] = useState<string|null>(null);
    const [domainColor, setDomainColor] = useState(randomColor);

    const atomNameRef = useRef<HTMLInputElement>(null);
    const domainNameRef = useRef<HTMLInputElement>(null);

    const validationStatus = validateFileName(atomName);
    

    const existingDomain = Object.values(domains ?? {}).find(domain =>
            domain.name.toLowerCase() ===
            atomDomain.trim().toLowerCase()
    );
    const handleCreate=(async(e)=>{
        e.preventDefault();
        if(!atomName.trim()){
            atomNameRef.current?.focus();
            return;
        }
        if(!validationStatus.valid){
            atomNameRef.current?.focus();
            return;
        }
        const atomContent:AtomCreatePayload = {
            description: atomDescription,
        }
        const createResult = await createAtom(atomContent,atomName.trim(),
            {
                name: atomDomain.trim(),
                color: existingDomain?.color ?? domainColor
            }
        );
        if (createResult.status === 'error') {
            setCreateError(createResult.code);            
        }else{
            setCreateError(null);
            setAtomName('');
            setAtomDescription('');
            setAtomDomain("");
            setDomainColor(randomColor)
        }
        
    });
    
    return (
        <form className={styles.createAtomForm} onSubmit={handleCreate}>
            <div className="errorInfo">{createError&&(<span >Błąd zapisu: {createError}</span>)}</div>
            {!validationStatus.valid && atomName.length>0?validationStatus.reason:""}
            <input type="text" placeholder="Nazwa" className="input" value={atomName} onChange={(e)=>setAtomName(e.target.value)} ref={atomNameRef}/>
            <div>
                <input 
                    placeholder="Domena" 
                    list="domains" 
                    className="input" 
                    value={atomDomain} 
                    onChange={(e)=>setAtomDomain(e.target.value)} 
                    ref={domainNameRef}
                />
                <input
                    type="color"
                    value={existingDomain?.color ?? domainColor}
                    disabled={!!existingDomain}
                    onChange={e => setDomainColor(e.target.value)}
                />
            </div>
            <datalist id="domains">
                {
                    domains && Object.entries(domains).map(([id, domain])=>(
                        <option key={id} value={domain.name}/>
                    ))
                }
            </datalist>
            
            <textarea placeholder="Opis" className='textarea'  value={atomDescription} onChange={(e)=>setAtomDescription(e.target.value)}/>
            <button type="submit">Zapisz</button>
        </form>
    )
}
