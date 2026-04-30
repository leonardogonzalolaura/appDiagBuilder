import { useDiagramStore } from "../store/diagramStore";

const DebugInfo = () => {
  const store = useDiagramStore();

  const nodes = store.nodes;
  const edges = store.edges;

  return (
    <div className="debug-info">
      <h3 className="font-bold text-sm mb-2">Debug Info</h3>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Nodos:</span>
          <span className="font-medium">{nodes.length}</span>
        </div>
        <div className="flex justify-between">
          <span>Edges:</span>
          <span className="font-medium">{edges.length}</span>
        </div>
        <div className="flex justify-between">
          <span>Animando:</span>
          <span
            className={`font-medium ${store.isAnimating ? "text-green-600" : "text-red-600"}`}
          >
            {store.isAnimating ? "Sí" : "No"}
          </span>
        </div>
        <div className="mt-2 pt-2 border-t border-gray-200">
          <h4 className="font-semibold mb-1">Nodos:</h4>
          {nodes.map((node) => (
            <div key={node.id} className="text-xs mb-1">
              <div className="flex justify-between">
                <span className="truncate max-w-[100px]">{node.id}</span>
                <span>{node.type}</span>
              </div>
              <div className="text-gray-500 truncate max-w-[150px]">
                {node.label}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-2 border-t border-gray-200">
          <h4 className="font-semibold mb-1">Edges:</h4>
          {edges.map((edge) => (
            <div key={edge.id} className="text-xs mb-1">
              <div className="flex justify-between">
                <span className="truncate max-w-[80px]">{edge.id}</span>
                <span>{edge.animationType}</span>
              </div>
              <div className="text-gray-500">
                {edge.source} → {edge.target}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DebugInfo;
