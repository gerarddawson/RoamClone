import type { Note, GraphNode, GraphEdge } from './types';
import { linkParser } from './linkParser';
import { noteOperations } from './noteOperations';

export const graphUtils = {
  buildGraph(notes: Note[]): { nodes: GraphNode[]; edges: GraphEdge[] } {
    const nodes: GraphNode[] = notes.map(note => ({
      id: note.id,
      title: note.title,
    }));
    
    const edges: GraphEdge[] = [];
    
    notes.forEach(note => {
      const links = linkParser.extractLinks(note.content);
      links.forEach(linkedTitle => {
        const targetNote = noteOperations.getNoteByTitle(linkedTitle);
        if (targetNote) {
          edges.push({
            source: note.id,
            target: targetNote.id,
          });
        }
      });
    });
    
    return { nodes, edges };
  },

  calculateForceLayout(
    nodes: GraphNode[],
    edges: GraphEdge[],
    width: number,
    height: number
  ): GraphNode[] {
    const positioned = nodes.map((node, i) => ({
      ...node,
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
    }));
    
    const iterations = 50;
    const linkStrength = 0.1;
    const repulsion = 100;
    
    for (let iter = 0; iter < iterations; iter++) {
      positioned.forEach(node => {
        node.vx = 0;
        node.vy = 0;
      });
      
      edges.forEach(edge => {
        const source = positioned.find(n => n.id === edge.source);
        const target = positioned.find(n => n.id === edge.target);
        
        if (source && target && source.x !== undefined && source.y !== undefined && 
            target.x !== undefined && target.y !== undefined) {
          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          
          const force = (distance - 100) * linkStrength;
          const fx = (dx / distance) * force;
          const fy = (dy / distance) * force;
          
          source.vx = (source.vx || 0) + fx;
          source.vy = (source.vy || 0) + fy;
          target.vx = (target.vx || 0) - fx;
          target.vy = (target.vy || 0) - fy;
        }
      });
      
      for (let i = 0; i < positioned.length; i++) {
        for (let j = i + 1; j < positioned.length; j++) {
          const a = positioned[i];
          const b = positioned[j];
          
          if (a.x !== undefined && a.y !== undefined && 
              b.x !== undefined && b.y !== undefined) {
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
            
            if (distance < 150) {
              const force = repulsion / (distance * distance);
              const fx = (dx / distance) * force;
              const fy = (dy / distance) * force;
              
              a.vx = (a.vx || 0) - fx;
              a.vy = (a.vy || 0) - fy;
              b.vx = (b.vx || 0) + fx;
              b.vy = (b.vy || 0) + fy;
            }
          }
        }
      }
      
      positioned.forEach(node => {
        if (node.x !== undefined && node.y !== undefined) {
          node.x += (node.vx || 0);
          node.y += (node.vy || 0);
          
          node.x = Math.max(30, Math.min(width - 30, node.x));
          node.y = Math.max(30, Math.min(height - 30, node.y));
        }
      });
    }
    
    return positioned.map(({ vx, vy, ...node }) => node);
  },
};
