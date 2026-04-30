import { useCallback, useReducer, useRef } from "react";
import { DiagramState, NodeData, EdgeData, AnimationType } from "../types";

// Definir las acciones del reducer
type DiagramAction =
  | { type: "SET_NODES"; payload: NodeData[] }
  | { type: "SET_EDGES"; payload: EdgeData[] }
  | { type: "ADD_NODE"; payload: NodeData }
  | { type: "ADD_EDGE"; payload: EdgeData }
  | { type: "UPDATE_NODE"; payload: { id: string; updates: Partial<NodeData> } }
  | { type: "UPDATE_EDGE"; payload: { id: string; updates: Partial<EdgeData> } }
  | { type: "DELETE_NODE"; payload: string }
  | { type: "DELETE_EDGE"; payload: string }
  | { type: "SELECT_NODE"; payload: string | null }
  | { type: "SELECT_EDGE"; payload: string | null }
  | { type: "TOGGLE_ANIMATION" }
  | { type: "SET_ANIMATION_SPEED"; payload: number }
  | { type: "PAUSE_EDGE_ANIMATION"; payload: string }
  | { type: "RESUME_EDGE_ANIMATION"; payload: string };

// Estado inicial
const initialState: DiagramState = {
  nodes: [],
  edges: [],
  selectedNodeId: null,
  selectedEdgeId: null,
  isAnimating: true,
  animationSpeed: 3000,
};

// Reducer principal
function diagramReducer(
  state: DiagramState,
  action: DiagramAction,
): DiagramState {
  switch (action.type) {
    case "SET_NODES":
      return { ...state, nodes: action.payload };

    case "SET_EDGES":
      return { ...state, edges: action.payload };

    case "ADD_NODE":
      return { ...state, nodes: [...state.nodes, action.payload] };

    case "ADD_EDGE":
      return { ...state, edges: [...state.edges, action.payload] };

    case "UPDATE_NODE": {
      const { id, updates } = action.payload;
      return {
        ...state,
        nodes: state.nodes.map((node) =>
          node.id === id ? { ...node, ...updates } : node,
        ),
      };
    }

    case "UPDATE_EDGE": {
      const { id, updates } = action.payload;
      return {
        ...state,
        edges: state.edges.map((edge) =>
          edge.id === id ? { ...edge, ...updates } : edge,
        ),
      };
    }

    case "DELETE_NODE":
      return {
        ...state,
        nodes: state.nodes.filter((node) => node.id !== action.payload),
        edges: state.edges.filter(
          (edge) =>
            edge.source !== action.payload && edge.target !== action.payload,
        ),
      };

    case "DELETE_EDGE":
      return {
        ...state,
        edges: state.edges.filter((edge) => edge.id !== action.payload),
      };

    case "SELECT_NODE":
      return { ...state, selectedNodeId: action.payload };

    case "SELECT_EDGE":
      return { ...state, selectedEdgeId: action.payload };

    case "TOGGLE_ANIMATION":
      return { ...state, isAnimating: !state.isAnimating };

    case "SET_ANIMATION_SPEED":
      return { ...state, animationSpeed: action.payload };

    case "PAUSE_EDGE_ANIMATION": {
      return {
        ...state,
        edges: state.edges.map((edge) =>
          edge.id === action.payload ? { ...edge, isPaused: true } : edge,
        ),
      };
    }

    case "RESUME_EDGE_ANIMATION": {
      return {
        ...state,
        edges: state.edges.map((edge) =>
          edge.id === action.payload ? { ...edge, isPaused: false } : edge,
        ),
      };
    }

    default:
      return state;
  }
}

