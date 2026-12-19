import type { ResolvedCodeRef } from "@shared/domain/codeRef.types"
import type { ErrorCode } from "@shared/domain/errors.types";
import { parseCodeRefBlock } from "@shared/parseCodeRefBlock";
import { useEffect, useMemo, useState } from "react"

export const useCodeReference = (rawText:string) => {
    const [data,setData]=useState<ResolvedCodeRef|null>(null);
    const [codeError,setCodeError] = useState<ErrorCode|null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [revision,setRevision] = useState(0);

    const parsedRef = useMemo(()=>{
        return parseCodeRefBlock(rawText);
    },[rawText]);

    useEffect(()=>{
        if(parsedRef.status === 'error'){
            setCodeError(parsedRef.code);
            setData(null);
            setIsLoading(false);
            return;
        }
        let isCancelled = false;
        const resolveReference = async()=>{
            setIsLoading(true);
            setCodeError(null);
            setData(null);

            try {
                const result = await window.api.codeRef.resolveCodeRef(parsedRef.data);
                if(isCancelled) return;
                if(result.status==='error'){
                    setCodeError(result.code);
                    return;
                }
                setData(result.data);
            } catch (error) {
                if(!isCancelled){
                    setCodeError('ERR_UNKNOWN');
                }
            }finally{
                if(!isCancelled){
                    setIsLoading(false);
                }
            }
        }
        void resolveReference();
        return()=>{
            isCancelled=true;
        }
    },[parsedRef, revision]);
    const refresh =()=>{
        setRevision(prev=>prev+1);
    }
    return{
        data,
        codeError,
        isLoading,
        refresh,
        reference: parsedRef.status === 'ok'?parsedRef.data:null
    }
}
