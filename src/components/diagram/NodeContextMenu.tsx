import { X, Edit2, Copy, Trash2 } from "lucide-react";
import { NodeData } from "../../types";

interface NodeContextMenuProps {
    x: number;
    y: number;
    nodeId: string;
    nodesData: NodeData[];
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
    onDuplicate: () => void;
    onChangeStyle: (updates: Partial<NodeData>) => void;
}

export const NodeContextMenu = ({
    x,
    y,
    nodeId,
    nodesData,
    onClose,
    onEdit,
    onDelete,
    onDuplicate,
    onChangeStyle,
}: NodeContextMenuProps) => {
    const currentNode = nodesData.find(n => n.id === nodeId);
    const isGroup = currentNode?.type === 'group';

    const colorOptions = [
        { color: "#3b82f6", name: "Azul" },
        { color: "#10b981", name: "Verde" },
        { color: "#8b5cf6", name: "Morado" },
        { color: "#f59e0b", name: "Naranja" },
        { color: "#ef4444", name: "Rojo" },
        { color: "#6b7280", name: "Gris" }
    ];

    const borderStyles = [
        { value: 'dashed' as const, label: 'Líneas' },
        { value: 'dotted' as const, label: 'Puntos' },
        { value: 'solid' as const, label: 'Sólido' }
    ];

    return (
        <div
            className="absolute z-50 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in duration-200"
            style={{ top: y, left: x, minWidth: '280px', maxWidth: '320px' }}
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
        >
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">Opciones del Nodo</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white transition-colors"
                    >
                        <X size={16} />
                    </button>
                </div>
                {currentNode && (
                    <p className="text-white/70 text-xs mt-1 truncate">{currentNode.label}</p>
                )}
            </div>

            <div className="py-2">
                <button
                    onClick={onEdit}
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
                    onClick={onDuplicate}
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

                {isGroup && (
                    <>
                        <div className="border-t border-gray-100 my-2"></div>

                        {/* Opciones de estilo para grupos */}
                        <div className="px-5 py-2">
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Estilo del Contenedor</p>

                            <div className="mb-3">
                                <p className="text-xs text-gray-600 mb-2">Tipo de borde</p>
                                <div className="flex gap-2">
                                    {borderStyles.map((style) => (
                                        <button
                                            key={style.value}
                                            onClick={() => onChangeStyle({ borderStyle: style.value })}
                                            className="flex-1 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs hover:bg-gray-100 hover:border-gray-300 transition-all"
                                        >
                                            {style.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="text-xs text-gray-600 mb-2">Color</p>
                                <div className="flex gap-2 flex-wrap">
                                    {colorOptions.map((c) => (
                                        <button
                                            key={c.color}
                                            onClick={() => onChangeStyle({ color: c.color })}
                                            className="w-7 h-7 rounded-full border-2 border-white shadow-sm hover:scale-110 transition-transform"
                                            style={{ backgroundColor: c.color }}
                                            title={c.name}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </>
                )}

                <div className="border-t border-gray-100 my-2"></div>

                <button
                    onClick={onDelete}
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
        </div>
    );
};