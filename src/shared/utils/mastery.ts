export function calculateItemMastery(attempts:number):number{
    if(!Number.isInteger(attempts)||attempts<1){
        return 0;
    }
    return 1/attempts;
}

export function calculateAverageMastery(values:number[]):number{
    if(values.length===0)return 0;
    return values.reduce((sum, mastery)=>sum+mastery,0)/values.length;
}
interface ElectronMastery{
    mastery: number;
    masteryEvaluatedAt: string | null;
}
export function calculateAtomMastery(electrons: ElectronMastery[]):number{
    const evaluated = electrons.filter(electron=>electron.masteryEvaluatedAt!==null);
    return calculateAverageMastery(evaluated.map(electron=>electron.mastery));
}