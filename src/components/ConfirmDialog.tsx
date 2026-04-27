type ConfirmDialogProps = {
  cancelLabel: string;
  confirmLabel: string;
  describedById?: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
};

export default function ConfirmDialog({
  cancelLabel,
  confirmLabel,
  describedById = 'confirm-dialog-description',
  message,
  onCancel,
  onConfirm,
  title,
}: ConfirmDialogProps) {
  return (
    <div className="dialog-backdrop" role="presentation">
      <section
        aria-describedby={describedById}
        aria-labelledby="confirm-dialog-title"
        aria-modal="true"
        className="confirm-dialog"
        role="dialog"
      >
        <h2 id="confirm-dialog-title">{title}</h2>
        <p id={describedById}>{message}</p>
        <div className="dialog-actions">
          <button className="secondary-button" type="button" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="danger-button" type="button" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
