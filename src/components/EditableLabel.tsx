// src/components/EditableLabel.tsx
import { useState } from "react";
import { useDiagramStore } from "../store/diagramStore";

interface EditableLabelProps {
    id: string;
    label: string;
}

export const EditableLabel = ({ id, label }: EditableLabelProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState("");

    const handleSave = () => {
        if (editValue.trim()) {
            useDiagramStore.getState().updateNode(id, { label: editValue });
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleSave();
        }
    };

    if (isEditing) {
        return (
            <input
                autoFocus
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className="text-center text-xs px-2 py-1 rounded border border-gray-300"
                style={{ width: "100px" }}
            />
        );
    }

    return (
        <h3
            onDoubleClick={() => {
                setIsEditing(true);
                setEditValue(label);
            }}
            style={{
                margin: 0,
                color: "#1f2937",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "text",
                maxWidth: "100px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
            }}
            title={label}
        >
            {label}
        </h3>
    );
};