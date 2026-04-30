import { ReactFlowProvider } from "@xyflow/react";
import { useEffect } from "react";
import Diagram from "./components/diagram/Diagram";
import "./App.css";
import { ErrorBoundary } from "react-error-boundary";
import { useDiagramStore } from "./store/diagramStore";

function ErrorFallback({ error, resetErrorBoundary }: any) {
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-gray-50 p-8">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-md">
        <h2 className="text-xl font-bold text-red-600 mb-4">Algo salió mal</h2>
        <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
          <p className="text-red-700 font-medium mb-2">Error:</p>
          <pre className="text-red-600 text-sm whitespace-pre-wrap overflow-auto max-h-40">
            {error instanceof Error ? error.message : String(error)}
          </pre>
        </div>
        <div className="flex gap-3">
          <button
            onClick={resetErrorBoundary}
            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Reintentar
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Recargar página
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const theme = useDiagramStore((state) => state.theme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Resetear el estado de la aplicación aquí si es necesario
        console.log("Error boundary reset");
      }}
    >
      <ReactFlowProvider>
        <div className="App">
          <Diagram />
        </div>
      </ReactFlowProvider>
    </ErrorBoundary>
  );
}

export default App;
