// Diagram.tsx - Modifica la sección de imports y nodeTypes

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

// Importar componentes divididos
import { DiagramToolbar } from "./DiagramToolbar";
import { NodeEditModal } from "./NodeEditModal";
import { PaneContextMenu } from "./PaneContextMenu";
import { NodeContextMenu } from "./NodeContextMenu";
import { EdgeContextMenu } from "./EdgeContextMenu";
import { EmptyDiagramState } from "./EmptyDiagramState";
import ControlPanel from "../ControlPanel";

// Importar otros componentes y utilities
import CustomNode, { S3Node, LambdaNode, DynamoDBNode, GenericNode } from "../CustomNode";
import GroupNode from "../GroupNode";
import AnimatedEdge from "../AnimatedEdge";
import { useDiagramStore, diagramStoreHelpers } from "../../store/diagramStore";
import { NodeData, EdgeData } from "../../types";
import { nodesConfig } from "../../config/nodesConfig";

// ============================================
// 🎯 CONFIGURACIÓN DINÁMICA DE NODOS
// ============================================

// Componentes especiales (los que tienen su propia implementación)
const specialComponents: Record<string, any> = {
    's3': S3Node,
    'lambda': LambdaNode,
    'dynamodb': DynamoDBNode,
    'custom': GenericNode,
    'group': GroupNode,
};

// Función para obtener el componente de un nodo
const getNodeComponent = (type: string, category: string): any => {
    // Prioridad a componentes especiales
    if (specialComponents[type]) {
        return specialComponents[type];
    }

    // Por defecto, todos usan CustomNode
    return CustomNode;
};

// Generar nodeTypes dinámicamente desde nodesConfig
const generateNodeTypes = (): NodeTypes => {
    const types: NodeTypes = {
        default: CustomNode as any, // Fallback para tipos no encontrados
    };

    nodesConfig.forEach(node => {
        let key: string;

        // Determinar la clave según la categoría
        switch (node.category) {
            case 'aws':
                key = `aws-${node.type}`;
                break;
            case 'generic':
                key = `generic-${node.type}`;
                break;
            case 'thirdparty':
                key = `thirdparty-${node.type}`;
                break;
            case 'organization':
                key = node.type; // 'group', etc.
                break;
            default:
                key = node.type;
        }

        // Asignar el componente correspondiente
        types[key] = getNodeComponent(node.type, node.category) as any;
    });

    // Opcional: Log para debugging
    console.log('📦 NodeTypes generados:', Object.keys(types));

    return types;
};

const nodeTypes = generateNodeTypes();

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

type ContextMenuState = {
    x: number;
    y: number;
    flowX: number;
    flowY: number;
    type: 'pane' | 'node' | 'edge';
    nodeId?: string;
    edgeId?: string;
} | null;

