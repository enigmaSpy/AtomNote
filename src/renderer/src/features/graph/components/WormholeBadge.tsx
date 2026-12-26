import type { ReferenceObject } from "@shared/schemas/edges.schema";
import type { Ref } from "react";
import styles from './Graph.module.css'
interface WormholesBadgeProps {
    externalLinks: ReferenceObject;
    badgeRef: Ref<HTMLButtonElement>;
    onClick: ()=>void;
}

export const WormholeBadge =({externalLinks, badgeRef, onClick}:WormholesBadgeProps)=>{
    const count = externalLinks.atoms.length + externalLinks.electrons.length;
    if(!count) return null;
    return(
        <button
            ref={badgeRef}
            type="button"
            className={styles.badge}
            onClick={onClick}
            aria-label={`Zewnętrzne powiązania: ${count}`}
        >
            w{count}
        </button>
    )
}