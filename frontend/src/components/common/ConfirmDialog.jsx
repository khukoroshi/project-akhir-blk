import Modal from "./Modal";
import Button from "./Button";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  loading = false,
  error = "",
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      size="md"
      title={title}
      onClose={() => {
        if (!loading) onCancel?.();
      }}
      footer={
        <>
          <Button
            variant="secondary"
            data-autofocus
            disabled={loading}
            onClick={() => onCancel?.()}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            loading={loading}
            onClick={() => onConfirm?.()}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-fg">{message}</p>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </Modal>
  );
}
