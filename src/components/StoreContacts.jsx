import { useId, useState } from "react";
import { contacts, storeContactIds, storeCoverageNotice } from "../data/guide";
import { useLocalStorage } from "../hooks/useLocalStorage";

const phoneDigits = (value = "") => value.replace(/\D/g, "");
const phoneHref = (value = "") => `${value.trim().startsWith("+") ? "+" : ""}${phoneDigits(value)}`;

function legacyPhoneNumbers() {
  try {
    const saved = window.localStorage.getItem("kayla-guide-contact-numbers");
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function normalizeNumbers(value) {
  return Object.fromEntries(Object.entries(value || {}).filter(([, number]) => typeof number === "string"));
}

export default function StoreContacts({ ids = storeContactIds, label }) {
  const phoneInputId = useId();
  const [phoneNumbers, setPhoneNumbers] = useLocalStorage("before-rush-contact-numbers", legacyPhoneNumbers, normalizeNumbers);
  const [editingId, setEditingId] = useState(null);
  const [draftNumber, setDraftNumber] = useState("");
  const taskContacts = ids.map(id => [id, contacts[id]]);

  const startEditing = (id) => {
    setDraftNumber(phoneNumbers?.[id] || "");
    setEditingId(id);
  };

  const saveNumber = (event, id) => {
    event.preventDefault();
    if (phoneDigits(draftNumber).length < 7) return;
    setPhoneNumbers((current) => ({ ...(current || {}), [id]: draftNumber.trim() }));
    setEditingId(null);
  };

  const removeNumber = (id) => {
    setPhoneNumbers((current) => {
      const next = { ...(current || {}) };
      delete next[id];
      return next;
    });
    setEditingId(null);
    setDraftNumber("");
  };

  if (!taskContacts.length) return null;
  return (
    <section className="contacts">
      {label && <small>{label}</small>}
      <p className="contacts__coverage">{storeCoverageNotice}</p>
      <div>
        {taskContacts.map(([id, contact]) => {
          if (!contact.text) return (
            <div className="contact-role" key={id}>
              <b>{contact.name}</b><span>{contact.role}</span>
            </div>
          );
          return (
            <details key={id}>
              <summary>{contact.name}</summary>
              <section>
                <b>{contact.role}</b><p>{contact.text}</p>
                {id === "jamo" && (
                  <div className="contact-phone">
                    {phoneNumbers?.[id] && editingId !== id && (
                      <>
                        <a className="contact-call" href={`tel:${phoneHref(phoneNumbers[id])}`}>
                          <span>Call {contact.name}</span><small>{phoneNumbers[id]}</small>
                        </a>
                        <button type="button" className="contact-edit" onClick={() => startEditing(id)}>Change number</button>
                      </>
                    )}

                    {!phoneNumbers?.[id] && editingId !== id && (
                      <button type="button" className="contact-add" onClick={() => startEditing(id)}>Add {contact.name}&apos;s number</button>
                    )}

                    {editingId === id && (
                      <form onSubmit={(event) => saveNumber(event, id)}>
                        <label htmlFor={phoneInputId}>{phoneNumbers?.[id] ? `Change ${contact.name}’s number` : `Add ${contact.name}’s number`}</label>
                        <input id={phoneInputId} type="tel" inputMode="tel" autoComplete="tel" placeholder="(555) 555-0123" value={draftNumber} onChange={(event) => setDraftNumber(event.target.value)} autoFocus />
                        <div>
                          <button type="submit" disabled={phoneDigits(draftNumber).length < 7}>Save number</button>
                          <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
                          {phoneNumbers?.[id] && <button type="button" className="contact-remove" onClick={() => removeNumber(id)}>Remove</button>}
                        </div>
                        <small>Saved only on this device. It is not added to the public app code.</small>
                      </form>
                    )}
                  </div>
                )}
              </section>
            </details>
          );
        })}
      </div>
    </section>
  );
}
