// src/types/index.ts

export interface NodeData {
  id: string;
  type: string; // Hacerlo string en lugar de un literal específico
  label: string;
  description?: string;
  position: { x: number; y: number };
  parentId?: string;
  color?: string;
  icon?: string;
  width?: number;
  height?: number;
  borderStyle?: 'dashed' | 'dotted' | 'solid';
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  type?: string;
  label?: string;
  animated?: boolean;
  animationType?: 'moving-object' | 'dotted-line' | 'pulse';
  animationSpeed?: number;
  isPaused?: boolean;
  fileType?: 'default' | 'txt' | 'excel' | 'json' | 'parquet';
}

export type AnimationType = 'moving-object' | 'dotted-line' | 'pulse';

export interface DiagramStore {
  nodes: NodeData[];
  edges: EdgeData[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  isAnimating: boolean;
  animationSpeed: number;
  theme: 'light' | 'dark';

  setNodes: (nodes: NodeData[]) => void;
  setEdges: (edges: EdgeData[]) => void;
  addNode: (node: NodeData) => void;
  addEdge: (edge: EdgeData) => void;
  updateNode: (id: string, updates: Partial<NodeData>) => void;
  updateEdge: (id: string, updates: Partial<EdgeData>) => void;
  deleteNode: (id: string) => void;
  deleteEdge: (id: string) => void;
  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;
  toggleAnimation: () => void;
  setAnimationSpeed: (speed: number) => void;
  pauseEdgeAnimation: (edgeId: string) => void;
  resumeEdgeAnimation: (edgeId: string) => void;
  getSelectedNode: () => NodeData | undefined;
  getSelectedEdge: () => EdgeData | undefined;
  getNodeById: (id: string) => NodeData | undefined;
  getEdgeById: (id: string) => EdgeData | undefined;
  getConnectedEdges: (nodeId: string) => EdgeData[];
  toggleTheme: () => void;
}