'use client';
import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
export function PortfolioDialog({
  open,
  title,
  onDismiss,
  children,
}: {
  open: boolean;
  title: string;
  onDismiss: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    titleId = useId();
  useEffect(() => {
    if (!open || !ref.current) return;
    const dialog = ref.current,
      previous = document.activeElement;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      className="portfolio-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onDismiss();
      }}
    >
      <div className="portfolio-dialog-heading">
        <h2 id={titleId}>{title}</h2>
        <button className="icon-button" aria-label="Đóng hộp danh mục" onClick={onDismiss}>
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
