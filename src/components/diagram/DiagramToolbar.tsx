import { Sun, Moon } from "lucide-react";

interface DiagramToolbarProps {
    isAnimating: boolean;
    isLoading: boolean;
    theme: 'light' | 'dark';
    onToggleAnimation: () => void;
    onToggleTheme: () => void;
    onDownloadImage: () => void;
    onResetDiagram: () => void;
    onTogglePanel: () => void;
    isPanelOpen: boolean;
}

export const DiagramToolbar = ({
    isAnimating,
    isLoading,
    theme,
    onToggleAnimation,
    onToggleTheme,
    onDownloadImage,
    onResetDiagram,
    onTogglePanel,
    isPanelOpen,
}: DiagramToolbarProps) => {
    return (
        <div className="bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm relative z-20">
            <div className="flex items-center gap-4">
                <button
                    onClick={onTogglePanel}
                    className="p-2 mr-2 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 transition"
                    title={isPanelOpen ? "Ocultar panel" : "Mostrar panel"}
                >
                    {/* Icono del panel */}
                </button>
                <h1 className="text-xl font-bold text-gray-800">Architecture Diagram</h1>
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
                    onClick={onToggleAnimation}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors shadow-sm ${isAnimating
                            ? "bg-red-500 hover:bg-red-600 text-white"
                            : "bg-green-500 hover:bg-green-600 text-white"
                        }`}
                >
                    {isAnimating ? "⏸ Pausar Animaciones" : "▶ Reanudar Animaciones"}
                </button>

                <button
                    onClick={onToggleTheme}
                    className="p-2 rounded-lg font-medium bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors shadow-sm flex items-center justify-center"
                    title="Cambiar Modo Oscuro/Claro"
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                <button
                    onClick={onDownloadImage}
                    className="px-4 py-2 rounded-lg font-medium bg-blue-500 hover:bg-blue-600 text-white transition-colors shadow-sm"
                >
                    📸 Exportar PNG
                </button>

                <button
                    onClick={onResetDiagram}
                    className="px-4 py-2 rounded-lg font-medium bg-gray-500 hover:bg-gray-600 text-white transition-colors shadow-sm"
                >
                    🔄 Resetear Diagrama
                </button>
            </div>
        </div>
    );
};