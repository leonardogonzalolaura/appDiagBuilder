import {
    Zap, Database, Cpu, Network, Server, HardDrive, Building,
    FolderTree, FileText, Snowflake, Globe, Inbox, Cloud
} from "lucide-react";

export interface NodeConfig {
    type: string;
    label: string;
    emoji: string;
    icon: any;
    shortLabel?: string;
    iconName: string;
    color: string;
    colorHex: string;
    desc: string;
    category: 'aws' | 'generic' | 'thirdparty' | 'organization';
}

// Mapa de colores hex - asegurar que todos los valores sean strings
const colorHexMap: Record<string, string> = {
    orange: "#f59e0b",
    purple: "#8b5cf6",
    blue: "#3b82f6",
    green: "#10b981",
    yellow: "#eab308",
    red: "#ef4444",
    indigo: "#6366f1",
    gray: "#6b7280",
    teal: "#14b8a6",
    sky: "#0ea5e9",
    cyan: "#06b6d4",
};

const getColorHex = (colorName: string): string => {
    return colorHexMap[colorName] || "#6b7280";
};

export const nodesConfig: NodeConfig[] = [
    // AWS Services - usando getColorHex para asegurar string
    { type: "s3", label: "S3 Storage", shortLabel: "S3", emoji: "📦", icon: HardDrive, iconName: "HardDrive", color: "red", colorHex: getColorHex("red"), desc: "Almacenamiento de objetos", category: "aws" },
    { type: "lambda", label: "Lambda", shortLabel: "Lambda", emoji: "⚡", icon: Zap, iconName: "Zap", color: "yellow", colorHex: getColorHex("yellow"), desc: "Cómputo serverless", category: "aws" },
    { type: "dynamodb", label: "DynamoDB", shortLabel: "DynamoDB", emoji: "🗄️", icon: Database, iconName: "Database", color: "blue", colorHex: getColorHex("blue"), desc: "Base de datos NoSQL", category: "aws" },
    { type: "ec2", label: "EC2", shortLabel: "EC2", emoji: "🖥️", icon: Cpu, iconName: "Cpu", color: "green", colorHex: getColorHex("green"), desc: "Servidores virtuales", category: "aws" },
    { type: "apigateway", label: "API Gateway", shortLabel: "APIGW", emoji: "🌐", icon: Globe, iconName: "Globe", color: "yellow", colorHex: getColorHex("yellow"), desc: "API REST/WebSocket", category: "aws" },
    { type: "rds", label: "RDS", shortLabel: "RDS", emoji: "💾", icon: Database, iconName: "Database", color: "red", colorHex: getColorHex("red"), desc: "Base de datos relacional", category: "aws" },
    { type: "sqs", label: "SQS", shortLabel: "SQS", emoji: "📨", icon: Inbox, iconName: "Inbox", color: "indigo", colorHex: getColorHex("indigo"), desc: "Cola de mensajes", category: "aws" },
    { type: "cache", label: "Cache", shortLabel: "Cache", emoji: "🛢️", icon: HardDrive, iconName: "HardDrive", color: "indigo", colorHex: getColorHex("indigo"), desc: "Base de datos en memoria", category: "aws" },
    { type: "function", label: "Function", shortLabel: "Function", emoji: "🛢️", icon: HardDrive, iconName: "HardDrive", color: "indigo", colorHex: getColorHex("indigo"), desc: "Base de datos en memoria", category: "aws" },
    { type: "snowflake", label: "Snowflake", shortLabel: "Snowflake", emoji: "❄️", icon: Snowflake, iconName: "Snowflake", color: "indigo", colorHex: getColorHex("indigo"), desc: "Base de datos en memoria", category: "aws" },

    // Generic Nodes
    { type: "server", label: "Servidor", shortLabel: "Server", emoji: "🖥️", icon: Server, iconName: "Server", color: "gray", colorHex: getColorHex("gray"), desc: "Servidor genérico", category: "generic" },
    { type: "client", label: "Cliente", shortLabel: "Cliente", emoji: "💻", icon: Cpu, iconName: "Cpu", color: "teal", colorHex: getColorHex("teal"), desc: "Usuario o cliente", category: "generic" },
    { type: "document", label: "Documento", shortLabel: "Documento", emoji: "📄", icon: FileText, iconName: "FileText", color: "sky", colorHex: getColorHex("sky"), desc: "Archivo o documento", category: "generic" },
    { type: "genericdb", label: "Base de Datos", shortLabel: "Bd", emoji: "🗄️", icon: Database, iconName: "Database", color: "indigo", colorHex: getColorHex("indigo"), desc: "Base de datos genérica", category: "generic" },

    // Third Party
    { type: "sap", label: "SAP", shortLabel: "SAP", emoji: "🏢", icon: Building, iconName: "Building", color: "cyan", colorHex: getColorHex("cyan"), desc: "Sistema ERP", category: "thirdparty" },
    { type: "workato", label: "Workato", shortLabel: "Workato", emoji: "🕸️", icon: Network, iconName: "Network", color: "teal", colorHex: getColorHex("teal"), desc: "Plataforma de integración", category: "thirdparty" },

    // Organization
    { type: "group", label: "Contenedor", shortLabel: "Contenedor", emoji: "📁", icon: FolderTree, iconName: "FolderTree", color: "purple", colorHex: getColorHex("purple"), desc: "Agrupa múltiples nodos", category: "organization" },
];

// Funciones de ayuda
export const getNodesByCategory = (category: NodeConfig['category']) =>
    nodesConfig.filter(node => node.category === category);

export const getNodeConfig = (type: string) =>
    nodesConfig.find(node => node.type === type);

export const getNodeColorHex = (type: string): string => {
    const config = getNodeConfig(type);
    return config?.colorHex || "#6b7280";
};

export const getNodeIconName = (type: string): string => {
    const config = getNodeConfig(type);
    return config?.iconName || "Cloud";
};

export const getNodeIcon = (type: string): any => {
    const config = getNodeConfig(type);
    return config?.icon || Cloud;
};

export const getIconByName = (iconName: string): any => {
    const node = nodesConfig.find(n => n.iconName === iconName);
    return node?.icon || Cloud;
};

export const getIconByType = (type: string): any => {
    const config = getNodeConfig(type);
    return config?.icon || Cloud;
};

export const getNodeShortLabel = (type: string): string => {
    const config = getNodeConfig(type);
    return config?.shortLabel || type.substring(0, 8).toUpperCase();
};
