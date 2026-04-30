import { X, Play, Pause, Trash2, FileText, FileSpreadsheet, FileJson, Database } from "lucide-react";
import { EdgeData } from "../../types";

interface EdgeContextMenuProps {
    x: number;
    y: number;
    edgeId: string;
    edgesData: EdgeData[];
    onClose: () => void;
    onDelete: () => void;
    onTogglePause: () => void;
    onChangeFileType: (fileType: string) => void;
}

export const EdgeContextMenu = ({
    x,
    y,
    edgeId,
    edgesData,
    onClose,
    onDelete,
    onTogglePause,
    onChangeFileType,
}: EdgeContextMenuProps) => {
    const currentEdge = edgesData.find(e => e.id === edgeId);
    const isPaused = currentEdge?.isPaused || false;

    const fileTypes = [
        { type: "default", label: "Estándar", icon: null, color: "bg-gray-100 hover:bg-gray-200", isCircle: true },
        { type: "txt", label: "Texto", icon: FileText, color: "bg-blue-50 hover:bg-blue-100", iconColor: "text-blue-600" },
        { type: "excel", label: "Excel", icon: FileSpreadsheet, color: "bg-green-50 hover:bg-green-100", iconColor: "text-green-600" },
        { type: "json", label: "JSON", icon: FileJson, color: "bg-yellow-50 hover:bg-yellow-100", iconColor: "text-yellow-600" },
        { type: "parquet", label: "Parquet", icon: Database, color: "bg-purple-50 hover:bg-purple-100", iconColor: "text-purple-600" },
    ];

    return (
        <div
            className="absolute z-50 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in duration-200"
            style={{ top: y, left: x, minWidth: '280px', maxWidth: '320px' }}
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
        >
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">Opciones de Conexión</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white transition-colors"
                    >
                        <X size={16} />
                    </button>
                </div>
                {currentEdge && currentEdge.label && (
                    <p className="text-white/70 text-xs mt-1 truncate">{currentEdge.label}</p>
                )}
            </div>

            <div className="py-2">
                <button
                    onClick={onTogglePause}
                    className="w-full px-5 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors group"
                >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isPaused
                        ? 'bg-green-50 group-hover:bg-green-100'
                        : 'bg-yellow-50 group-hover:bg-yellow-100'
                        }`}>
                        {isPaused ? (
                            <Play size={16} className="text-green-600" />
                        ) : (
                            <Pause size={16} className="text-yellow-600" />
                        )}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-800">
                            {isPaused ? "Reanudar Animación" : "Pausar Animación"}
                        </p>
                        <p className="text-xs text-gray-500">
                            {isPaused ? "Activar flujo de datos" : "Detener temporalmente"}
                        </p>
                    </div>
                </button>

                <div className="border-t border-gray-100 my-2"></div>

                <div className="px-5 py-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        Tipo de Ícono
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                        {fileTypes.map((ft) => {
                            const Icon = ft.icon;
                            return (
                                <button
                                    key={ft.type}
                                    onClick={() => onChangeFileType(ft.type)}
                                    className={`${ft.color} rounded-lg p-2 transition-all hover:scale-105`}
                                    title={ft.label}
                                >
                                    {ft.isCircle ? (
                                        <div className="w-4 h-4 rounded-full bg-green-500 mx-auto" />
                                    ) : Icon ? (
                                        <Icon size={16} className={`${ft.iconColor} mx-auto`} />
                                    ) : null}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="border-t border-gray-100 my-2"></div>

                <button
                    onClick={onDelete}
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
        </div>
    );
};