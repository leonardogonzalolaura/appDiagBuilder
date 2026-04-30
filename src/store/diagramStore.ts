// src/store/diagramStore.ts
import { create } from "zustand";
import { DiagramStore, NodeData, EdgeData, AnimationType } from "../types";
import { getNodeConfig, nodesConfig, NodeConfig } from "../config/nodesConfig";

// Estado inicial
const initialState = {
  nodes: [] as NodeData[],
  edges: [] as EdgeData[],
  selectedNodeId: null as string | null,
  selectedEdgeId: null as string | null,
  isAnimating: true,
  animationSpeed: 3000,
  theme: 'light' as 'light' | 'dark',
};

// Crear el store con Zustand
export const useDiagramStore = create<DiagramStore>((set, get) => ({
  ...initialState,

  setNodes: (nodes: NodeData[]) => set({ nodes }),
  setEdges: (edges: EdgeData[]) => set({ edges }),

  addNode: (node: NodeData) =>
    set((state) => ({ nodes: [...state.nodes, node] })),

  addEdge: (edge: EdgeData) =>
    set((state) => ({ edges: [...state.edges, edge] })),

  updateNode: (id: string, updates: Partial<NodeData>) =>
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, ...updates } : node,
      ),
    })),

  updateEdge: (id: string, updates: Partial<EdgeData>) =>
    set((state) => ({
      edges: state.edges.map((edge) =>
        edge.id === id ? { ...edge, ...updates } : edge,
      ),
    })),

  deleteNode: (id: string) =>
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
      edges: state.edges.filter(
        (edge) => edge.source !== id && edge.target !== id,
      ),
    })),

  deleteEdge: (id: string) =>
    set((state) => ({
      edges: state.edges.filter((edge) => edge.id !== id),
    })),

  selectNode: (id: string | null) => set({ selectedNodeId: id }),
  selectEdge: (id: string | null) => set({ selectedEdgeId: id }),
  toggleAnimation: () => set((state) => ({ isAnimating: !state.isAnimating })),
  setAnimationSpeed: (speed: number) => set({ animationSpeed: speed }),

  pauseEdgeAnimation: (edgeId: string) =>
    set((state) => ({
      edges: state.edges.map((edge) =>
        edge.id === edgeId ? { ...edge, isPaused: true } : edge,
      ),
    })),

  resumeEdgeAnimation: (edgeId: string) =>
    set((state) => ({
      edges: state.edges.map((edge) =>
        edge.id === edgeId ? { ...edge, isPaused: false } : edge,
      ),
    })),

  getSelectedNode: () => {
    const state = get();
    return state.nodes.find((node) => node.id === state.selectedNodeId);
  },

  getSelectedEdge: () => {
    const state = get();
    return state.edges.find((edge) => edge.id === state.selectedEdgeId);
  },

  getNodeById: (id: string) => {
    const state = get();
    return state.nodes.find((node) => node.id === id);
  },

  getEdgeById: (id: string) => {
    const state = get();
    return state.edges.find((edge) => edge.id === id);
  },

  getConnectedEdges: (nodeId: string) => {
    const state = get();
    return state.edges.filter(
      (edge) => edge.source === nodeId || edge.target === nodeId,
    );
  },

  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));

export const diagramStoreHelpers = {
  createNode: (type: string, position: { x: number; y: number }) => {
    const nodeConfig = getNodeConfig(type);

    if (!nodeConfig) {
      console.error(`No se encontró configuración para el tipo: ${type}`);
      return null;
    }

    let nodeType: string = type;
    switch (nodeConfig.category) {
      case 'aws':
        nodeType = `aws-${type}`;
        break;
      case 'generic':
        nodeType = `generic-${type}`;
        break;
      case 'thirdparty':
        nodeType = `thirdparty-${type}`;
        break;
      case 'organization':
        nodeType = type;
        break;
    }

    const newNode: NodeData = {
      id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      type: nodeType as any,
      label: nodeConfig.label,
      description: nodeConfig.desc,
      position,
      color: nodeConfig.colorHex,
      icon: nodeConfig.iconName,
    };

    if (type === 'group') {
      newNode.width = 300;
      newNode.height = 250;
    }

    useDiagramStore.getState().addNode(newNode);
    return newNode;
  },

  createAWSNode: (type: string, position: { x: number; y: number }) => {
    return diagramStoreHelpers.createNode(type, position);
  },

  createAnimatedEdge: (
    sourceId: string,
    targetId: string,
    sourceHandle?: string | null,
    targetHandle?: string | null,
    animationType: AnimationType = "moving-object",
  ) => {
    const { edges } = useDiagramStore.getState();
    const isDuplicate = edges.some(
      (e) =>
        e.source === sourceId &&
        e.target === targetId &&
        e.sourceHandle === sourceHandle &&
        e.targetHandle === targetHandle
    );

    if (isDuplicate) {
      console.warn("Se ignoró la creación de conexión duplicada entre los mismos puntos.");
      return null;
    }

    const edgeId = `edge-${sourceId}-${targetId}-${Date.now()}`;

    const newEdge: EdgeData = {
      id: edgeId,
      source: sourceId,
      target: targetId,
      sourceHandle: sourceHandle || undefined,
      targetHandle: targetHandle || undefined,
      type: "animated",
      animated: true,
      animationType,
      animationSpeed: 3000,
      isPaused: false,
    };

    useDiagramStore.getState().addEdge(newEdge);
    return newEdge;
  },

  resetDiagram: () => {
    useDiagramStore.setState({
      ...initialState,
      nodes: [],
      edges: [],
      selectedNodeId: null,
      selectedEdgeId: null,
      isAnimating: true,
      animationSpeed: 3000,
    });
  },

  loadExampleDiagram: () => {
    const { nodes, edges } = useDiagramStore.getState();

    if (nodes.length > 0 || edges.length > 0) {
      return;
    }

    const s3Node = diagramStoreHelpers.createNode('s3', { x: 100, y: 200 });
    const lambdaNode = diagramStoreHelpers.createNode('lambda', { x: 400, y: 200 });
    const dynamodbNode = diagramStoreHelpers.createNode('dynamodb', { x: 700, y: 200 });

    if (s3Node && lambdaNode && dynamodbNode) {
      setTimeout(() => {
        diagramStoreHelpers.createAnimatedEdge(
          s3Node.id,
          lambdaNode.id,
          "source-right",
          "target-left",
          "moving-object"
        );

        diagramStoreHelpers.createAnimatedEdge(
          lambdaNode.id,
          dynamodbNode.id,
          "source-right",
          "target-left",
          "pulse"
        );
      }, 10);
    }
  },

  getAvailableNodeTypes: (): NodeConfig[] => {
    return nodesConfig;
  },

  getNodeTypesByCategory: (category: NodeConfig['category']): NodeConfig[] => {
    return nodesConfig.filter(node => node.category === category);
  },
};