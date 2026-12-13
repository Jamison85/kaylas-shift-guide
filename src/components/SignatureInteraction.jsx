import { useId, useRef } from "react";
import Modal from "./Modal";
import { DispatchLabel } from "./TillWorld";
import manifold from "../till/art/dispatch-manifold.webp";
import port from "../till/art/dispatch-port.webp";
import "./decision-modal.css";
import "./signature-interaction.css";
import "./dispatch-plate.css";

const categoryEmblems = {
  "Front End": "clock",
  "2593 Task List": "clipboard",
  "Cash / Safe": "safe",
  "After Bookwork": "crate",
  Lottery: "ticket",
};

export function OperationalEmblem({ kind = "clipboard" }) {
  return (
    <span className="decision-emblem" data-kind={kind} aria-hidden="true">
      <span className="decision-emblem__orbit" />
      <span className="decision-emblem__orbit decision-emblem__orbit--wide" />
      <span className="decision-emblem__object">
        <span className="decision-emblem__face" />
        <span className="decision-emblem__detail" />
      </span>
      <span className="decision-emblem__seal"><i className="decision-check" /></span>
    </span>
  );
}

export function SignatureDialog({ label, title, emblem, onDismiss, returnFocus, description,
  closeLabel = "Close decision", initialFocus, dispatch = false,
  children, actions }) {
  const id = useId();
  const heading = <h2 id={id}>{title}</h2>;
  return (
    <Modal className={`decision-modal${dispatch ? " decision-modal--dispatch" : ""}`} labelledBy={id} onClose={onDismiss}
      returnFocus={returnFocus} initialFocus={initialFocus}>
      {dismiss => (
        <div className="decision-modal__body">
          <button type="button" className="decision-modal__close" aria-label={closeLabel} onClick={dismiss}
            autoFocus={!initialFocus}>
            <span aria-hidden="true">×</span>
          </button>
          <div className="decision-modal__scroll">
            {dispatch ? (
              <>
                <header className="dispatch-cap">
                  <div className="dispatch-cap__emblem" aria-hidden="true">
                    <img className="dispatch-cap__manifold" src={manifold} alt="" width="960" height="210" onError={event => { event.currentTarget.hidden = true; }} />
                    <img className="dispatch-cap__port" src={port} alt="" width="300" height="231" onError={event => { event.currentTarget.hidden = true; }} />
                    {emblem}
                  </div>
                  <DispatchLabel className="decision-modal__label">Till Communications · Dispatch</DispatchLabel>
                </header>
                <div className="dispatch-paper">
                  {label && <p className="dispatch-paper__category">{label}</p>}
                  {heading}
                  {description && <p className="dispatch-paper__description">{description}</p>}
                  {children}
                </div>
              </>
            ) : (
              <>
                <header className="decision-modal__header">
                  {emblem}
                  {label && <DispatchLabel className="decision-modal__label">Dispatch · {label}</DispatchLabel>}
                  {heading}
                </header>
                {description && <p className="signature-dialog__description">{description}</p>}
                {children}
              </>
            )}
          </div>
          <footer className="decision-modal__footer">{actions(dismiss)}</footer>
        </div>
      )}
    </Modal>
  );
}

export function SignatureNotice({ tone, emblem, label, title, headingAs: Heading = "h3", children, actions, className = "" }) {
  return (
    <section className={`signature-notice ${className}`} data-tone={tone}>
      {emblem && <span className="signature-emblem-slot"><OperationalEmblem kind={emblem} /></span>}
      <div className="signature-notice__copy">
        {label && <small>{label}</small>}
        {title && <Heading>{title}</Heading>}
        {children}
        {actions}
      </div>
    </section>
  );
}

export function FieldNote({ category, title, children }) {
  return (
    <details className="till-field-note">
      <summary>
        <span className="signature-emblem-slot"><OperationalEmblem kind={categoryEmblems[category]} /></span>
        <span><strong>Till’s field notes</strong>{title && <small>{title}</small>}</span>
        <span className="till-field-note__crease" aria-hidden="true" />
      </summary>
      <p>{children}</p>
      <small className="till-field-note__archive">Till’s archives</small>
    </details>
  );
}

export function ConfirmInteraction({ title, description, cancelLabel, confirmLabel, onConfirm, ...dialog }) {
  const cancel = useRef(null);
  return (
    <SignatureDialog {...dialog} title={title} description={description} closeLabel="Close confirmation" initialFocus={cancel}
      actions={dismiss => (
        <div className="signature-confirm__actions">
          <button type="button" className="decision-modal__continue" onClick={dismiss} ref={cancel}>{cancelLabel}</button>
          <button type="button" className="signature-confirm__destructive" onClick={() => dismiss(onConfirm)}>{confirmLabel}</button>
        </div>
      )} />
  );
}