// Hook principal useDiagram
export function useDiagram() {
  const [state, dispatch] = useReducer(diagramReducer, initialState);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const lastUpdateTimeRef = useRef<number>(0);
  const animationProgressRef = useRef<Record<string, number>>({});

  // Actions
  const setNodes = useCallback((nodes: NodeData[]) => {
    dispatch({ type: "SET_NODES", payload: nodes });
  }, []);

  const setEdges = useCallback((edges: EdgeData[]) => {
    dispatch({ type: "SET_EDGES", payload: edges });
  }, []);

  const addNode = useCallback((node: NodeData) => {
    dispatch({ type: "ADD_NODE", payload: node });
  }, []);

  const addEdge = useCallback((edge: EdgeData) => {
    dispatch({ type: "ADD_EDGE", payload: edge });
  }, []);

  const updateNode = useCallback((id: string, updates: Partial<NodeData>) => {
    dispatch({ type: "UPDATE_NODE", payload: { id, updates } });
  }, []);

  const updateEdge = useCallback((id: string, updates: Partial<EdgeData>) => {
    dispatch({ type: "UPDATE_EDGE", payload: { id, updates } });
  }, []);

  const deleteNode = useCallback((id: string) => {
    dispatch({ type: "DELETE_NODE", payload: id });
  }, []);

  const deleteEdge = useCallback((id: string) => {
    dispatch({ type: "DELETE_EDGE", payload: id });
  }, []);

  const selectNode = useCallback((id: string | null) => {
    dispatch({ type: "SELECT_NODE", payload: id });
  }, []);

  const selectEdge = useCallback((id: string | null) => {
    dispatch({ type: "SELECT_EDGE", payload: id });
  }, []);

  const toggleAnimation = useCallback(() => {
    dispatch({ type: "TOGGLE_ANIMATION" });
  }, []);

  const setAnimationSpeed = useCallback((speed: number) => {
    dispatch({ type: "SET_ANIMATION_SPEED", payload: speed });
  }, []);

  const pauseEdgeAnimation = useCallback((edgeId: string) => {
    dispatch({ type: "PAUSE_EDGE_ANIMATION", payload: edgeId });
  }, []);

  const resumeEdgeAnimation = useCallback((edgeId: string) => {
    dispatch({ type: "RESUME_EDGE_ANIMATION", payload: edgeId });
  }, []);

  // Función para obtener el progreso de animación de una edge
  const getEdgeAnimationProgress = useCallback(
    (edgeId: string): number => {
      if (!state.isAnimating) return 0;

      const edge = state.edges.find((e) => e.id === edgeId);
      if (!edge || edge.isPaused)
        return animationProgressRef.current[edgeId] || 0;

      const now = Date.now();
      const lastUpdate = lastUpdateTimeRef.current || now;
      const deltaTime = now - lastUpdate;

      if (!animationProgressRef.current[edgeId]) {
        animationProgressRef.current[edgeId] = 0;
      }

      // Calcular progreso basado en la velocidad
      const speed = edge.animationSpeed || state.animationSpeed;
      const progressIncrement = deltaTime / speed;

      let newProgress =
        animationProgressRef.current[edgeId] + progressIncrement;
      if (newProgress >= 1) {
        newProgress = 0; // Reiniciar animación
      }

      animationProgressRef.current[edgeId] = newProgress;
      lastUpdateTimeRef.current = now;

      return newProgress;
    },
    [state.isAnimating, state.edges, state.animationSpeed],
  );

  // Iniciar/Detener loop de animación
  const startAnimationLoop = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    const updateProgress = () => {
      // Actualizar progreso para todas las edges
      state.edges.forEach((edge) => {
        if (!edge.isPaused && state.isAnimating) {
          getEdgeAnimationProgress(edge.id);
        }
      });

      animationFrameRef.current = requestAnimationFrame(updateProgress);
    };

    animationFrameRef.current = requestAnimationFrame(updateProgress);
  }, [state.edges, state.isAnimating, getEdgeAnimationProgress]);

  // Limpiar animación al desmontar
  const cleanupAnimation = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  // Helper para crear nodos AWS predefinidos
  const createAWSNode = useCallback(
    (
      type: "s3" | "lambda" | "dynamodb",
      position: { x: number; y: number },
    ) => {
      const nodeId = `${type}-${Date.now()}`;

      const nodeConfigs = {
        s3: {
          label: "Amazon S3",
          description: "Almacenamiento de objetos",
          color: "#569A31",
          icon: "Cloud",
        },
        lambda: {
          label: "AWS Lambda",
          description: "Función serverless",
          color: "#FF9900",
          icon: "Zap",
        },
        dynamodb: {
          label: "Amazon DynamoDB",
          description: "Base de datos NoSQL",
          color: "#4053D6",
          icon: "Database",
        },
      };

      const config = nodeConfigs[type];

      const newNode: NodeData = {
        id: nodeId,
        type: `aws-${type}` as any,
        label: config.label,
        description: config.description,
        position,
        color: config.color,
        icon: config.icon,
      };

      addNode(newNode);
      return newNode;
    },
    [addNode],
  );

  // Helper para crear edges animadas
  const createAnimatedEdge = useCallback(
    (
      sourceId: string,
      targetId: string,
      animationType: AnimationType = "moving-object",
    ) => {
      const edgeId = `edge-${sourceId}-${targetId}-${Date.now()}`;

      const newEdge: EdgeData = {
        id: edgeId,
        source: sourceId,
        target: targetId,
        type: "animated",
        animated: true,
        animationType,
        animationSpeed: 3000,
        isPaused: false,
      };

      addEdge(newEdge);
      return newEdge;
    },
    [addEdge],
  );

  return {
    // State
    ...state,

    // Actions
    setNodes,
    setEdges,
    addNode,
    addEdge,
    updateNode,
    updateEdge,
    deleteNode,
    deleteEdge,
    selectNode,
    selectEdge,
    toggleAnimation,
    setAnimationSpeed,
    pauseEdgeAnimation,
    resumeEdgeAnimation,

    // Helpers
    getEdgeAnimationProgress,
    startAnimationLoop,
    cleanupAnimation,
    createAWSNode,
    createAnimatedEdge,

    // Selectors
    getSelectedNode: () =>
      state.nodes.find((node) => node.id === state.selectedNodeId),
    getSelectedEdge: () =>
      state.edges.find((edge) => edge.id === state.selectedEdgeId),
    getNodeById: (id: string) => state.nodes.find((node) => node.id === id),
    getEdgeById: (id: string) => state.edges.find((edge) => edge.id === id),
    getConnectedEdges: (nodeId: string) =>
      state.edges.filter(
        (edge) => edge.source === nodeId || edge.target === nodeId,
      ),
  };
}
