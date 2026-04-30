import { useCallback, useEffect, useRef, useState } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  NodeTypes,
  EdgeTypes,
  ConnectionMode,
  useReactFlow,
  BackgroundVariant,
  Node,
  Edge,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { toPng } from "html-to-image";
import { Plus, X, Edit2, Trash2, Copy, Play, Pause, Sun, Moon, FileText, FileSpreadsheet, FileJson, Database, ChevronRight, Server, Database as DatabaseIcon, Cloud, Box, Zap, HardDrive, Globe, Mail, Users, FolderTree, Building, Snowflake, Workflow } from "lucide-react";

import CustomNode, {
  S3Node,
  LambdaNode,
  DynamoDBNode,
  GenericNode,
} from "./CustomNode";
import GroupNode from "./GroupNode";
import AnimatedEdge from "./AnimatedEdge";
import { useDiagramStore, diagramStoreHelpers } from "../store/diagramStore";
import ControlPanel from "./ControlPanel";
import { NodeData, EdgeData } from "../types";

// Definir tipos de nodos
const nodeTypes: NodeTypes = {
  "aws-s3": S3Node as any,
  "aws-lambda": LambdaNode as any,
  "aws-dynamodb": DynamoDBNode as any,
  "aws-ec2": CustomNode as any,
  "aws-rds": CustomNode as any,
  "aws-apigateway": CustomNode as any,
  "aws-sqs": CustomNode as any,
  "generic-server": CustomNode as any,
  "generic-client": CustomNode as any,
  custom: GenericNode as any,
  group: GroupNode as any,
  "third-party": CustomNode as any,
  default: CustomNode as any,
};

// Definir tipos de edges
const edgeTypes: EdgeTypes = {
  animated: AnimatedEdge as any,
  default: AnimatedEdge as any,
};

// Función para convertir NodeData a formato React Flow Node
const convertToReactFlowNode = (nodeData: NodeData): Node => {
  const node: Node = {
    id: nodeData.id,
    type: nodeData.type || "default",
    position: nodeData.position,
    data: {
      label: nodeData.label,
      description: nodeData.description,
      color: nodeData.color,
      icon: nodeData.icon,
      type: nodeData.type,
    },
  };

  if (nodeData.parentId) {
    node.parentId = nodeData.parentId;
    node.extent = 'parent';
  }

  if (nodeData.width || nodeData.height) {
    node.style = { width: nodeData.width, height: nodeData.height };
  }

  return node;
};

// Función para convertir EdgeData a formato React Flow Edge
const convertToReactFlowEdge = (edgeData: EdgeData): Edge => {
  const edge: Edge = {
    id: edgeData.id,
    source: edgeData.source,
    target: edgeData.target,
    ...(edgeData.sourceHandle !== undefined ? { sourceHandle: edgeData.sourceHandle } : {}),
    ...(edgeData.targetHandle !== undefined ? { targetHandle: edgeData.targetHandle } : {}),
    type: edgeData.type || "default",
    data: {
      label: edgeData.label,
      animationType: edgeData.animationType,
      animationSpeed: edgeData.animationSpeed,
      isPaused: edgeData.isPaused,
    },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 20,
      height: 20,
      color: "#3b82f6",
    },
  };

  edge.animated = false;

  return edge;
};

// Tipos para los menús contextuales
type ContextMenuState = {
  x: number;
  y: number;
  flowX: number;
  flowY: number;
  type: 'pane' | 'node' | 'edge';
  nodeId?: string;
  edgeId?: string;
} | null;

