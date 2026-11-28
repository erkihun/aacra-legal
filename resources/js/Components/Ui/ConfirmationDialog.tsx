import Modal from '@/Components/Modal';
import { useI18n } from '@/lib/i18n';

type ConfirmationDialogProps = {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onCancel: () => void;
    onConfirm: () => void;
    processing?: boolean;
};

export default function ConfirmationDialog({
    open,
    title,
    description,
    confirmLabel,
    onCancel,
    onConfirm,
    processing = false,
}: ConfirmationDialogProps) {
    const { t } = useI18n();

    return (
        <Modal show={open} onClose={onCancel}>
            <div className="p-6 text-[color:var(--app-foreground)]">
                <div>
                    <h3 className="text-section-title">{title}</h3>
                    <p className="mt-2 text-sm text-[color:var(--app-muted-foreground)]">{description}</p>
                </div>

                <div className="mt-5 flex justify-end gap-2 border-t border-[color:var(--app-border)] pt-4">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="btn-base btn-secondary"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="btn-base btn-primary"
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
