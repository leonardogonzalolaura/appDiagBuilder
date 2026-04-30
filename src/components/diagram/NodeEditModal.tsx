import { useState, useEffect } from 'react';

interface NodeEditModalProps {
    isOpen: boolean;
    node: { id: string; label: string; description: string } | null;
    onSave: (id: string, label: string, description: string) => void;
    onClose: () => void;
}

export const NodeEditModal = ({ isOpen, node, onSave, onClose }: NodeEditModalProps) => {
    const [label, setLabel] = useState(node?.label || '');
    const [description, setDescription] = useState(node?.description || '');

    useEffect(() => {
        if (node) {
            setLabel(node.label);
            setDescription(node.description);
        }
    }, [node]);

    if (!isOpen || !node) return null;

    const handleSave = () => {
        onSave(node.id, label, description);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-96">
                <h3 className="text-lg font-semibold mb-4">Editar Nodo</h3>
                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Etiqueta</label>
                        <input
                            type="text"
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>
                <div className="flex gap-2 mt-6">
                    <button
                        onClick={handleSave}
                        className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                    >
                        Guardar
                    </button>
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};