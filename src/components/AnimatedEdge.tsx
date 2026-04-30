import { EdgeProps, getBezierPath, BaseEdge } from "@xyflow/react";
import { useDiagramStore } from "../store/diagramStore";
import { FileText, FileSpreadsheet, FileJson, Database } from "lucide-react";

const AnimatedEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) => {
  const edge = useDiagramStore((state) => state.edges.find((e) => e.id === id));
  const isAnimating = useDiagramStore((state) => state.isAnimating);

  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const renderMovingIcon = () => {
    switch (edge?.fileType) {
      case "txt":
        return <g transform="translate(-12, -28)"><FileText size={24} color="#3b82f6" /></g>;
      case "excel":
        return <g transform="translate(-12, -28)"><FileSpreadsheet size={24} color="#10b981" /></g>;
      case "json":
        return <g transform="translate(-12, -28)"><FileJson size={24} color="#f59e0b" /></g>;
      case "parquet":
        return <g transform="translate(-12, -28)"><Database size={24} color="#8b5cf6" /></g>;
      default:
        return <circle cy="-10" r="6" fill="#10b981" stroke="#047857" strokeWidth="2" />;
    }
  };

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        {...(markerEnd ? { markerEnd } : {})}
        style={{
          ...style,
          stroke: edge?.isPaused ? "#9ca3af" : "#3b82f6",
          strokeWidth: 2,
        }}
      />
      {/* Hitbox para interacciones */}
      <path
        d={edgePath}
        fill="none"
        strokeOpacity={0}
        strokeWidth={20}
        className="react-flow__edge-interaction"
      />

      {/* SVG Native Animation: perfectamente pegada a la ruta real */}
      {!edge?.isPaused && isAnimating && (
        <g>
          {renderMovingIcon()}
          <animateMotion
            dur={`${(edge?.animationSpeed || 3000) / 1000}s`}
            repeatCount="indefinite"
            path={edgePath}
          />
        </g>
      )}
    </>
  );
};

export default AnimatedEdge;