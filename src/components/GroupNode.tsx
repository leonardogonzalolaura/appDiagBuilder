import { memo, useState } from 'react';
import { NodeResizer } from '@xyflow/react';
import { useDiagramStore } from '../store/diagramStore';

const GroupNode = ({ id, data, selected }: any) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(data?.label || 'Contenedor');

  const handleSave = () => {
    setIsEditing(false);
    useDiagramStore.getState().updateNode(id, { label: editValue });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(data?.label || 'Contenedor');
    }
  };

  const themeColor = data?.color || '#3b82f6';
  const inactiveColor = data?.color ? `${data.color}80` : '#9ca3af';
  const bStyle = data?.borderStyle || 'dashed';

  const getBgColor = (hex: string) => {
    if (!hex || !/^#([0-9A-F]{3}){1,2}$/i.test(hex)) {
      return 'rgba(243, 244, 246, 0.4)';
    }
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex.slice(1, 3), 16);
      g = parseInt(hex.slice(3, 5), 16);
      b = parseInt(hex.slice(5, 7), 16);
    }
    return `rgba(${r}, ${g}, ${b}, 0.1)`;
  };

  return (
    <>
      <NodeResizer 
        color={themeColor} 
        isVisible={selected} 
        minWidth={200} 
        minHeight={150} 
        onResizeEnd={(_, params) => {
          useDiagramStore.getState().updateNode(id, { 
            width: params.width, 
            height: params.height,
            position: { x: params.x, y: params.y }
          });
        }}
      />
      <div 
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: getBgColor(themeColor),
          border: selected ? `2px ${bStyle} ${themeColor}` : `2px ${bStyle} ${inactiveColor}`,
          borderRadius: '12px',
          padding: '12px',
          position: 'relative'
        }}
      >
        <div 
          onDoubleClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
          }}
          style={{
            position: 'absolute',
            top: '-12px',
            left: '12px',
            background: 'white',
            padding: '0 8px',
            fontSize: '12px',
            fontWeight: 'bold',
            color: selected ? themeColor : inactiveColor,
            borderRadius: '4px',
            border: selected ? `1px solid ${themeColor}` : `1px solid ${inactiveColor}`,
            cursor: 'text'
          }}
          title="Doble clic para editar (o clic derecho para más opciones)"
        >
          {isEditing ? (
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              autoFocus
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: `${Math.max(editValue.length * 8, 80)}px`,
                color: themeColor,
                fontWeight: 'bold',
                fontSize: '12px'
              }}
            />
          ) : (
            data?.label || 'Contenedor'
          )}
        </div>
      </div>
    </>
  );
};

export default memo(GroupNode);
