import { useEffect, useRef, useState, type ReactNode } from 'react';
import { enquiryLinks } from '../lib/enquiry';

export type Errors = Record<string, string | undefined>;

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  hint?: string;
  children: (a11y: { id: string; name: string; 'aria-invalid': boolean; 'aria-describedby'?: string; 'aria-required': boolean }) => ReactNode;
}

const Requirement = ({ optional }: { optional?: boolean }) => <small>{optional ? 'Optional' : 'Required'}</small>;

export function Field({ id, label, error, optional, hint, children }: FieldProps) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        <Requirement optional={optional} />
      </label>
      {children({ id, name: id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, 'aria-required': !optional })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

export function ChoiceGroup({
  legend,
  name,
  type,
  options,
  selected,
  onToggle,
  error,
}: {
  legend: string;
  name: string;
  type: 'checkbox' | 'radio';
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
  error?: string;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="field-label w-full">
        {legend}
        <Requirement />
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option, i) => (
          <label key={option} className="chip">
            <input
              type={type}
              id={i === 0 ? name : undefined}
              name={name}
              value={option}
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
              aria-invalid={Boolean(error)}
            />
            {option}
          </label>
        ))}
      </div>
      {error && <p id={`${name}-error`} className="field-error">{error}</p>}
    </fieldset>
  );
}

/** Moves focus to the first invalid field, in the order given. */
export function focusFirstError(errors: Errors, order: string[]) {
  const first = order.find((key) => errors[key]);
  if (first) document.getElementById(first)?.focus();
}

/**
 * Shown after a valid submission. Without configured contact details it says
 * plainly that nothing was sent; with them it offers the send buttons.
 */
export function Outcome({
  subject,
  message,
  heading,
  headingId,
  children,
}: {
  subject: string;
  message: string;
  heading: string;
  headingId?: string;
  children?: ReactNode;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    // Much shorter than the form it replaces, so it can land behind the sticky header.
    const box = root.current;
    if (box && box.getBoundingClientRect().top < 112) box.scrollIntoView({ block: 'start' });
  }, []);
  const links = enquiryLinks(subject, message);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <div role="status" ref={root} className="scroll-mt-28">
      <svg className="h-14 w-14 text-olive" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <circle cx="28" cy="28" r="26" />
        <path d="m17 29 8 8 15-17" />
      </svg>
      <h2 id={headingId} className="display-md mt-5" tabIndex={-1} ref={title}>
        {heading}
      </h2>
      <p className="mt-3 border-l-2 border-gold pl-4 text-sm">
        {links.length
          ? 'Your message is ready. Choose how to send it.'
          : 'This is a design preview, so nothing has been sent or stored. Once the brand’s WhatsApp number and email are added, this step will pass your message on.'}
      </p>
      <pre className="mt-5 max-h-56 overflow-auto border border-gold/50 bg-parchment p-4 font-sans text-sm whitespace-pre-wrap">{message}</pre>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="btn btn-primary">{l.label}</a>
        ))}
        <button type="button" onClick={copy} className="btn btn-outline">
          {copied === 'done' ? 'Message copied' : 'Copy message'}
        </button>
        {copied === 'failed' && <p className="field-error">Copying is blocked here. Please select the text above.</p>}
      </div>
      {children}
    </div>
  );
}
