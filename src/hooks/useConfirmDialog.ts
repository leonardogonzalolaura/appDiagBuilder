// hooks/useConfirmDialog.ts
import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog'

export interface ConfirmOptions {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
}

export const useConfirmDialog = () => {
    const [dialogState, setDialogState] = useState<{
        isOpen: boolean;
        options: ConfirmOptions | null;
        resolve: ((value: boolean) => void) | null;
    }>({
        isOpen: false,
        options: null,
        resolve: null,
    });

    const confirm = (options: ConfirmOptions): Promise<boolean> => {
        return new Promise((resolve) => {
            setDialogState({
                isOpen: true,
                options,
                resolve,
            });
        });
    };

    const handleConfirm = () => {
        if (dialogState.resolve) {
            dialogState.resolve(true);
        }
        setDialogState({
            isOpen: false,
            options: null,
            resolve: null,
        });
    };

    const handleCancel = () => {
        if (dialogState.resolve) {
            dialogState.resolve(false);
        }
        setDialogState({
            isOpen: false,
            options: null,
            resolve: null,
        });
    };

    const ConfirmDialog1 = () => {
        if (!dialogState.isOpen || !dialogState.options) return null;

        return (
            <ConfirmDialog
                isOpen= { dialogState.isOpen }
        title = { dialogState.options.title }
        message = { dialogState.options.message }
        confirmText = { dialogState.options.confirmText }
        cancelText = { dialogState.options.cancelText }
        type = { dialogState.options.type }
        onConfirm = { handleConfirm }
        onCancel = { handleCancel }
            />
        );
    };

return {
    confirm,
    ConfirmDialog1,
};
};