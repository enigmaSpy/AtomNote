import { useState } from "react";
import { useCodeReference } from "../hooks/useCodeReference";
import styles from './CodeReference.module.css';
interface CodeReferenceProps{
    rawText: string;
    onUpdateHash?: (hash:string)=>void; 
}
export const CodeReference = ({rawText, onUpdateHash}:CodeReferenceProps) => {
    const {data, reference, codeError, isLoading, refresh} =useCodeReference(rawText);
    const [copyState, setCopyState] = useState<'idle'|'copied'|'error'>('idle');

    const handleCopy=async()=>{
        if(!data)return;
        try {
            await navigator.clipboard.writeText(data.code);
            setCopyState('copied');
        } catch (error) {
            setCopyState('error');
        }
    }

    if(isLoading)return (
        <div className={styles.wrapper}>Wczytywanie fragmentu kodu...</div>
    );
    if(codeError||!data||!reference)return(
        <div className={styles.wrapper}>
            <span className={styles.error}>
                {codeError??"ERR_UNKNOWN"}
            </span>
            <button onClick={refresh}>
                Spróbuj ponownie
            </button>
        </div>
    )
    const lines = data.code.split('\n');
    return (
        <section className={styles.wrapper}>
            <header className={styles.header}>
                <span className={styles.filename}>{reference.source}/{reference.file}</span>
                <span>L{data.start}-{data.end}</span>
                <span className={styles.syncState} data-state={data.syncState}>{data.syncState}</span>
                {onUpdateHash&& data.syncState!=='matched' &&!data.truncated &&(
                    <button type="button" onClick={()=>onUpdateHash(data.currentHash)}>
                        {data.syncState === 'unpinned'?'Zapamiętaj wersję':'ZAakceptuj zmiany'}
                    </button>
                )}
                <button type="button" onClick={()=>{
                    setCopyState('idle');
                    refresh();
                }}>Odśwież</button>
                <button onClick={handleCopy}>
                    {copyState==='copied'?'Skopiowano':copyState==='error'?'Błąd kopiowania':'kopiuj'}
                </button>
            </header>

            <pre className={styles.code}>
                <code>
                    {lines.map((line, index)=>(
                        <span key={index + data.start} className={styles.line}>
                            <span aria-hidden='true' className={styles.lineNumber}>
                                {data.start+index}
                            </span>
                            <span>
                                {line}
                            </span>
                        </span>
                    ))}
                </code>
            </pre>
            {data.truncated&&(
                <div className={styles.warning}>
                    Wyświetlono sktócony fragment kodu
                </div>
            )}
        </section>
    )
}
