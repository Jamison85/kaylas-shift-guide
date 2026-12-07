import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({ className, label, labelledBy, onClose, returnFocus, children }) {
  const ref = useRef(null);
  const exitAnimation = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = returnFocus?.current || document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    // Keep the existing autofocus choices (input, close button, or safe reset choice).
    document.body.style.overflow = "hidden";
    return () => {
      exitAnimation.current?.cancel();
      dialog.close();
      document.body.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [returnFocus]);

  const dismiss = () => {
    if (exitAnimation.current) return;
    const dialog = ref.current;
    if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !dialog.animate) {
      onClose();
      return;
    }
    dialog.dataset.closing = "";
    exitAnimation.current = dialog.animate([
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(6px)" },
    ], { duration: 120, easing: "ease-in", fill: "forwards" });
    exitAnimation.current.onfinish = onClose;
  };

  const handleKeys = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = ref.current.querySelectorAll("button:enabled, input:enabled, select:enabled, a[href]");
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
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
