import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import type { CheckoutModalProps } from './CheckoutModal';
import { trapCheckoutTab } from '../lib/checkoutFocus';

const CheckoutContents = lazy(() =>
  import('./CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);

// Mount the modal boundary synchronously, even on the first (lazy) checkout.
export function CheckoutDialog(props: CheckoutModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    // showModal makes the rest of the document inert; close restores the opener.
    dialog.showModal();
    panelRef.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="ap-backdrop is-centered no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onKeyDown={trapCheckoutTab}
      onCancel={(event) => {
        event.preventDefault();
        props.onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) props.onClose();
      }}
    >
      <div className="ap-modal" ref={panelRef} tabIndex={-1}>
        <Suspense fallback={<p id="checkout-modal-title">Loading checkout…</p>}>
          <CheckoutContents {...props} />
        </Suspense>
      </div>
    </dialog>
  );
}
