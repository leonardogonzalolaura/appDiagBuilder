interface NodeSubtextProps {
    text: string;
    color: string;
}

export const NodeSubtext = ({ text, color }: NodeSubtextProps) => (
    <div style={{
        fontSize: "9px",
        fontWeight: "500",
        color: color,
        marginTop: "2px",
        textTransform: "uppercase",
        letterSpacing: "0.3px"
    }}>
        {text}
    </div>
);