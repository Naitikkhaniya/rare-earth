import { useState, type FormEvent } from 'react';
import { ArrowLink, PageIntro, Placeholder } from '../components/Basics';
import { Field, Outcome, focusFirstError, type Errors } from '../components/Fields';
import { site } from '../data/site';
import { isEmail } from '../lib/enquiry';

const empty = { name: '', email: '', subject: '', message: '' };

function ContactForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const bind = (key: keyof typeof empty) => ({
    value: values[key],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      setErrors((x) => ({ ...x, [key]: undefined }));
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: Errors = {};
    if (values.name.trim().length < 2) found.name = 'Please enter your name.';
    if (!isEmail(values.email)) found.email = 'Please enter a complete email address, such as name@example.com.';
    if (values.message.trim().length < 10) found.message = 'Please write at least a sentence.';
    setErrors(found);
    if (Object.keys(found).length) focusFirstError(found, ['name', 'email', 'message']);
    else setSent(true);
  };

  if (sent) {
    const message = [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      values.subject.trim() && `Subject: ${values.subject.trim()}`,
      `Message: ${values.message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');
    return (
      <Outcome heading="Thank you for writing." subject={values.subject.trim() || 'Website enquiry'} message={message}>
        <button
          type="button"
          className="link-arrow mt-8 cursor-pointer"
          onClick={() => {
            setValues(empty);
            setSent(false);
          }}
        >
          Write another message
        </button>
      </Outcome>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Field id="name" label="Full name" error={errors.name}>
        {(a) => <input {...a} {...bind('name')} className="field" autoComplete="name" />}
      </Field>
      <Field id="email" label="Email address" error={errors.email}>
        {(a) => <input {...a} {...bind('email')} className="field" type="email" autoComplete="email" />}
      </Field>
      <Field id="subject" label="Subject" optional>
        {(a) => <input {...a} {...bind('subject')} className="field" />}
      </Field>
      <Field id="message" label="Message" error={errors.message}>
        {(a) => <textarea {...a} {...bind('message')} className="field" rows={6} />}
      </Field>
      <button type="submit" className="btn btn-primary w-full sm:w-auto">Send Message</button>
      <p className="text-xs text-ink">Preview only: nothing you type here is transmitted or stored.</p>
    </form>
  );
}

export default function Contact() {
  const { email, whatsapp, instagram } = site.contact;
  const rows = [
    ['Email', email && <a className="underline" href={`mailto:${email}`}>{email}</a>, '[Email address to be confirmed]'],
    ['WhatsApp', whatsapp && <a className="underline" href={`https://wa.me/${whatsapp}`}>+{whatsapp}</a>, '[WhatsApp number to be confirmed]'],
    ['Instagram', instagram && <a className="underline" href={instagram}>Follow us</a>, '[Instagram link to be confirmed]'],
    ['Telephone', '', '[Telephone number to be confirmed]'],
    ['Address', '', '[Business address to be confirmed]'],
  ] as const;

  return (
    <>
      <PageIntro eyebrow="Contact" title={['We would love', 'to hear from you.']}>
        Questions about the collection, an order enquiry or a word of hello.
      </PageIntro>
      <div className="shell grid gap-14 pb-24 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
        <div className="h-fit border border-gold/55 bg-parchment/60 p-5 sm:p-9">
          <ContactForm />
        </div>
        <div>
          <dl>
            {rows.map(([label, value, fallback]) => (
              <div key={label} className="border-t border-gold/45 py-5">
                <dt className="text-[0.625rem] font-bold tracking-[0.22em] text-moss uppercase">{label}</dt>
                <dd className="mt-1 font-display text-2xl">{value || <Placeholder>{fallback}</Placeholder>}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 bg-sage/30 p-7">
            <h2 className="text-3xl">Looking for guidance?</h2>
            <p className="mt-2 mb-4 text-sm">Speak with the founder about which rituals might suit you.</p>
            <ArrowLink to="/consultation">Consult with the Founder</ArrowLink>
          </div>
        </div>
      </div>
    </>
  );
}
