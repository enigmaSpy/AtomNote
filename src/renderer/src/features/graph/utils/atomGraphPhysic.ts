import type { AtomViewNode } from "./buildAtomGraph";

const MIN_RADIUS = 50;
const MAX_RADIUS = 180;
export const getTargetRadius=(node:AtomViewNode):number=>{
    switch (node.role) {
        case 'nucleus':
            return 0;
        case 'satellite':
            return 280;
        case 'referenced':
            return 210;
        case 'owned':
            return MIN_RADIUS + (1-node.mastery)*(MAX_RADIUS-MIN_RADIUS);
    }
}

export const getNodeRadius=(node:AtomViewNode):number=>{
    switch (node.role) {
        case 'nucleus':
            return 20;
        case 'satellite':
            return 14;
        case 'owned':
        case 'referenced':
            return 7
    }
}