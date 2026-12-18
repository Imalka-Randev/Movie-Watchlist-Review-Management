import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const ConfirmDeleteModal = ({
  isOpen,
  movieTitle,
  deleting = false,
  error = null,
  onCancel,
  onConfirm,
}) => {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = '';
      if (isOpen && !deleting) {
        onCancel();
      }
    };

    dialog.addEventListener('close', handleNativeClose);
    return () => dialog.removeEventListener('close', handleNativeClose);
  }, [isOpen, deleting, onCancel]);

  const isPointerOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  const handlePointerDown = (event) => {
    if ('closedBy' in HTMLDialogElement.prototype || deleting) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    pressedOutsideRef.current = isPointerOutside(event, dialog);
  };

  const handlePointerUp = (event) => {
    if ('closedBy' in HTMLDialogElement.prototype || deleting) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pressedOutsideRef.current && isPointerOutside(event, dialog)) {
      dialog.close();
    }
    pressedOutsideRef.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      closedby={deleting ? 'none' : 'any'}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-cinema-border bg-cinema-surface p-0 text-cinema-text shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-cinema-border px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-cinema-primary/15 text-cinema-primary"
            aria-hidden="true"
          >
            <AlertTriangle className="h-5 w-5" />
          </span>
          <h1 id={titleId} className="text-base font-semibold text-cinema-text">
            Delete Movie
          </h1>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={deleting}
          aria-label="Close delete confirmation dialog"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-cinema-muted transition hover:bg-cinema-bg hover:text-cinema-text disabled:opacity-50 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 px-6 py-5">
        <p id={descriptionId} className="text-sm leading-relaxed text-cinema-muted">
          Are you sure you want to permanently remove{' '}
          <span className="font-semibold text-cinema-text">{movieTitle}</span> from your
          movie collection? This action cannot be undone.
        </p>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-cinema-primary/40 bg-cinema-primary/15 px-3.5 py-2.5 text-sm text-cinema-text"
          >
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={deleting}
            className="min-h-10 rounded-lg border border-cinema-border bg-cinema-bg px-4 py-2 text-sm font-medium text-cinema-text transition hover:bg-cinema-surface-elevated disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="min-h-10 rounded-lg bg-cinema-primary px-4 py-2 text-sm font-semibold text-cinema-text transition hover:bg-cinema-primary-hover disabled:opacity-60 cursor-pointer"
          >
            {deleting ? 'Deleting...' : 'Delete Movie'}
          </button>
        </div>
      </div>
    </dialog>
  );
};