// Componente principal del Diagrama
const Diagram = () => {
  const { fitView, screenToFlowPosition, getIntersectingNodes } = useReactFlow();
  const hasLoadedExample = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const [editingNode, setEditingNode] = useState<{ id: string; label: string; description: string } | null>(null);

  // UI States
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const theme = useDiagramStore((state) => state.theme);
  const toggleTheme = useDiagramStore((state) => state.toggleTheme);
  const bgColor = theme === 'dark' ? '#111827' : '#f8fafc';
  const gridColor = theme === 'dark' ? '#374151' : '#cbd5e1';
  const [contextMenu, setContextMenu] = useState<ContextMenuState>(null);

  // Obtener estado del store
  const nodesData = useDiagramStore((state) => state.nodes);
  const edgesData = useDiagramStore((state) => state.edges);
  const isAnimating = useDiagramStore((state) => state.isAnimating);
  const selectedNodeId = useDiagramStore((state) => state.selectedNodeId);
  const selectedEdgeId = useDiagramStore((state) => state.selectedEdgeId);

  // Obtener acciones del store
  const updateNode = useDiagramStore((state) => state.updateNode);
  const deleteNode = useDiagramStore((state) => state.deleteNode);
  const deleteEdge = useDiagramStore((state) => state.deleteEdge);
  const selectNode = useDiagramStore((state) => state.selectNode);
  const selectEdge = useDiagramStore((state) => state.selectEdge);
  const toggleAnimation = useDiagramStore((state) => state.toggleAnimation);

  // Convertir datos a formato React Flow
  const nodes = nodesData.map(convertToReactFlowNode);
  const edges = edgesData.map(convertToReactFlowEdge);

  // Cargar ejemplo solo una vez al montar
  useEffect(() => {
    try {
      if (!hasLoadedExample.current && nodesData.length === 0) {
        console.log("Cargando ejemplo de diagrama...");
        diagramStoreHelpers.loadExampleDiagram();
        hasLoadedExample.current = true;
        console.log("Ejemplo cargado:", {
          nodes: nodesData.length,
          edges: edgesData.length,
        });
      }
      setIsLoading(false);
    } catch (err) {
      setError(
        `Error al cargar ejemplo: ${err instanceof Error ? err.message : String(err)}`,
      );
      setIsLoading(false);
    }
  }, [nodesData.length, edgesData.length]);

  // Ajustar vista cuando cambian los nodos
  useEffect(() => {
    if (nodes.length > 0) {
      setTimeout(() => {
        try {
          fitView({ padding: 0.2, duration: 300 });
        } catch (err) {
          console.warn("Error ajustando vista:", err);
        }
      }, 100);
    }
  }, [nodes, fitView]);

  // Cerrar menú contextual al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(event.target as Node)) {
        setContextMenu(null);
        setEditingNode(null);
      }
    };

    if (contextMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [contextMenu]);

  // Manejadores de eventos
  const onNodesChange = useCallback(
    (changes: any[]) => {
      changes.forEach((change) => {
        if (change.type === "position" && change.position) {
          updateNode(change.id, { position: change.position });
        }
      });
    },
    [updateNode],
  );

  const onEdgesChange = useCallback(() => {
    // Manejar cambios en edges si es necesario
  }, []);

  const onConnect = useCallback((connection: any) => {
    const { source, target, sourceHandle, targetHandle } = connection;

    let finalSourceHandle = sourceHandle;
    let finalTargetHandle = targetHandle;

    if (!finalSourceHandle) {
      finalSourceHandle = "source-right";
    }

    if (!finalTargetHandle) {
      finalTargetHandle = "target-left";
    }

    diagramStoreHelpers.createAnimatedEdge(
      source,
      target,
      finalSourceHandle,
      finalTargetHandle,
      "moving-object"
    );
  }, []);

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: any) => {
      selectNode(node.id);
      setContextMenu(null);
    },
    [selectNode],
  );

  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const storeState = useDiagramStore.getState();
      const currentNodeData = storeState.nodes.find((n) => n.id === node.id);

      if (!currentNodeData || currentNodeData.type === 'group') return;

      // Calcular posición absoluta real del nodo
      let absoluteX = node.position.x;
      let absoluteY = node.position.y;

      if (currentNodeData.parentId) {
        const parent = storeState.nodes.find(n => n.id === currentNodeData.parentId);
        if (parent) {
          absoluteX += parent.position.x;
          absoluteY += parent.position.y;
        }
      }

      // Encontrar intersecciones usando la posición absoluta
      const groups = storeState.nodes.filter(n => n.type === 'group' && n.id !== node.id);
      let targetGroup = null;

      for (const group of groups) {
        const gX = group.position.x;
        const gY = group.position.y;
        const gW = group.width || 300;
        const gH = group.height || 250;

        const nodeCenterX = absoluteX + 30;
        const nodeCenterY = absoluteY + 30;

        if (nodeCenterX >= gX && nodeCenterX <= gX + gW &&
          nodeCenterY >= gY && nodeCenterY <= gY + gH) {
          targetGroup = group;
          break;
        }
      }

      const newParentId = targetGroup ? targetGroup.id : undefined;

      if (currentNodeData.parentId !== newParentId) {
        let newRelativeX = absoluteX;
        let newRelativeY = absoluteY;

        if (targetGroup) {
          newRelativeX = absoluteX - targetGroup.position.x;
          newRelativeY = absoluteY - targetGroup.position.y;
        }

        storeState.updateNode(node.id, {
          parentId: newParentId,
          position: { x: newRelativeX, y: newRelativeY }
        });
      }
    },
    []
  );

  const onEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: any) => {
      selectEdge(edge.id);
      setContextMenu(null);
    },
    [selectEdge],
  );

  const onNodeContextMenu = useCallback((event: React.MouseEvent, node: any) => {
    event.preventDefault();
    event.stopPropagation();

    const flowPosition = screenToFlowPosition({ x: event.clientX, y: event.clientY });

    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      flowX: flowPosition.x,
      flowY: flowPosition.y,
      type: 'node',
      nodeId: node.id
    });
  }, [screenToFlowPosition]);

  const onEdgeContextMenu = useCallback((event: React.MouseEvent, edge: any) => {
    event.preventDefault();
    event.stopPropagation();

    const flowPosition = screenToFlowPosition({ x: event.clientX, y: event.clientY });

    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      flowX: flowPosition.x,
      flowY: flowPosition.y,
      type: 'edge',
      edgeId: edge.id
    });
  }, [screenToFlowPosition]);

  const onPaneClick = useCallback(() => {
    selectNode(null);
    selectEdge(null);
    setContextMenu(null);
    setEditingNode(null);
  }, [selectNode, selectEdge]);

  const onPaneContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    const flowPosition = screenToFlowPosition({ x: event.clientX, y: event.clientY });

    const menuWidth = 360;
    const menuHeight = 520;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let x = event.clientX;
    let y = event.clientY;

    if (x + menuWidth > viewportWidth) {
      x = viewportWidth - menuWidth - 10;
    }

    if (y + menuHeight > viewportHeight) {
      y = viewportHeight - menuHeight - 10;
    }

    setContextMenu({
      x: x,
      y: y,
      flowX: flowPosition.x,
      flowY: flowPosition.y,
      type: 'pane'
    });
  }, [screenToFlowPosition]);

  // Acciones para nodos
  const handleEditNode = () => {
    if (contextMenu?.nodeId) {
      const node = nodesData.find(n => n.id === contextMenu.nodeId);
      if (node) {
        setEditingNode({
          id: node.id,
          label: node.label,
          description: node.description || ''
        });
        setContextMenu(null);
      }
    }
  };

  const handleDeleteNode = () => {
    if (contextMenu?.nodeId) {
      if (window.confirm('¿Estás seguro de que quieres eliminar este nodo?')) {
        deleteNode(contextMenu.nodeId);
        selectNode(null);
      }
      setContextMenu(null);
    }
  };

  const handleDuplicateNode = () => {
    if (contextMenu?.nodeId) {
      const node = nodesData.find(n => n.id === contextMenu.nodeId);
      if (node) {
        const newPosition = {
          x: node.position.x + 50,
          y: node.position.y + 50
        };

        diagramStoreHelpers.createAWSNode(node.type.split('-')[1] as any, newPosition);
      }
      setContextMenu(null);
    }
  };

  // Acciones para edges
  const handleDeleteEdge = () => {
    if (contextMenu?.edgeId) {
      if (window.confirm('¿Estás seguro de que quieres eliminar esta conexión?')) {
        deleteEdge(contextMenu.edgeId);
        selectEdge(null);
      }
      setContextMenu(null);
    }
  };

  const handleEditEdge = () => {
    if (contextMenu?.edgeId) {
      alert('Funcionalidad de edición de conexiones próximamente');
      setContextMenu(null);
    }
  };

  const handleToggleEdgePause = () => {
    if (contextMenu?.edgeId) {
      const edge = edgesData.find((e) => e.id === contextMenu.edgeId);
      if (edge?.isPaused) {
        useDiagramStore.getState().resumeEdgeAnimation(contextMenu.edgeId);
      } else {
        useDiagramStore.getState().pauseEdgeAnimation(contextMenu.edgeId);
      }
      setContextMenu(null);
    }
  };

  const handleChangeEdgeFileType = (fileType: string) => {
    if (contextMenu?.edgeId) {
      useDiagramStore.getState().updateEdge(contextMenu.edgeId, { fileType: fileType as any });
      setContextMenu(null);
    }
  };

  const handleChangeNodeStyle = (updates: Partial<NodeData>) => {
    if (contextMenu?.nodeId) {
      useDiagramStore.getState().updateNode(contextMenu.nodeId, updates);
    }
  };

  // Crear nodo AWS en una posición específica 
  const createAWSNodeAtPosition = useCallback((
    type: "s3" | "lambda" | "dynamodb" | "ec2" | "rds" | "apigateway" | "sqs" | "server" | "client" | "document" | "genericdb" | "group" | "sap" | "snowflake" | "workato",
    pos: { x: number, y: number }
  ) => {
    diagramStoreHelpers.createAWSNode(type as any, pos);
    setContextMenu(null);
  }, []);

  // Crear nodo AWS con posiciones en cuadrícula
  const createAWSNode = useCallback((type: "s3" | "lambda" | "dynamodb" | "ec2" | "rds" | "apigateway" | "sqs" | "server" | "client" | "document" | "genericdb") => {
    const existingNodes = nodesData;
    const columns = 3;
    const spacingX = 320;
    const spacingY = 280;
    const startX = 100;
    const startY = 100;

    const column = existingNodes.length % columns;
    const row = Math.floor(existingNodes.length / columns);

    const position = {
      x: startX + (column * spacingX),
      y: startY + (row * spacingY),
    };

    diagramStoreHelpers.createAWSNode(type, position);
  }, [nodesData]);

  const createRandomEdge = useCallback(() => {
    if (nodesData.length < 2) return;

    const randomIndex = Math.floor(Math.random() * nodesData.length);
    const randomSource = nodesData[randomIndex];

    if (!randomSource) return;

    const otherNodes = nodesData.filter(node => node.id !== randomSource.id);

    if (otherNodes.length === 0) return;

    const randomTarget = otherNodes[Math.floor(Math.random() * otherNodes.length)];

    if (!randomTarget) return;

    const animationTypes = ["moving-object", "dotted-line", "pulse"] as const;
    const randomType = animationTypes[
      Math.floor(Math.random() * animationTypes.length)
    ];

    diagramStoreHelpers.createAnimatedEdge(
      randomSource.id,
      randomTarget.id,
      "source-right",
      "target-left",
      randomType
    );
  }, [nodesData]);

  // Resetear diagrama
  const resetDiagram = useCallback(() => {
    hasLoadedExample.current = false;
    diagramStoreHelpers.resetDiagram();
  }, []);

  // Exportar a PNG
  const downloadImage = useCallback(() => {
    const el = document.querySelector(".react-flow") as HTMLElement;
    if (!el) return;

    const filter = (node: HTMLElement) => {
      const exclusionClasses = ['react-flow__minimap', 'react-flow__controls'];
      return !exclusionClasses.some((classname) => node.classList?.contains(classname));
    };

    toPng(el, { filter, backgroundColor: bgColor })
      .then((dataUrl) => {
        const a = document.createElement("a");
        a.setAttribute("download", "aws-diagram.png");
        a.setAttribute("href", dataUrl);
        a.click();
      })
      .catch((err) => {
        console.error("Error al exportar imagen", err);
        alert("Ocurrió un error al exportar la imagen");
      });
  }, [bgColor]);

  // Guardar edición del nodo
  const saveNodeEdit = () => {
    if (editingNode) {
      updateNode(editingNode.id, {
        label: editingNode.label,
        description: editingNode.description
      });
      setEditingNode(null);
    }
  };

  if (error) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-gray-50 p-8">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md">
          <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Recargar página
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col" style={{ backgroundColor: bgColor }}>
      {/* Barra de herramientas superior */}
      <div className="bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm relative z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className="p-2 mr-2 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition"
            title={isPanelOpen ? "Ocultar panel" : "Mostrar panel"}
          >
            {/* {isPanelOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />} */}
          </button>
          <h1 className="text-xl font-bold text-gray-800">
            Architecture Diagram
          </h1>
          <div className="flex items-center gap-2">
            <div
              className={`px-3 py-1 rounded-full text-sm font-medium ${isAnimating
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
                }`}
            >
              {isAnimating ? "▶ Animación: ACTIVADA" : "⏸ Animación: PAUSADA"}
            </div>
            {isLoading && (
              <div className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                Cargando...
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleAnimation}
            className={`px-4 py-2 rounded-lg font-medium transition-colors shadow-sm ${isAnimating
              ? "bg-red-500 hover:bg-red-600 text-white"
              : "bg-green-500 hover:bg-green-600 text-white"
              }`}
          >
            {isAnimating ? "⏸ Pausar Animaciones" : "▶ Reanudar Animaciones"}
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg font-medium bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors shadow-sm flex items-center justify-center"
            title="Cambiar Modo Oscuro/Claro"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button
            onClick={downloadImage}
            className="px-4 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors shadow-sm"
          >
            📸 Exportar PNG
          </button>

          <button
            onClick={resetDiagram}
            className="px-4 py-2 rounded-lg font-medium bg-gray-500 hover:bg-gray-600 text-white transition-colors shadow-sm"
          >
            🔄 Resetear Diagrama
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Panel de control lateral */}
        <div
          className="border-r border-gray-200 bg-white/95 backdrop-blur-sm overflow-y-auto shadow-xl z-20 transition-all duration-300 ease-in-out"
          style={{ width: isPanelOpen ? '320px' : '0px', flexShrink: 0, overflow: isPanelOpen ? "auto" : "hidden" }}
        >
          <div style={{ width: '320px' }}>
            <ControlPanel
              selectedNodeId={selectedNodeId}
              selectedEdgeId={selectedEdgeId}
              onCreateAWSNode={createAWSNode}
              onCreateRandomEdge={createRandomEdge}
            />
          </div>
        </div>

        {/* Área del diagrama */}
        <div className="flex-1 relative" style={{ backgroundColor: bgColor }}>

          {/* Modal de edición de nodo */}
          {editingNode && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl shadow-2xl p-6 w-96">
                <h3 className="text-lg font-semibold mb-4">Editar Nodo</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Etiqueta</label>
                    <input
                      type="text"
                      value={editingNode.label}
                      onChange={(e) => setEditingNode({ ...editingNode, label: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                    <textarea
                      value={editingNode.description}
                      onChange={(e) => setEditingNode({ ...editingNode, description: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-6">
                  <button
                    onClick={saveNodeEdit}
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Guardar
                  </button>
                  <button
                    onClick={() => setEditingNode(null)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Menú Contextual para Nodos y Edges - Mejorado */}
          {contextMenu && (
            <div
              ref={contextMenuRef}
              className="absolute z-50 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in duration-200"
              style={{ top: contextMenu.y, left: contextMenu.x, minWidth: '360px', maxWidth: '380px' }}
              onClick={(e) => e.stopPropagation()}
              onContextMenu={(e) => e.preventDefault()}
            >
              {contextMenu.type === 'node' && (
                <>
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">Opciones del Nodo</span>
                      </div>
                      <button
                        onClick={() => setContextMenu(null)}
                        className="text-white/80 hover:text-white transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="py-2">
                    <button
                      onClick={handleEditNode}
                      className="w-full px-5 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                        <Edit2 size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">Editar Nodo</p>
                        <p className="text-xs text-gray-500">Cambiar nombre y descripción</p>
                      </div>
                    </button>

                    <button
                      onClick={handleDuplicateNode}
                      className="w-full px-5 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center group-hover:bg-green-100 transition-colors">
                        <Copy size={16} className="text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">Duplicar Nodo</p>
                        <p className="text-xs text-gray-500">Crear una copia exacta</p>
                      </div>
                    </button>

                    <div className="border-t border-gray-100 my-2"></div>

                    <button
                      onClick={handleDeleteNode}
                      className="w-full px-5 py-3 text-left hover:bg-red-50 flex items-center gap-3 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                        <Trash2 size={16} className="text-red-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-red-600">Eliminar Nodo</p>
                        <p className="text-xs text-red-400">Eliminar permanentemente</p>
                      </div>
                    </button>
                  </div>
                </>
              )}

              {contextMenu.type === 'edge' && (
                <>
                  <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">Opciones de Conexión</span>
                      </div>
                      <button
                        onClick={() => setContextMenu(null)}
                        className="text-white/80 hover:text-white transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="py-2">
                    <button
                      onClick={handleToggleEdgePause}
                      className="w-full px-5 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors group"
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${edgesData.find(e => e.id === contextMenu.edgeId)?.isPaused ? 'bg-green-50 group-hover:bg-green-100' : 'bg-yellow-50 group-hover:bg-yellow-100'}`}>
                        {edgesData.find(e => e.id === contextMenu.edgeId)?.isPaused ? (
                          <Play size={16} className="text-green-600" />
                        ) : (
                          <Pause size={16} className="text-yellow-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {edgesData.find(e => e.id === contextMenu.edgeId)?.isPaused ? "Reanudar Animación" : "Pausar Animación"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {edgesData.find(e => e.id === contextMenu.edgeId)?.isPaused ? "Activar flujo de datos" : "Detener temporalmente"}
                        </p>
                      </div>
                    </button>

                    <div className="border-t border-gray-100 my-2"></div>

                    <div className="px-5 py-2">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Tipo de Ícono</p>
                      <div className="grid grid-cols-5 gap-2">
                        <button onClick={() => handleChangeEdgeFileType("default")} className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all hover:scale-105" title="Estándar">
                          <div className="w-4 h-4 rounded-full bg-green-500 mx-auto" />
                        </button>
                        <button onClick={() => handleChangeEdgeFileType("txt")} className="p-2 bg-blue-50 rounded-lg hover:bg-blue-100 transition-all hover:scale-105" title="Texto">
                          <FileText size={16} className="text-blue-600 mx-auto" />
                        </button>
                        <button onClick={() => handleChangeEdgeFileType("excel")} className="p-2 bg-green-50 rounded-lg hover:bg-green-100 transition-all hover:scale-105" title="Excel">
                          <FileSpreadsheet size={16} className="text-green-600 mx-auto" />
                        </button>
                        <button onClick={() => handleChangeEdgeFileType("json")} className="p-2 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-all hover:scale-105" title="JSON">
                          <FileJson size={16} className="text-yellow-600 mx-auto" />
                        </button>
                        <button onClick={() => handleChangeEdgeFileType("parquet")} className="p-2 bg-purple-50 rounded-lg hover:bg-purple-100 transition-all hover:scale-105" title="Parquet">
                          <Database size={16} className="text-purple-600 mx-auto" />
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 my-2"></div>

                    <button
                      onClick={handleDeleteEdge}
                      className="w-full px-5 py-3 text-left hover:bg-red-50 flex items-center gap-3 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                        <Trash2 size={16} className="text-red-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-red-600">Eliminar Conexión</p>
                        <p className="text-xs text-red-400">Desconectar nodos</p>
                      </div>
                    </button>
                  </div>
                </>
              )}

              {contextMenu.type === 'pane' && (
                <>
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                          <Plus size={14} className="text-white" />
                        </div>
                        <span className="text-white font-semibold text-sm">Agregar Nodo</span>
                      </div>
                      <button
                        onClick={() => setContextMenu(null)}
                        className="text-white/80 hover:text-white transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <p className="text-white/70 text-xs mt-2">Selecciona el tipo de nodo a crear</p>
                  </div>

                  <div className="py-3 max-h-[460px] overflow-y-auto">
                    {/* Servicios AWS */}
                    <div className="px-4 mb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center">
                          <Cloud size={12} className="text-orange-600" />
                        </div>
                        <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">Servicios AWS</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { type: "s3", label: "S3 Storage", emoji: "📦", color: "from-orange-50 to-orange-100", borderColor: "border-orange-200", iconColor: "text-orange-600", desc: "Object Storage" },
                          { type: "lambda", label: "Lambda", emoji: "⚡", color: "from-purple-50 to-purple-100", borderColor: "border-purple-200", iconColor: "text-purple-600", desc: "Serverless Compute" },
                          { type: "dynamodb", label: "DynamoDB", emoji: "🗄️", color: "from-blue-50 to-blue-100", borderColor: "border-blue-200", iconColor: "text-blue-600", desc: "NoSQL Database" },
                          { type: "ec2", label: "EC2", emoji: "🖥️", color: "from-green-50 to-green-100", borderColor: "border-green-200", iconColor: "text-green-600", desc: "Virtual Server" },
                          { type: "apigateway", label: "API Gateway", emoji: "🌐", color: "from-yellow-50 to-yellow-100", borderColor: "border-yellow-200", iconColor: "text-yellow-600", desc: "REST/WebSocket API" },
                          { type: "rds", label: "RDS", emoji: "💾", color: "from-red-50 to-red-100", borderColor: "border-red-200", iconColor: "text-red-600", desc: "Managed Database" },
                          { type: "sqs", label: "SQS", emoji: "📨", color: "from-indigo-50 to-indigo-100", borderColor: "border-indigo-200", iconColor: "text-indigo-600", desc: "Message Queue" },
                        ].map((t) => (
                          <button
                            key={t.type}
                            className={`bg-gradient-to-br ${t.color} border ${t.borderColor} rounded-xl p-3 text-left transition-all hover:scale-105 hover:shadow-md group`}
                            onClick={() => createAWSNodeAtPosition(t.type as any, { x: contextMenu.flowX, y: contextMenu.flowY })}
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-2xl">{t.emoji}</span>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-gray-800">{t.label}</p>
                                <p className="text-xs text-gray-500">{t.desc}</p>
                              </div>
                              <ChevronRight size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Nodos Genéricos */}
                    <div className="px-4 mb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center">
                          <Server size={12} className="text-gray-600" />
                        </div>
                        <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">Nodos Genéricos</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { type: "server", label: "Servidor", emoji: "🖥️", color: "from-gray-50 to-gray-100", borderColor: "border-gray-200", desc: "Servidor Genérico" },
                          { type: "client", label: "Cliente", emoji: "💻", color: "from-teal-50 to-teal-100", borderColor: "border-teal-200", desc: "Usuario/Cliente" },
                          { type: "document", label: "Documento", emoji: "📄", color: "from-sky-50 to-sky-100", borderColor: "border-sky-200", desc: "Archivo/Documento" },
                          { type: "genericdb", label: "Database", emoji: "🗄️", color: "from-indigo-50 to-indigo-100", borderColor: "border-indigo-200", desc: "Base de Datos" },
                        ].map((t) => (
                          <button
                            key={t.type}
                            className={`bg-gradient-to-br ${t.color} border ${t.borderColor} rounded-xl p-3 text-left transition-all hover:scale-105 hover:shadow-md group`}
                            onClick={() => createAWSNodeAtPosition(t.type as any, { x: contextMenu.flowX, y: contextMenu.flowY })}
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-2xl">{t.emoji}</span>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-gray-800">{t.label}</p>
                                <p className="text-xs text-gray-500">{t.desc}</p>
                              </div>
                              <ChevronRight size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Terceros */}
                    <div className="px-4 mb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-cyan-100 flex items-center justify-center">
                          <Building size={12} className="text-cyan-600" />
                        </div>
                        <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">Integraciones Terceros</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { type: "sap", label: "SAP", emoji: "🏢", color: "from-cyan-50 to-cyan-100", borderColor: "border-cyan-200", desc: "ERP System" },
                          { type: "snowflake", label: "Snowflake", emoji: "❄️", color: "from-sky-50 to-sky-100", borderColor: "border-sky-200", desc: "Data Warehouse" },
                          { type: "workato", label: "Workato", emoji: "🕸️", color: "from-teal-50 to-teal-100", borderColor: "border-teal-200", desc: "Integration Platform" },
                        ].map((t) => (
                          <button
                            key={t.type}
                            className={`bg-gradient-to-br ${t.color} border ${t.borderColor} rounded-xl p-3 text-left transition-all hover:scale-105 hover:shadow-md group`}
                            onClick={() => createAWSNodeAtPosition(t.type as any, { x: contextMenu.flowX, y: contextMenu.flowY })}
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-2xl">{t.emoji}</span>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-gray-800">{t.label}</p>
                                <p className="text-xs text-gray-500">{t.desc}</p>
                              </div>
                              <ChevronRight size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Organización */}
                    <div className="px-4">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-purple-100 flex items-center justify-center">
                          <FolderTree size={12} className="text-purple-600" />
                        </div>
                        <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">Organización</p>
                      </div>
                      <button
                        className="w-full bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-dashed border-blue-300 rounded-xl p-3 text-left transition-all hover:scale-[1.02] hover:shadow-md group"
                        onClick={() => createAWSNodeAtPosition("group" as any, { x: contextMenu.flowX, y: contextMenu.flowY })}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <FolderTree size={20} className="text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-gray-800">Contenedor</p>
                            <p className="text-xs text-gray-500">Agrupa múltiples nodos</p>
                          </div>
                          <ChevronRight size={16} className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {nodes.length === 0 && !isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-center p-8 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg max-w-md">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  🎨 No hay nodos en el diagrama
                </h3>
                <p className="text-gray-500 mb-4">
                  Usa los botones del panel lateral o haz click derecho para crear nodos AWS
                </p>
                <button
                  onClick={() => diagramStoreHelpers.loadExampleDiagram()}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  📋 Cargar Ejemplo AWS
                </button>
              </div>
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              onEdgeClick={onEdgeClick}
              onNodeDragStop={onNodeDragStop}
              onNodeContextMenu={onNodeContextMenu}
              onEdgeContextMenu={onEdgeContextMenu}
              onPaneClick={onPaneClick}
              onPaneContextMenu={onPaneContextMenu}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              connectionMode={ConnectionMode.Loose}
              fitView
              attributionPosition="bottom-right"
              defaultViewport={{ x: 0, y: 0, zoom: 1 }}
              minZoom={0.5}
              maxZoom={2}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={16}
                size={2}
                color={theme === 'dark' ? '#374151' : '#cbd5e1'}
              />
              <Controls
                showZoom={true}
                showFitView={true}
                showInteractive={true}
                position="bottom-right"
              />
            </ReactFlow>
          )}
        </div>
      </div>
    </div>
  );
};

export default Diagram;