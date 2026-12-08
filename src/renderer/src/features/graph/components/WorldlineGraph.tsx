import ForceGraph2D from 'react-force-graph-2d';

const graphData = {
    nodes: [
        { id: '1', name: 'JavaScript', group: 1 , f: 2},
        { id: '2', name: 'TypeScript', group: 1 },
        { id: '3', name: 'React', group: 1 },
        { id: '4', name: 'Cybersecurity', group: 2 ,color: '#000'},
        { id: '5', name: 'OWASP', group: 2 }
    ],
    links: [
        
    ]
};

export const WorldlineGraph = () => {
    return (
        <ForceGraph2D
            graphData={graphData}
            backgroundColor="#15151c"
            nodeLabel="name"
            nodeAutoColorBy="f"
            nodeRelSize={6}
            linkColor={() => "color"}
            linkWidth={1.5}
            onNodeClick={node => console.log(node)}
        />
    );
};