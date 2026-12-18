import ForceGraph2D, {type ForceGraphMethods} from 'react-force-graph-2d';
import { forceRadial, forceCollide } from 'd3-force';
import { useEffect, useMemo, useRef } from 'react'; 
import { buildAtomGraph, type AtomViewNode } from '../utils/buildAtomGraph';
import type { WorldlineGraphLink } from '../utils/buildWorldlineGraph';
import { getNodeRadius, getTargetRadius } from '../utils/atomGraphPhysic';
import { nodePick } from '../utils/nodePick';
import { useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';

export const AtomGraph = () => {
  const worldline = useWorldlineStore(state=>state.worldlineData?.worldline);
  const electronToAtom = useWorldlineStore(state=>state.worldlineData?.electronToAtom);
  const atomId = useWorldlineStore(state=>state.atomPointer.atomId);
  const graphRef = useRef<ForceGraphMethods<AtomViewNode, WorldlineGraphLink>|undefined>(undefined);
  const grapData = useMemo(()=>{
    if(!worldline||!atomId||!electronToAtom) return {nodes:[], links:[]};
    const {nodes, links}=buildAtomGraph(worldline, electronToAtom, atomId);
    return{nodes, links}
  },[worldline, electronToAtom, atomId]);
  useEffect(()=>{
    const graph = graphRef.current;
    if(!graph) return;
    graph.d3Force('center',null);
    graph.d3Force('charge')?.strength(-40);

    graph.d3Force('radial', forceRadial<AtomViewNode>(getTargetRadius, 0,0).strength(0.4));
    graph.d3Force('collision', forceCollide<AtomViewNode>(node=>getNodeRadius(node)+5).strength(0.9));
    graph.d3Force('link')?.distance(45).strength((link: WorldlineGraphLink)=>link.type==='link'?0.4:0);
    graph.d3ReheatSimulation();
  },[grapData]);
  return (
    <ForceGraph2D<AtomViewNode, WorldlineGraphLink>
      ref={graphRef}
      graphData={grapData}
      backgroundColor="transparent"
      nodeLabel="name"
      nodeColor="color"
      linkDirectionalParticles={2}
      nodeRelSize={1}
      nodeVal={node=>getNodeRadius(node)**2}
      linkVisibility={link=>link.type!=='ownership'}
      linkColor={link=>link.type==='reference'?"#a78bfa":"#64748b"}
      linkLineDash={link=>link.type==='reference'?[5,5]:null}
      linkWidth={1.5}
      enableNodeDrag={false}
      d3AlphaDecay={0.02}
      d3VelocityDecay={0.4}
      cooldownTime={4000}
      onNodeClick={nodePick}
    />
  )
}