// Componente de error
const ErrorDisplay = ({ error }: { error: string }) => (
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

const Diagram = () => {
    const { fitView, screenToFlowPosition } = useReactFlow();
    const hasLoadedExample = useRef(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [contextMenu, setContextMenu] = useState<ContextMenuState>(null);
    const [editingNode, setEditingNode] = useState<{ id: string; label: string; description: string } | null>(null);

    // Obtener estado del store
    const theme = useDiagramStore((state) => state.theme);
    const toggleTheme = useDiagramStore((state) => state.toggleTheme);
    const nodesData = useDiagramStore((state) => state.nodes);
    const edgesData = useDiagramStore((state) => state.edges);
    const isAnimating = useDiagramStore((state) => state.isAnimating);
    const selectedNodeId = useDiagramStore((state) => state.selectedNodeId);
    const selectedEdgeId = useDiagramStore((state) => state.selectedEdgeId);

    // Acciones del store
    const updateNode = useDiagramStore((state) => state.updateNode);
    const deleteNode = useDiagramStore((state) => state.deleteNode);
    const deleteEdge = useDiagramStore((state) => state.deleteEdge);
    const selectNode = useDiagramStore((state) => state.selectNode);
    const selectEdge = useDiagramStore((state) => state.selectEdge);
    const toggleAnimation = useDiagramStore((state) => state.toggleAnimation);

    const nodes = nodesData.map(convertToReactFlowNode);
    const edges = edgesData.map(convertToReactFlowEdge);
    const bgColor = theme === 'dark' ? '#111827' : '#f8fafc';

    // Efectos
    useEffect(() => {
        try {
            if (!hasLoadedExample.current && nodesData.length === 0) {
                diagramStoreHelpers.loadExampleDiagram();
                hasLoadedExample.current = true;
            }
            setIsLoading(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
            setIsLoading(false);
        }
    }, [nodesData.length]);

    useEffect(() => {
        if (nodes.length > 0) {
            setTimeout(() => fitView({ padding: 0.2, duration: 300 }), 100);
        }
    }, [nodes, fitView]);

    // Handlers principales
    const onPaneContextMenu = useCallback((event: React.MouseEvent) => {
        event.preventDefault();
        const flowPosition = screenToFlowPosition({ x: event.clientX, y: event.clientY });
        setContextMenu({
            x: event.clientX,
            y: event.clientY,
            flowX: flowPosition.x,
            flowY: flowPosition.y,
            type: 'pane'
        });
    }, [screenToFlowPosition]);

    const createAWSNodeAtPosition = useCallback((type: string, pos: { x: number, y: number }) => {
        diagramStoreHelpers.createNode(type as any, pos);
        setContextMenu(null);
    }, []);

    const handleSaveNodeEdit = useCallback((id: string, label: string, description: string) => {
        updateNode(id, { label, description });
    }, [updateNode]);

    const downloadImage = useCallback(async () => {
        const el = document.querySelector(".react-flow") as HTMLElement;
        if (!el) return;

        try {
            const dataUrl = await toPng(el, {
                filter: (node) => !['react-flow__minimap', 'react-flow__controls'].some(c => node.classList?.contains(c)),
                backgroundColor: bgColor
            });

            const link = document.createElement("a");
            link.download = "aws-diagram.png";
            link.href = dataUrl;
            link.click();
        } catch (err) {
            console.error("Error al exportar imagen", err);
            alert("Ocurrió un error al exportar la imagen");
        }
    }, [bgColor]);

    const resetDiagram = useCallback(() => {
        hasLoadedExample.current = false;
        diagramStoreHelpers.resetDiagram();
    }, []);

    if (error) {
        return <ErrorDisplay error={error} />;
    }

    return (
        <div className="w-full h-screen flex flex-col" style={{ backgroundColor: bgColor }}>
            <DiagramToolbar
                isAnimating={isAnimating}
                isLoading={isLoading}
                theme={theme}
                onToggleAnimation={toggleAnimation}
                onToggleTheme={toggleTheme}
                onDownloadImage={downloadImage}
                onResetDiagram={resetDiagram}
                onTogglePanel={() => setIsPanelOpen(!isPanelOpen)}
                isPanelOpen={isPanelOpen}
            />

            <div className="flex-1 flex overflow-hidden relative">
                <div className={`border-r border-gray-200 bg-white/95 backdrop-blur-sm overflow-y-auto shadow-xl z-20 transition-all duration-300 ${isPanelOpen ? 'w-80' : 'w-0'}`}>
                    {isPanelOpen && (
                        <ControlPanel
                            selectedNodeId={selectedNodeId}
                            selectedEdgeId={selectedEdgeId}
                            onCreateAWSNode={(type) => diagramStoreHelpers.createAWSNode(type, { x: 100, y: 100 })}

                        />
                    )}
                </div>

                <div className="flex-1 relative">
                    <NodeEditModal
                        isOpen={!!editingNode}
                        node={editingNode}
                        onSave={handleSaveNodeEdit}
                        onClose={() => setEditingNode(null)}
                    />

                    {contextMenu?.type === 'pane' && (
                        <PaneContextMenu
                            x={contextMenu.x}
                            y={contextMenu.y}
                            flowX={contextMenu.flowX}
                            flowY={contextMenu.flowY}
                            onClose={() => setContextMenu(null)}
                            onCreateNode={createAWSNodeAtPosition}
                        />
                    )}

                    {contextMenu?.type === 'node' && (
                        <NodeContextMenu
                            x={contextMenu.x}
                            y={contextMenu.y}
                            nodeId={contextMenu.nodeId!}
                            nodesData={nodesData}
                            onClose={() => setContextMenu(null)}
                            onEdit={() => {
                                const node = nodesData.find(n => n.id === contextMenu.nodeId);
                                if (node) setEditingNode({ id: node.id, label: node.label, description: node.description || '' });
                                setContextMenu(null);
                            }}
                            onDelete={() => {
                                if (window.confirm('¿Estás seguro de que quieres eliminar este nodo?')) {
                                    deleteNode(contextMenu.nodeId!);
                                    selectNode(null);
                                }
                                setContextMenu(null);
                            }}
                            onDuplicate={() => {
                                const node = nodesData.find(n => n.id === contextMenu.nodeId);
                                if (node) {
                                    const nodeType = node.type?.split('-')[1] || node.type;
                                    diagramStoreHelpers.createAWSNode(nodeType as any, {
                                        x: node.position.x + 50,
                                        y: node.position.y + 50
                                    });
                                }
                                setContextMenu(null);
                            }}
                            onChangeStyle={(updates) => updateNode(contextMenu.nodeId!, updates)}
                        />
                    )}

                    {contextMenu?.type === 'edge' && (
                        <EdgeContextMenu
                            x={contextMenu.x}
                            y={contextMenu.y}
                            edgeId={contextMenu.edgeId!}
                            edgesData={edgesData}
                            onClose={() => setContextMenu(null)}
                            onDelete={() => {
                                if (window.confirm('¿Estás seguro de que quieres eliminar esta conexión?')) {
                                    deleteEdge(contextMenu.edgeId!);
                                    selectEdge(null);
                                }
                                setContextMenu(null);
                            }}
                            onTogglePause={() => {
                                const edge = edgesData.find(e => e.id === contextMenu.edgeId);
                                if (edge?.isPaused) {
                                    useDiagramStore.getState().resumeEdgeAnimation(contextMenu.edgeId!);
                                } else {
                                    useDiagramStore.getState().pauseEdgeAnimation(contextMenu.edgeId!);
                                }
                                setContextMenu(null);
                            }}
                            onChangeFileType={(fileType) => {
                                useDiagramStore.getState().updateEdge(contextMenu.edgeId!, { fileType: fileType as any });
                                setContextMenu(null);
                            }}
                        />
                    )}

                    {nodes.length === 0 && !isLoading ? (
                        <EmptyDiagramState onLoadExample={() => diagramStoreHelpers.loadExampleDiagram()} />
                    ) : (
                        <ReactFlow
                            nodes={nodes}
                            edges={edges}
                            onNodesChange={(changes) => changes.forEach(change => {
                                if (change.type === "position" && change.position) {
                                    updateNode(change.id, { position: change.position });
                                }
                            })}
                            onConnect={(connection) => diagramStoreHelpers.createAnimatedEdge(
                                connection.source,
                                connection.target,
                                connection.sourceHandle || "source-right",
                                connection.targetHandle || "target-left",
                                "moving-object"
                            )}
                            onNodeClick={(_, node) => { selectNode(node.id); setContextMenu(null); }}
                            onEdgeClick={(_, edge) => { selectEdge(edge.id); setContextMenu(null); }}
                            onNodeDragStop={(_, node) => {
                                // Lógica de drag para grupos
                                const storeState = useDiagramStore.getState();
                                const currentNodeData = storeState.nodes.find((n) => n.id === node.id);
                                if (!currentNodeData || currentNodeData.type === 'group') return;

                                let absoluteX = node.position.x;
                                let absoluteY = node.position.y;

                                if (currentNodeData.parentId) {
                                    const parent = storeState.nodes.find(n => n.id === currentNodeData.parentId);
                                    if (parent) {
                                        absoluteX += parent.position.x;
                                        absoluteY += parent.position.y;
                                    }
                                }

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
                            }}
                            onNodeContextMenu={(event, node) => {
                                event.preventDefault();
                                const fp = screenToFlowPosition({ x: event.clientX, y: event.clientY });
                                setContextMenu({ x: event.clientX, y: event.clientY, flowX: fp.x, flowY: fp.y, type: 'node', nodeId: node.id });
                            }}
                            onEdgeContextMenu={(event, edge) => {
                                event.preventDefault();
                                const fp = screenToFlowPosition({ x: event.clientX, y: event.clientY });
                                setContextMenu({ x: event.clientX, y: event.clientY, flowX: fp.x, flowY: fp.y, type: 'edge', edgeId: edge.id });
                            }}
                            onPaneClick={() => { selectNode(null); selectEdge(null); setContextMenu(null); }}
                            onPaneContextMenu={onPaneContextMenu}
                            nodeTypes={nodeTypes}
                            edgeTypes={edgeTypes}
                            connectionMode={ConnectionMode.Loose}
                            fitView
                        >
                            <Background variant={BackgroundVariant.Dots} gap={16} size={2} color={theme === 'dark' ? '#374151' : '#cbd5e1'} />
                            <Controls showZoom showFitView showInteractive position="bottom-right" />
                        </ReactFlow>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Diagram;