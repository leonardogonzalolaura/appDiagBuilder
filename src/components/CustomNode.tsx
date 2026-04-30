// src/components/CustomNode.tsx
import { useState } from "react"; // 👈 Agregar useState
import { NodeHandles } from "./NodeHandles";
import { EditableLabel } from "./EditableLabel";
import { NodeSubtext } from "./NodeSubtext";
import { getNodeConfig, getNodesByCategory, getNodeColorHex, getIconByName, getIconByType, getNodeShortLabel } from "../config/nodesConfig";
import { nodeStyles } from "../styles/nodeStyles";

const allNodesFromCategory = [
  ...getNodesByCategory('generic'),
  ...getNodesByCategory('thirdparty'),
];

const emojiTypes = allNodesFromCategory.map(node => node.type);
console.log("emojiTypes", emojiTypes);

const CustomNode = ({ id, data, selected }: any) => {
  const [isHovered, setIsHovered] = useState(false); // 👈 Estado para hover

  const safeData = data || {};
  const label = safeData.label || "Sin nombre";
  const nodeType = safeData.type || "custom";
  const savedIconName = safeData.icon;
  const savedColor = safeData.color;

  const cleanType = nodeType.replace(/^(aws-|generic-)/, '');
  const useEmoji = emojiTypes.includes(cleanType);
  const nodeConfig = getNodeConfig(cleanType);
  const emoji = nodeConfig?.emoji || "📦";

  let IconComponent = null;
  if (!useEmoji && savedIconName) {
    IconComponent = getIconByName(savedIconName);
  } else if (!useEmoji) {
    IconComponent = getIconByType(cleanType);
  }

  const nodeColor = savedColor || getNodeColorHex(cleanType) || "#6b7280";
  const borderColor = selected ? "#3b82f6" : nodeColor;
  const subText = getNodeShortLabel(cleanType);

  // Props para manejar hover en el contenedor
  const hoverProps = {
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
  };

  if (useEmoji) {
    return (
      <div {...hoverProps} style={nodeStyles.emojiContainer}>
        <div style={nodeStyles.emojiWrapper}>
          <NodeHandles useEmoji={useEmoji} selected={selected} isHovered={isHovered} />
          <span style={nodeStyles.emoji}>{emoji}</span>
        </div>
        <div style={nodeStyles.labelContainer}>
          <EditableLabel id={id} label={label} />
          <NodeSubtext text={subText} color={nodeColor} />
        </div>
      </div>
    );
  }

  return (
    <div {...hoverProps} style={nodeStyles.emojiContainer}>
      <div style={nodeStyles.awsBox(borderColor, selected)}>
        <NodeHandles useEmoji={useEmoji} selected={selected} isHovered={isHovered} />
        {IconComponent ? (
          <IconComponent size={28} strokeWidth={1.5} color={borderColor} />
        ) : (
          <span style={{ fontSize: "32px" }}>📦</span>
        )}
      </div>
      <div style={nodeStyles.labelContainer}>
        <EditableLabel id={id} label={label} />
        <NodeSubtext text={subText} color={nodeColor} />
      </div>
    </div>
  );
};

export const S3Node = (props: any) => <CustomNode {...props} />;
export const LambdaNode = (props: any) => <CustomNode {...props} />;
export const DynamoDBNode = (props: any) => <CustomNode {...props} />;
export const GenericNode = (props: any) => <CustomNode {...props} />;

export default CustomNode;