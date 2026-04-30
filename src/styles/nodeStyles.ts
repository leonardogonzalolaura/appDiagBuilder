// src/styles/nodeStyles.ts
export const nodeStyles = {
    emojiContainer: {
        display: "flex",
        flexDirection: "column" as const,
        alignItems: "center",
        position: "relative" as const,
        background: "transparent",
        border: "none",
        boxShadow: "none",
    },
    emojiWrapper: {
        position: "relative" as const,
        display: "inline-flex" as const,
        justifyContent: "center",
        alignItems: "center",
        background: "transparent",
    },
    emoji: {
        fontSize: "42px",
        lineHeight: 1,
        display: "block" as const,
    },
    awsBox: (borderColor: string, selected: boolean) => ({
        width: "60px",
        height: "60px",
        backgroundColor: "white",
        borderRadius: "16px",
        border: `2px solid ${borderColor}`,
        boxShadow: selected
            ? "0 0 0 3px rgba(59, 130, 246, 0.3), 0 4px 10px rgba(0, 0, 0, 0.15)"
            : "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        position: "relative" as const,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: borderColor,
    }),
    labelContainer: {
        marginTop: "8px",
        textAlign: "center" as const,
    },
};