import {unified} from 'unified';
import {visit} from 'unist-util-visit'
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm'
import type { ReferenceObject } from '@shared/schemas/edges.schema';
import {type AtomId,type ElectronId } from '@shared/schemas/ids.schema';
import { parseWormholeHref } from '@shared/utils/parseWormholeHref';

const parser = unified().use(remarkParse).use(remarkGfm)

export function extractWormholes(content: string):ReferenceObject{
    const tree = parser.parse(content);
    
    const atoms = new Set<AtomId>();
    const electrons = new Set<ElectronId>();

    visit(tree, 'link', (node)=>{
        const target = parseWormholeHref(node.url);
        if(!target)return;

        if(target.type === 'atom'){
            atoms.add(target.id)
        }else{
            electrons.add(target.id)
        }
    })
    return{
        atoms: [...atoms],
        electrons: [...electrons]        
    }
}

//const tree = parser.parse(
//    "# Docker\n\n[Dokumentacja](https://docker.com)"
//);

//console.dir(tree, {depth: null});
const content = `
    # Docker\n\n[Dokumentacja](wormhole://atom/abc123)\n\n
    # Docker2\n\n[Dokumentacja](wormhole://atom/abc123)\n\n
    # Gocker\n\n[Dokumentacja](wormhole://electron/abc124)\n\n

`
console.table(extractWormholes(content));