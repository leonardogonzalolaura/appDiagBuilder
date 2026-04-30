// src/components/NodeHandles.tsx
import { Handle, Position } from "@xyflow/react";

interface NodeHandlesProps {
    useEmoji: boolean;
    selected: boolean;
    isHovered: boolean;
}

export const NodeHandles = ({ useEmoji, selected, isHovered }: NodeHandlesProps) => {
    const offset = useEmoji ? "-8px" : "-6px";

    // Opacidad: visible si está seleccionado O está en hover
    const baseOpacity = (selected || isHovered) ? 1 : 0;

    const baseStyle = {
        width: "8px",
        height: "8px",
        border: "2px solid white",
        position: "absolute" as const,
        zIndex: 10,
        opacity: baseOpacity,
        transition: "opacity 0.2s ease-in-out",
        cursor: "crosshair",
    };

    const positions = [
        { type: "target", color: "#3b82f6", pos: Position.Top, id: "target-top", style: { top: offset, left: "50%", transform: "translateX(-50%)" } },
        { type: "source", color: "#10b981", pos: Position.Top, id: "source-top", style: { top: offset, left: "50%", transform: "translateX(-50%)" } },
        { type: "target", color: "#3b82f6", pos: Position.Right, id: "target-right", style: { right: offset, top: "50%", transform: "translateY(-50%)" } },
        { type: "source", color: "#10b981", pos: Position.Right, id: "source-right", style: { right: offset, top: "50%", transform: "translateY(-50%)" } },
        { type: "target", color: "#3b82f6", pos: Position.Bottom, id: "target-bottom", style: { bottom: offset, left: "50%", transform: "translateX(-50%)" } },
        { type: "source", color: "#10b981", pos: Position.Bottom, id: "source-bottom", style: { bottom: offset, left: "50%", transform: "translateX(-50%)" } },
        { type: "target", color: "#3b82f6", pos: Position.Left, id: "target-left", style: { left: offset, top: "50%", transform: "translateY(-50%)" } },
        { type: "source", color: "#10b981", pos: Position.Left, id: "source-left", style: { left: offset, top: "50%", transform: "translateY(-50%)" } }
    ];

    return (
        <>
            {positions.map(({ type, color, pos, id, style }) => (
                <Handle
                    key={id}
                    type={type as "target" | "source"}
                    position={pos}
                    id={id}
                    style={{ ...baseStyle, backgroundColor: color, ...style }}
                />
            ))}
        </>
    );
};