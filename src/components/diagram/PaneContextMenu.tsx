// src/components/diagram/PaneContextMenu.tsx
import { Plus, X, ChevronRight, Cloud, Server, Building, FolderTree } from "lucide-react";
import { getNodesByCategory, NodeConfig } from "../../config/nodesConfig";

interface PaneContextMenuProps {
    x: number;
    y: number;
    flowX: number;
    flowY: number;
    onClose: () => void;
    onCreateNode: (type: string, position: { x: number; y: number }) => void;
}

// Mapa de colores
const colorMap: Record<string, { bg: string; border: string; text: string; gradient: string }> = {
    orange: { bg: "from-orange-50 to-orange-100", border: "border-orange-200", text: "text-orange-600", gradient: "from-orange-500 to-orange-600" },
    purple: { bg: "from-purple-50 to-purple-100", border: "border-purple-200", text: "text-purple-600", gradient: "from-purple-500 to-purple-600" },
    blue: { bg: "from-blue-50 to-blue-100", border: "border-blue-200", text: "text-blue-600", gradient: "from-blue-500 to-blue-600" },
    green: { bg: "from-green-50 to-green-100", border: "border-green-200", text: "text-green-600", gradient: "from-green-500 to-green-600" },
    yellow: { bg: "from-yellow-50 to-yellow-100", border: "border-yellow-200", text: "text-yellow-600", gradient: "from-yellow-500 to-yellow-600" },
    red: { bg: "from-red-50 to-red-100", border: "border-red-200", text: "text-red-600", gradient: "from-red-500 to-red-600" },
    indigo: { bg: "from-indigo-50 to-indigo-100", border: "border-indigo-200", text: "text-indigo-600", gradient: "from-indigo-500 to-indigo-600" },
    gray: { bg: "from-gray-50 to-gray-100", border: "border-gray-200", text: "text-gray-600", gradient: "from-gray-500 to-gray-600" },
    teal: { bg: "from-teal-50 to-teal-100", border: "border-teal-200", text: "text-teal-600", gradient: "from-teal-500 to-teal-600" },
    sky: { bg: "from-sky-50 to-sky-100", border: "border-sky-200", text: "text-sky-600", gradient: "from-sky-500 to-sky-600" },
    cyan: { bg: "from-cyan-50 to-cyan-100", border: "border-cyan-200", text: "text-cyan-600", gradient: "from-cyan-500 to-cyan-600" },
};

const NodeButton = ({ node, onClick }: { node: NodeConfig; onClick: () => void }) => {
    const colors = colorMap[node.color];

    return (
        <button
            className={`bg-gradient-to-br ${colors.bg} border ${colors.border} rounded-xl p-3 text-left transition-all hover:scale-105 hover:shadow-md group w-full`}
            onClick={onClick}
        >
            <div className="flex items-start gap-3">
                {/* Usar EMOJI del nodesConfig, no el icono de Lucide */}
                <div className="flex-shrink-0 text-3xl">
                    {node.emoji}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{node.label}</p>
                    <p className="text-xs text-gray-500 truncate">{node.desc}</p>
                </div>
                <ChevronRight size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
            </div>
        </button>
    );
};

const CategorySection = ({
    title,
    icon: Icon,
    iconBgColor,
    nodes,
    onNodeClick
}: {
    title: string;
    icon: any;
    iconBgColor: string;
    nodes: NodeConfig[];
    onNodeClick: (type: string) => void;
}) => (
    <div className="px-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
            <div className={`w-6 h-6 rounded-lg ${iconBgColor} flex items-center justify-center`}>
                <Icon size={12} className="text-white" />
            </div>
            <p className="text-xs font-bold text-gray-600 uppercase tracking-wider">{title}</p>
            <span className="text-[10px] text-gray-400 ml-auto">{nodes.length} items</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
            {nodes.map((node) => (
                <NodeButton key={node.type} node={node} onClick={() => onNodeClick(node.type)} />
            ))}
        </div>
    </div>
);

export const PaneContextMenu = ({ x, y, flowX, flowY, onClose, onCreateNode }: PaneContextMenuProps) => {
    // Obtener nodos desde nodesConfig a través de getNodesByCategory
    const awsNodes = getNodesByCategory('aws');
    const genericNodes = getNodesByCategory('generic');
    const thirdPartyNodes = getNodesByCategory('thirdparty');
    const organizationNodes = getNodesByCategory('organization');

    const handleCreateNode = (type: string) => {
        onCreateNode(type, { x: flowX, y: flowY });
    };

    return (
        <div
            className="absolute z-50 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
            style={{ top: y, left: x, minWidth: '360px', maxWidth: '380px' }}
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
        >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                            <Plus size={14} className="text-white" />
                        </div>
                        <span className="text-white font-semibold text-sm">Agregar Nodo</span>
                    </div>
                    <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
                        <X size={16} />
                    </button>
                </div>
                <p className="text-white/70 text-xs mt-2">Selecciona el tipo de nodo a crear</p>
            </div>

            {/* Body - Los nodos vienen de nodesConfig */}
            <div className="py-3 max-h-[460px] overflow-y-auto">
                <CategorySection
                    title="Servicios AWS"
                    icon={Cloud}
                    iconBgColor="bg-orange-600"
                    nodes={awsNodes}
                    onNodeClick={handleCreateNode}
                />

                <CategorySection
                    title="Nodos Genéricos"
                    icon={Server}
                    iconBgColor="bg-gray-600"
                    nodes={genericNodes}
                    onNodeClick={handleCreateNode}
                />

                <CategorySection
                    title="Integraciones Terceros"
                    icon={Building}
                    iconBgColor="bg-cyan-600"
                    nodes={thirdPartyNodes}
                    onNodeClick={handleCreateNode}
                />

                <CategorySection
                    title="Organización"
                    icon={FolderTree}
                    iconBgColor="bg-purple-600"
                    nodes={organizationNodes}
                    onNodeClick={handleCreateNode}
                />
            </div>
        </div>
    );
};