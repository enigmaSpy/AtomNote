import { calculateItemMastery } from "./mastery";

interface ItemMastery{
    id: string;
    mastery: number;
}
interface ItemResult{
    id: string;
    attempts: number;
}

export function applySessionResults<T extends ItemMastery>(items: T[], results:ItemResult[]):T[]|null{
    const resultMap = new Map(results.map(result =>[result.id, result.attempts]));
    if(resultMap.size !==results.length) return null;
    if(resultMap.size !== items.length) return null;

    const updatedItems: T[]=[];
    for(const item of items){
        const attempts = resultMap.get(item.id);
        if(attempts===undefined||!Number.isInteger(attempts)||attempts<1) return null;
        updatedItems.push({...item, mastery: calculateItemMastery(attempts)});
    }
    return updatedItems;
}
