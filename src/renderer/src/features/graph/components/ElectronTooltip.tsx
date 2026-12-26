import type { AtomViewNode } from "../utils/buildAtomGraph";
import styles from './Graph.module.css'

interface ElectronTooltipProps{
    node: AtomViewNode;
}
export const ElectronTooltip =({node}:ElectronTooltipProps)=>{
    const mastery = Math.round(node.mastery *100);
    const externalCount = node.externalLinks ? node.externalLinks.atoms.length + node.externalLinks.electrons.length:0;

    return (
        <div className={styles.tooltip}>
            <strong>{node.name}</strong>
            {node.domainName&&(
                <span style={{color: node.color}}>
                    {node.domainName}
                </span>
            )}
            <div className={styles.masteryHeader}>
                <span>Opanowanie</span>
                <span>{mastery}%</span>
            </div>

            <div className={styles.progressTrack}>
                <div
                    className={styles.progressFill}
                    style={{
                        width: `${mastery}%`,
                        backgroundColor: node.color
                    }}
                />
            </div>
            {
                node.tags.length > 0 &&(
                    <div className={styles.tags}>
                        {node.tags.slice(0,5).map(tag=>(
                            <span key={tag}>#{tag}</span>
                        ))}
                        {node.tags.length>5&&(
                            <span>{node.tags.length-5}</span>
                        )}
                    </div>
                )
            }
            {
                externalCount>0&&(
                    <span className={styles.externalCount}>
                        Powiązania zewnętrzne: {externalCount}
                    </span>
                )
            }
        </div>
    )
}