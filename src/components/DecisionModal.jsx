import { useId, useState } from "react";
import { SignatureDialog } from "./SignatureInteraction";

export default function DecisionModal({ label, question, emblem, options, value, onContinue, onDismiss, returnFocus }) {
  const id = useId();
  const [draft, setDraft] = useState(value ?? null);
  const selected = options.find(option => option.value === draft);

  const choose = (answer) => {
    setDraft(answer);
    if (window.matchMedia("(pointer: coarse) and (prefers-reduced-motion: no-preference)").matches
      && navigator.userActivation?.isActive) navigator.vibrate?.(9);
  };

  return (
    <SignatureDialog dispatch label={label} title={question} emblem={emblem} onDismiss={onDismiss} returnFocus={returnFocus}
      actions={dismiss => (
        <button type="button" className="decision-modal__continue" disabled={!selected}
          onClick={() => dismiss(() => onContinue(selected.value))}>
          Continue <span aria-hidden="true">→</span>
        </button>
      )}>
      <fieldset className="decision-modal__options">
        <legend className="visually-hidden">Choose an answer</legend>
        {options.map(option => (
          <label className="decision-option" key={option.value}>
            <input type="radio" className="visually-hidden" name={id} value={option.value}
              checked={draft === option.value} onChange={() => choose(option.value)} />
            <span className="decision-option__indicator" aria-hidden="true" />
            <span className="decision-option__icon" aria-hidden="true">{option.icon}</span>
            <strong>{option.label}</strong>
            {option.description && <small>{option.description}</small>}
          </label>
        ))}
      </fieldset>

      <div className="decision-modal__guidance-live" aria-live="polite" aria-atomic="false">
        {selected?.guidance && (
          <section className="decision-guidance" key={selected.value}>
            <h3>{selected.guidance.title}</h3>
            {selected.guidance.text && <p>{selected.guidance.text}</p>}
            {selected.guidance.steps?.length > 0 && (
              <ol>{selected.guidance.steps.map(step => <li key={step}>{step}</li>)}</ol>
            )}
          </section>
        )}
      </div>
    </SignatureDialog>
  );
}
