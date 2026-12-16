import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../data/products';
import { Field, Outcome } from './Fields';

export default function EnquiryDialog({ product, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setMessage(null);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const prepare = (event: FormEvent) => {
    event.preventDefault();
    setMessage(
      [`Hello, I would like to enquire about ${product.name}.`, note.trim(), name.trim() && `From: ${name.trim()}`]
        .filter(Boolean)
        .join('\n\n'),
    );
  };

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="enquiry-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="relative p-6 sm:p-9">
        <button type="button" onClick={onClose} aria-label="Close enquiry" className="absolute top-3 right-3 grid h-11 w-11 cursor-pointer place-items-center">
          <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M3 3l14 14M17 3 3 17" />
          </svg>
        </button>
        {message ? (
          <>
            <Outcome headingId="enquiry-title" heading="Your enquiry is prepared." subject={`Enquiry: ${product.name}`} message={message} />
            <button type="button" onClick={onClose} className="link-arrow mt-7 cursor-pointer">Back to the product</button>
          </>
        ) : (
          <form onSubmit={prepare} className="space-y-6">
            <div className="pr-8">
              <p className="eyebrow mb-3">Product enquiry</p>
              <h2 id="enquiry-title" className="display-md">{product.name}</h2>
              <p className="mt-2 text-sm text-ink">Ask about ingredients, availability, price or how it fits your ritual.</p>
            </div>
            <Field id="enquiry-name" label="Your name" optional>
              {(a) => <input {...a} className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
            </Field>
            <Field id="enquiry-note" label="Your question" optional>
              {(a) => <textarea {...a} className="field" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />}
            </Field>
            <button type="submit" className="btn btn-primary w-full">Prepare Enquiry</button>
            <p className="text-center text-sm">
              Would you rather be guided?{' '}
              <Link to={`/consultation?product=${product.slug}`} className="underline">Consult with the founder</Link>
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}
