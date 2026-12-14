import ForceGraph2D from 'react-force-graph-2d';
import { buildWorldlineGraph, type WorldlineGraphLink, type WorldlineGraphNode } from '../utils/buildWorldlineGraph';
import { useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { useMemo } from 'react';
import { nodePick } from '../utils/nodePick';


export const WorldlineGraph = () => {
    const worldline = useWorldlineStore(state=>state.worldlineData?.worldline);

    const graphData = useMemo(()=>{
        if(!worldline) return null;
        const {atomNodes, electronNodes, links} = buildWorldlineGraph(worldline);
        return{
            nodes:[...atomNodes, ...electronNodes],
            links
        }
    }, [worldline]);
    if(!graphData) return null;

    return(
        <ForceGraph2D<WorldlineGraphNode, WorldlineGraphLink>
            graphData={graphData}
            backgroundColor="#111"
            nodeLabel="name"
            nodeColor='color'
            nodeRelSize={4}
        
            nodeVal={node=>node.type==='atom'?5+node.electronCount:1}
            linkColor={link => {
                switch (link.type) {
                    case 'ownership':
                        return '#475569';

                    case 'reference':
                        return '#60a5fa';

                    case 'link':
                        return '#a78bfa';
                }
            }}
            linkWidth="weight"
            onNodeClick={nodePick}
        />
    )
};