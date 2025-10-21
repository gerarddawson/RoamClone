import { useEffect, useState, useRef } from 'react';
import type { Note, GraphNode, GraphEdge } from '@/lib/types';
import { graphUtils } from '@/lib/graphUtils';
import { Card } from '@/components/ui/card';

interface GraphViewProps {
  notes: Note[];
  currentNoteId: string | null;
  onNodeClick: (noteId: string) => void;
}

export function GraphView({ notes, currentNoteId, onNodeClick }: GraphViewProps) {
  const [graph, setGraph] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>({ nodes: [], edges: [] });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { nodes, edges } = graphUtils.buildGraph(notes);
    
    const width = containerRef.current?.clientWidth || 800;
    const height = containerRef.current?.clientHeight || 600;
    
    const positioned = graphUtils.calculateForceLayout(nodes, edges, width, height);
    
    setGraph({ nodes: positioned, edges });
  }, [notes]);

  if (notes.length === 0) {
    return (
      <Card className="w-full h-full flex items-center justify-center">
        <div className="text-center text-muted-foreground" data-testid="text-graph-empty">
          <div className="text-4xl mb-2">🕸️</div>
          <div>Create notes to see the graph</div>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      ref={containerRef} 
      className="w-full h-full bg-card p-6 overflow-hidden"
      data-testid="graph-view"
    >
      <svg className="w-full h-full" viewBox="0 0 800 600">
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3, 0 6"
              className="fill-muted-foreground"
              opacity="0.3"
            />
          </marker>
        </defs>

        {graph.edges.map((edge, i) => {
          const source = graph.nodes.find(n => n.id === edge.source);
          const target = graph.nodes.find(n => n.id === edge.target);
          
          if (!source || !target || source.x === undefined || source.y === undefined ||
              target.x === undefined || target.y === undefined) {
            return null;
          }

          return (
            <line
              key={i}
              x1={source.x}
              y1={source.y}
              x2={target.x}
              y2={target.y}
              className="stroke-muted-foreground"
              strokeWidth="1"
              opacity="0.3"
              markerEnd="url(#arrowhead)"
              data-testid={`graph-edge-${i}`}
            />
          );
        })}

        {graph.nodes.map((node) => {
          if (node.x === undefined || node.y === undefined) return null;
          
          const isActive = node.id === currentNoteId;
          
          return (
            <g
              key={node.id}
              onClick={() => onNodeClick(node.id)}
              className="cursor-pointer"
              data-testid={`graph-node-${node.id}`}
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={isActive ? 10 : 8}
                strokeWidth={isActive ? 3 : 1}
                className={isActive ? 'stroke-primary fill-primary' : 'stroke-primary/40 fill-primary/60'}
              />
              <text
                x={node.x}
                y={node.y - 15}
                textAnchor="middle"
                className="text-xs fill-foreground font-medium pointer-events-none"
                style={{ userSelect: 'none' }}
              >
                {node.title.length > 20 ? node.title.substring(0, 20) + '...' : node.title}
              </text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}
