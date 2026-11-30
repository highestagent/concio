import {useEffect, useId, useRef} from 'react';
import {Icon} from './Icon';

export interface ConfirmDialogProps {
  open: boolean;
  eyebrow?: string;
  title: string;
  description: string;
  quote?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm(): void;
  onClose(): void;
}

/**
 * Modal confirmation dialog built on native <dialog> + showModal().
 * Keeps the safe Cancel button focused by default, supports light-dismiss and
 * Esc, and restores focus natively to the invoking trigger on close.
 */
export function ConfirmDialog({
  open,
  eyebrow = 'CONFIRM REMOVAL',
  title,
  description,
  quote,
  confirmLabel = 'Remove',
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();

  const onConfirmRef = useRef(onConfirm);
  const onCloseRef = useRef(onClose);
  onConfirmRef.current = onConfirm;
  onCloseRef.current = onClose;

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) {
      if (!el.open) {
        el.returnValue = '';
        el.showModal();
        cancelRef.current?.focus();
      }
    } else if (el.open) {
      el.close('');
    }
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;

    const handleClose = () => {
      const confirmed = el.returnValue === 'confirm';
      el.returnValue = '';
      if (confirmed) onConfirmRef.current();
      onCloseRef.current();
    };

    el.addEventListener('close', handleClose);

    // Fallback light-dismiss where declarative <dialog closedby="any"> is unsupported (e.g. Safari).
    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = e.target === el && isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && e.target === el && isOutside(e)) {
          el.close('');
        }
        pressedOutside = false;
      };
      el.addEventListener('pointerdown', onPointerDown);
      el.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        el.removeEventListener('pointerdown', onPointerDown);
        el.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      el.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      {...({closedby: 'any'} as Record<string, string>)}
    >
      <form method="dialog" className="confirm-dialog__form">
        <div className="confirm-dialog__head">
          <span className="mono confirm-dialog__eyebrow">{eyebrow}</span>
          <button
            type="submit"
            value="cancel"
            className="icon-btn icon-btn--sm confirm-dialog__close"
            aria-label="Close dialog"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="confirm-dialog__body">
          <h1 id={titleId} className="confirm-dialog__title">
            {title}
          </h1>
          {quote && <blockquote className="grill-quote confirm-dialog__quote">“{quote}”</blockquote>}
          <p id={descId} className="muted confirm-dialog__desc">
            {description}
          </p>
        </div>

        <div className="confirm-dialog__actions">
          <button
            ref={cancelRef}
            type="submit"
            value="cancel"
            className="btn btn--secondary"
          >
            {cancelLabel}
          </button>
          <button type="submit" value="confirm" className="btn btn--primary">
            <Icon name="trash" size={16} />
            {confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
