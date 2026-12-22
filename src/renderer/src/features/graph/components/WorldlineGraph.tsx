import ForceGraph2D, { type ForceGraphMethods } from 'react-force-graph-2d';
import { buildWorldlineGraph, type WorldlineGraphLink, type WorldlineGraphNode } from '../utils/buildWorldlineGraph';
import { useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { useEffect, useMemo, useRef } from 'react';
import { nodePick } from '../utils/nodePick';
import { forceX, forceY } from 'd3-force';


export const WorldlineGraph = () => {
    const worldline = useWorldlineStore(state=>state.worldlineData?.worldline);
    const fgRef = useRef<ForceGraphMethods<WorldlineGraphNode, WorldlineGraphLink>>(undefined);

    const graphData = useMemo(()=>{
        if(!worldline) return null;
        const {atomNodes, electronNodes, links} = buildWorldlineGraph(worldline);
        return{
            nodes:[...atomNodes, ...electronNodes],
            links
        }
    }, [worldline]);

    useEffect(()=>{
        const fg = fgRef.current;
        if(!fg) return;
        fg.d3Force('charge')?.strength(-40).distanceMax(190);
        fg.d3Force('x', forceX(0).strength(0.01));
        fg.d3Force('y', forceY(0).strength(0.01));
        fg.d3ReheatSimulation();
    },[graphData]);
    if(!graphData) return null;

    return(
        <ForceGraph2D<WorldlineGraphNode, WorldlineGraphLink>
            ref={fgRef}
            graphData={graphData}
            backgroundColor="transparent"
            nodeLabel="name"
            nodeColor='color'
            nodeRelSize={4}
            nodeVal={node=>node.type==='atom'?Math.min(5+node.electronCount,35):1}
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
            nodeCanvasObjectMode={()=>'after'}
            nodeCanvasObject={(node, ctx, globalScale)=>{
                if(node.type === 'atom' && node.x &&node.y){
                    const label = node.name;
                    const fontSize =10/globalScale;
                    ctx.font=`${fontSize}px Sans-Serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline='middle';
                    ctx.fillStyle ='white';
                    ctx.fillText(label, node.x, node.y)
                }
            }}
            linkDirectionalArrowLength={link=>link.type==='ownership'?0:4}
            linkWidth={node=>node.weight}
            onNodeClick={nodePick}
        />
    )
};