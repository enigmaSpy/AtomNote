import { parseWormholeHref } from "@shared/utils/parseWormholeHref";
import { defaultUrlTransform, type UrlTransform } from "react-markdown";

export const markdownUrlTransform: UrlTransform=(url,key,node)=>{
    if(node.tagName === 'a'&& key==='href' && parseWormholeHref(url)){
        return url;
    }
    return defaultUrlTransform(url);
}