import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({ className, label, labelledBy, onClose, returnFocus, initialFocus, children }) {
  const ref = useRef(null);
  const exitAnimation = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = returnFocus?.current || document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    initialFocus?.current?.focus({ preventScroll: true });
    // Keep the existing autofocus choices (input, close button, or safe reset choice).
    document.body.style.overflow = "hidden";
    return () => {
      exitAnimation.current?.cancel();
      dialog.close();
      document.body.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [initialFocus, returnFocus]);

  const dismiss = (afterClose) => {
    if (exitAnimation.current) return;
    const dialog = ref.current;
    const finish = typeof afterClose === "function" ? afterClose : onClose;
    if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !dialog.animate) {
      finish();
      return;
    }
    dialog.dataset.closing = "";
    exitAnimation.current = dialog.animate([
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(6px)" },
    ], { duration: 120, easing: "ease-in", fill: "forwards" });
    exitAnimation.current.onfinish = finish;
  };

  const handleKeys = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [...ref.current.querySelectorAll(
      "button:enabled, input:enabled, select:enabled, a[href], details > summary:first-of-type, [tabindex='0']",
    )]
      .filter(control => control.tabIndex >= 0 && control.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    const focused = document.activeElement;
    // A radio group is a single Tab stop even if focus moves between its choices.
    const atBoundary = (control) => focused === control || (
      control?.type === "radio" && focused?.type === "radio" && control.name
        && focused.name === control.name && focused.form === control.form
    );
    if (event.shiftKey && atBoundary(first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && atBoundary(last)) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <dialog ref={ref} className={className} aria-label={label} aria-labelledby={labelledBy}
      onKeyDown={handleKeys}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      {children(dismiss)}
    </dialog>,
    document.body
  );
}
