import { useState } from "react";
import {
  Play,
  Pause,
  Plus,
  Trash2,
  Settings
} from "lucide-react";
import { useDiagramStore } from "../store/diagramStore";
import { AnimationType } from "../types";

const ControlPanel = ({
  selectedNodeId,
  selectedEdgeId,
  onCreateAWSNode
}: {
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  onCreateAWSNode: (type: "s3" | "lambda" | "dynamodb" | "ec2" | "rds" | "apigateway" | "sqs" | "server" | "client") => void;
}) => {
  const [animationSpeed, setAnimationSpeed] = useState(3000);
  const [selectedAnimationType, setSelectedAnimationType] =
    useState<AnimationType>("moving-object");
  const [selectedNodeType, setSelectedNodeType] = useState<"s3" | "lambda" | "dynamodb" | "ec2" | "rds" | "apigateway" | "sqs" | "server" | "client">("s3");

  const store = useDiagramStore();
  const selectedNode = selectedNodeId
    ? store.nodes.find((node) => node.id === selectedNodeId)
    : null;
  const selectedEdge = selectedEdgeId
    ? store.edges.find((edge) => edge.id === selectedEdgeId)
    : null;

  const handleSpeedChange = (speed: number) => {
    setAnimationSpeed(speed);
    store.setAnimationSpeed(speed);
  };

  const handleAnimationTypeChange = (type: AnimationType) => {
    setSelectedAnimationType(type);
    if (selectedEdgeId) {
      store.updateEdge(selectedEdgeId, { animationType: type });
    }
  };

  const handleDeleteSelected = () => {
    if (selectedNodeId) {
      store.deleteNode(selectedNodeId);
    } else if (selectedEdgeId) {
      store.deleteEdge(selectedEdgeId);
    }
  };

  const handleUpdateEdgeLabel = (label: string) => {
    if (selectedEdgeId) {
      store.updateEdge(selectedEdgeId, { label });
    }
  };

  // Estilos inline para asegurar que se vean bien
  const selectStyles = {
    width: '100%',
    padding: '10px 32px 10px 12px',
    fontSize: '14px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    backgroundColor: 'white',
    color: '#1f2937',
    cursor: 'pointer',
    outline: 'none',
    transition: 'all 0.2s ease'
  };

  return (
    <div style={{ height: '100%', padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Sección: Crear Nodos AWS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <Plus size={18} />
          Crear Nodos AWS
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Select mejorado con estilos inline */}
          <div style={{ position: 'relative', width: '100%' }}>
            <select
              value={selectedNodeType}
              onChange={(e) => setSelectedNodeType(e.target.value as any)}
              style={selectStyles}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#9ca3af';
                e.currentTarget.style.backgroundColor = '#f9fafb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#d1d5db';
                e.currentTarget.style.backgroundColor = 'white';
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#3b82f6';
                e.currentTarget.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#d1d5db';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <option value="s3">📦 Amazon S3</option>
              <option value="lambda">⚡ AWS Lambda</option>
              <option value="dynamodb">🗄️ Amazon DynamoDB</option>
              <option value="ec2">🖥️ Amazon EC2</option>
              <option value="rds">💾 Amazon RDS</option>
              <option value="apigateway">🌐 API Gateway</option>
              <option value="sqs">📨 Amazon SQS</option>
              <option value="server">🖧 Servidor Genérico</option>
              <option value="client">💻 Cliente Genérico</option>
              <option value="api"> 🌐 API </option>
            </select>
            <div style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              color: '#6b7280'
            }}>

            </div>
          </div>

          <button
            onClick={() => onCreateAWSNode(selectedNodeType)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px 16px',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
          >
            <Plus size={16} />
            Agregar Nodo
          </button>
        </div>
      </div>

      {/* Sección: Control de Animaciones */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <Settings size={18} />
          Control de Animaciones
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Velocidad de animación */}
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Velocidad de animación: {animationSpeed}ms
            </label>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={animationSpeed}
              onChange={(e) => handleSpeedChange(parseInt(e.target.value))}
              style={{ width: '100%', height: '8px', borderRadius: '4px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              <span>Rápido</span>
              <span>Normal</span>
              <span>Lento</span>
            </div>
          </div>

          {/* Tipo de animación */}
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
              Tipo de animación
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {(["moving-object", "dotted-line", "pulse"] as AnimationType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleAnimationTypeChange(type)}
                  style={{
                    padding: '8px 12px',
                    fontSize: '13px',
                    borderRadius: '8px',
                    border: `1px solid ${selectedAnimationType === type ? '#3b82f6' : '#d1d5db'}`,
                    backgroundColor: selectedAnimationType === type ? '#eff6ff' : 'white',
                    color: selectedAnimationType === type ? '#1d4ed8' : '#374151',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedAnimationType !== type) {
                      e.currentTarget.style.backgroundColor = '#f3f4f6';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedAnimationType !== type) {
                      e.currentTarget.style.backgroundColor = 'white';
                    }
                  }}
                >
                  {type === "moving-object" && "🔘 Objeto Móvil"}
                  {type === "dotted-line" && "⚫ Línea Punteada"}
                  {type === "pulse" && "💓 Pulso"}
                </button>
              ))}
            </div>
          </div>

          {/* Botones de acción */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            <button
              onClick={store.toggleAnimation}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px 16px',
                backgroundColor: store.isAnimating ? '#ef4444' : '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = store.isAnimating ? '#dc2626' : '#059669';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = store.isAnimating ? '#ef4444' : '#10b981';
              }}
            >
              {store.isAnimating ? (
                <>
                  <Pause size={16} />
                  Pausar Todo
                </>
              ) : (
                <>
                  <Play size={16} />
                  Reanudar Todo
                </>
              )}
            </button>

          </div>
        </div>
      </div>

      {/* Sección: Elemento Seleccionado */}
      {(selectedNode || selectedEdge) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Settings size={18} />
            Elemento Seleccionado
          </h3>

          <div style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {selectedNode && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#4b5563' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: selectedNode.color }} />
                <span style={{ fontWeight: '500' }}>Tipo:</span>
                <span>{selectedNode.type}</span>
              </div>
            )}

            {selectedEdge && (
              <>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                    Etiqueta de la conexión
                  </label>
                  <input
                    type="text"
                    value={selectedEdge.label || ""}
                    onChange={(e) => handleUpdateEdgeLabel(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                    placeholder="Ej: Evento S3 → Lambda"
                  />
                </div>
                <div style={{ fontSize: '14px', color: '#4b5563', display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: 'white', padding: '12px', borderRadius: '8px' }}>
                  <p><span style={{ fontWeight: '500' }}>Desde:</span> {selectedEdge.source}</p>
                  <p><span style={{ fontWeight: '500' }}>Hacia:</span> {selectedEdge.target}</p>
                  <p><span style={{ fontWeight: '500' }}>Tipo:</span> {selectedEdge.animationType}</p>
                  <p><span style={{ fontWeight: '500' }}>Estado:</span> {selectedEdge.isPaused ? "⏸ Pausada" : "▶ Activa"}</p>
                </div>
              </>
            )}

            <button
              onClick={handleDeleteSelected}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px 16px',
                backgroundColor: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
            >
              <Trash2 size={16} />
              Eliminar Elemento
            </button>
          </div>
        </div>
      )}

      {/* Sección: Información del Sistema */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
        <h4 style={{ fontWeight: '500', color: '#374151', margin: 0 }}>Información del Sistema</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#4b5563', backgroundColor: '#f9fafb', padding: '12px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: '500' }}>Nodos totales:</span>
            <span style={{ fontWeight: '600', color: '#1f2937' }}>{store.nodes.length}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: '500' }}>Conexiones:</span>
            <span style={{ fontWeight: '600', color: '#1f2937' }}>{store.edges.length}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: '500' }}>Animaciones activas:</span>
            <span style={{ fontWeight: '600', color: '#1f2937' }}>
              {store.edges.filter((e) => e.animated && !e.isPaused).length}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
            <span style={{ fontWeight: '500' }}>Estado global:</span>
            <span style={{ fontWeight: '600', color: store.isAnimating ? '#10b981' : '#ef4444' }}>
              {store.isAnimating ? "● Activo" : "○ Pausado"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;