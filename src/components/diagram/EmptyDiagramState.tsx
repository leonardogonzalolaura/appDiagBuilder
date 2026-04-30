interface EmptyDiagramStateProps {
    onLoadExample: () => void;
}

export const EmptyDiagramState = ({ onLoadExample }: EmptyDiagramStateProps) => {
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-center p-8 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg max-w-md">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    🎨 No hay nodos en el diagrama
                </h3>
                <p className="text-gray-500 mb-4">
                    Usa los botones del panel lateral o haz click derecho para crear nodos AWS
                </p>
                <button
                    onClick={onLoadExample}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                    📋 Cargar Ejemplo AWS
                </button>
            </div>
        </div>
    );
};