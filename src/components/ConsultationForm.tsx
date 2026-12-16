import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { categories } from '../data/categories';
import { isEmail, isPhone } from '../lib/enquiry';
import { ChoiceGroup, Field, Outcome, focusFirstError, type Errors } from './Fields';

const UNSURE = 'Not sure yet';
const interestOptions = [...categories.map((c) => c.name), UNSURE];
const ORDER = ['fullName', 'email', 'whatsapp', 'interests', 'ritual', 'message', 'contact'];

export default function ConsultationForm({ initialInterest, product }: { initialInterest?: string; product?: string }) {
  const empty = {
    fullName: '',
    email: '',
    whatsapp: '',
    ritual: '',
    preferences: '',
    message: product ? `I would like to know more about ${product}.` : '',
    contact: 'Email',
  };
  const [values, setValues] = useState(empty);
  const [interests, setInterests] = useState<string[]>(initialInterest ? [initialInterest] : []);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const needsWhatsApp = values.contact === 'WhatsApp';

  const set = (key: keyof typeof empty, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, ...(key === 'contact' ? { whatsapp: undefined } : {}) }));
  };
  const bind = (key: keyof typeof empty) => ({
    value: values[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
  });

  const toggleInterest = (option: string) => {
    setErrors((e) => ({ ...e, interests: undefined }));
    setInterests((list) => {
      if (list.includes(option)) return list.filter((x) => x !== option);
      // "Not sure yet" stands on its own.
      return option === UNSURE ? [UNSURE] : [...list.filter((x) => x !== UNSURE), option];
    });
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (values.fullName.trim().length < 2) e.fullName = 'Please enter your full name.';
    if (!values.email.trim()) e.email = 'Please enter your email address.';
    else if (!isEmail(values.email)) e.email = 'That email address looks incomplete. For example: name@example.com';
    if (needsWhatsApp && !values.whatsapp.trim()) e.whatsapp = 'Add your WhatsApp number, or choose Email as your preferred contact method.';
    else if (values.whatsapp.trim() && !isPhone(values.whatsapp)) e.whatsapp = 'Please enter 10 to 15 digits, with your country code if outside India.';
    if (!interests.length) e.interests = 'Choose at least one, or “Not sure yet”.';
    if (!values.ritual.trim()) e.ritual = 'A few words are enough, for example “a calm evening routine”.';
    if (values.message.trim().length < 10) e.message = 'Please write at least a sentence so the founder can help.';
    return e;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) focusFirstError(found, ORDER);
    else setSent(true);
  };

  if (sent) {
    const message = [
      `Name: ${values.fullName.trim()}`,
      `Email: ${values.email.trim()}`,
      values.whatsapp.trim() && `WhatsApp: ${values.whatsapp.trim()}`,
      `Interested in: ${interests.join(', ')}`,
      `Ritual or experience: ${values.ritual.trim()}`,
      values.preferences.trim() && `Preferences: ${values.preferences.trim()}`,
      `Message: ${values.message.trim()}`,
      `Preferred contact: ${values.contact}`,
    ]
      .filter(Boolean)
      .join('\n');

    return (
      <Outcome heading={`Thank you, ${values.fullName.trim().split(/\s+/)[0]}.`} subject="Consultation request" message={message}>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-gold/45 pt-6">
          <Link to="/shop" className="link-arrow">Explore the collection</Link>
          <button type="button" className="link-arrow cursor-pointer" onClick={() => setSent(false)}>Edit my answers</button>
          <button
            type="button"
            className="link-arrow cursor-pointer"
            onClick={() => {
              setValues({ ...empty, message: '' });
              setInterests([]);
              setSent(false);
            }}
          >
            Start again
          </button>
        </div>
      </Outcome>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-7">
      <div className="grid gap-7 md:grid-cols-2">
        <Field id="fullName" label="Full name" error={errors.fullName}>
          {(a) => <input {...a} {...bind('fullName')} className="field" autoComplete="name" />}
        </Field>
        <Field id="email" label="Email address" error={errors.email}>
          {(a) => <input {...a} {...bind('email')} className="field" type="email" autoComplete="email" inputMode="email" />}
        </Field>
      </div>
      <Field id="whatsapp" label="WhatsApp number" optional={!needsWhatsApp} error={errors.whatsapp}>
        {(a) => <input {...a} {...bind('whatsapp')} className="field" type="tel" autoComplete="tel" inputMode="tel" placeholder="+91" />}
      </Field>
      <ChoiceGroup legend="What are you interested in?" name="interests" type="checkbox" options={interestOptions} selected={interests} onToggle={toggleInterest} error={errors.interests} />
      <Field id="ritual" label="What kind of ritual or sensory experience are you exploring?" error={errors.ritual}>
        {(a) => <input {...a} {...bind('ritual')} className="field" placeholder="A calm evening routine, a fragrance for the home…" />}
      </Field>
      <Field
        id="preferences"
        label="Skin or personal care preferences"
        optional
        hint="Likes, dislikes or textures you enjoy. Please do not include medical details."
      >
        {(a) => <textarea {...a} {...bind('preferences')} className="field" rows={2} />}
      </Field>
      <Field id="message" label="Your message or question" error={errors.message}>
        {(a) => <textarea {...a} {...bind('message')} className="field" rows={5} />}
      </Field>
      <ChoiceGroup legend="Preferred contact method" name="contact" type="radio" options={['WhatsApp', 'Email']} selected={[values.contact]} onToggle={(v) => set('contact', v)} />
      <div className="border-t border-gold/45 pt-7">
        {Object.values(errors).some(Boolean) && (
          <p role="alert" className="field-error mb-4">Please check the highlighted fields above.</p>
        )}
        <button type="submit" className="btn btn-primary w-full sm:w-auto">Connect With the Founder</button>
        <p className="mt-4 text-xs text-ink">
          Preview only: your details stay in this browser tab. See our <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    </form>
  );
}
