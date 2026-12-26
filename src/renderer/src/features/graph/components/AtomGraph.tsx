import ForceGraph2D, {type ForceGraphMethods} from 'react-force-graph-2d';
import { forceRadial, forceCollide } from 'd3-force';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'; 
import { buildAtomGraph, type AtomViewNode } from '../utils/buildAtomGraph';
import type { WorldlineGraphLink } from '../utils/buildWorldlineGraph';
import { getNodeRadius, getTargetRadius } from '../utils/atomGraphPhysic';
import { nodePick } from '../utils/nodePick';
import { useWorldlineStore } from '@renderer/features/worldline/store/worldlineStore';
import { type ElectronId } from '@shared/schemas/ids.schema';
import styles from './Graph.module.css'
import { WormholeBadge } from './WormholeBadge';
import { ElectronTooltip } from './ElectronTooltip';
import { WormholeMenu } from './WormholeMenu';
export const AtomGraph = () => {
  const worldline = useWorldlineStore(state=>state.worldlineData?.worldline);
  const electronToAtom = useWorldlineStore(state=>state.worldlineData?.electronToAtom);
  const atomId = useWorldlineStore(state=>state.atomPointer.atomId);
  const graphRef = useRef<ForceGraphMethods<AtomViewNode, WorldlineGraphLink>|undefined>(undefined);

  const [hoveredNode, setHoveredNode] = useState<AtomViewNode|null>(null);
  const [activeWormhole, setActiveWormhole] = useState<ElectronId|null>(null);
  const hoverTimeRef = useRef<ReturnType<typeof setTimeout>|null>(null);
  const tooltipRef = useRef<HTMLDivElement|null>(null);
  const wrapperRef = useRef<HTMLDivElement|null>(null);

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

  const badgeRefs = useRef(new Map<ElectronId, HTMLButtonElement>);
  const externalNodes = useMemo(()=>grapData.nodes.filter(node=>
      node.type === 'electron' && node.role === 'owned'&&node.externalLinks
  ),[grapData]);

  const updateBadgePosition = useCallback(()=>{
    const graph = graphRef.current;
    if(!graph) return;
    
    for (const node of externalNodes){
      if(node.type !== 'electron')continue;
      if(node.x === undefined || node.y === undefined) continue;
      const badge = badgeRefs.current.get(node.id);
      if(!badge) continue;
      const position = graph.graph2ScreenCoords(node.x, node.y)

      const offset = getNodeRadius(node)*graph.zoom();

      badge.style.transform=`
        translate(
          ${position.x + offset + 5}px,
          ${position.y}px
          )
          translateY(-50%)
      `;
      badge.style.visibility ='visible';
    }
  },[externalNodes]);

  const handleNodeHover = useCallback((node:AtomViewNode|null)=>{
      if(hoverTimeRef.current!==null){
        clearTimeout(hoverTimeRef.current);
        hoverTimeRef.current = null;
      }
      setHoveredNode(null);
      if(!node||node.type!=='electron')return;

      hoverTimeRef.current = setTimeout(()=>{
        setHoveredNode(node);
        hoverTimeRef.current = null;
      }, 250)
  },[]);

  useLayoutEffect(()=>{
    updateBadgePosition()
  },[updateBadgePosition])

  useEffect(()=>{
    setHoveredNode(null);
    return()=>{
      if(hoverTimeRef.current!==null){
        clearTimeout(hoverTimeRef.current)
      }
    }
  },[]);
  useEffect(()=>{
    setActiveWormhole(null);
  },[atomId]);
  const updateOverlay =useCallback(()=>{
    updateBadgePosition();
  },[updateBadgePosition]);

  const selectedNode = externalNodes.find(node=>node.id===activeWormhole);
  return (
    <div className={styles.graphWrapper}>
      <ForceGraph2D<AtomViewNode, WorldlineGraphLink>
        ref={graphRef}
        graphData={grapData}
        backgroundColor="transparent"
        nodeLabel="name"
        nodeColor="color"
        nodeRelSize={1}
        nodeVal={node=>getNodeRadius(node)**2}
        linkVisibility={link=>link.type!=='ownership'}
        linkColor={link=>link.type==='reference'?"#a78bfa":"#64748b"}
        linkLineDash={link=>link.type==='reference'?[5,5]:null}
        linkWidth={link=>link.type==='link'?1.2: 1.5}
        linkDirectionalArrowLength={link=>link.type==='link'?4:0}
        linkDirectionalArrowRelPos={0.75}
        enableNodeDrag={false}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.4}
        cooldownTime={4000}
        onNodeClick={nodePick}
        onNodeHover={handleNodeHover}
        onBackgroundClick={()=>setActiveWormhole(null)}
        onEngineTick={updateOverlay}  
        onEngineStop={updateOverlay}   
        onZoom={updateOverlay}     
    />
    <div ref={wrapperRef} className={styles.graphWrapper} onMouseLeave={()=>handleNodeHover(null)}>
      {hoveredNode&&(
        <div ref={tooltipRef} className={styles.tooltipPosition}>
          <ElectronTooltip node={hoveredNode}/>
        </div>
      )}
    </div>
    {
      selectedNode?.externalLinks&&(
        <WormholeMenu name={selectedNode.name} externalLinks={selectedNode.externalLinks} onClose={()=>setActiveWormhole(null)}/>
      )
    }
    {
      externalNodes.map(node=>{
        if(node.type !== 'electron' || !node.externalLinks) return null;
        return(
          <WormholeBadge
            key={node.id}
            externalLinks={node.externalLinks}
            badgeRef={element=>{
              if(element){
                badgeRefs.current.set(node.id, element);
              }else(
                badgeRefs.current.delete(node.id)
              )
            }}
            onClick={()=>{
              handleNodeHover(null);
              setActiveWormhole(prev=> prev===node.id?null:node.id);
            }}
          />
        )
      })
    }
    </div>
  )
}
