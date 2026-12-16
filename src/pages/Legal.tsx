/**
 * Policy layouts only. No timelines, refund conditions or legal commitments are
 * written here: the brand supplies the approved wording for each section.
 */
import { Link } from 'react-router-dom';
import { PageIntro, Placeholder } from '../components/Basics';

interface Policy {
  title: string;
  intro: string;
  sections: [heading: string, needed: string][];
}

const policies = {
  shipping: {
    title: 'Shipping & Returns',
    intro: 'How orders will travel to you, and what happens if something is not right.',
    sections: [
      ['Where we deliver', 'The regions and countries the brand ships to.'],
      ['Dispatch and delivery', 'Confirmed processing and delivery times.'],
      ['Shipping charges', 'Rates and any free-shipping threshold.'],
      ['Returns and exchanges', 'Which products can be returned, within what period and in what condition.'],
      ['Refunds', 'How and when refunds are issued.'],
      ['Damaged or incorrect items', 'What to send us and how the brand will respond.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'What information the brand collects, why, and the choices you have.',
    sections: [
      ['Who we are', 'The legal entity responsible for this website and its contact details.'],
      ['Information we collect', 'The data gathered through enquiry forms and, later, orders.'],
      ['How information is used', 'The purposes for which the data is processed.'],
      ['Sharing and service providers', 'Third parties such as messaging, payment and delivery services.'],
      ['Cookies and analytics', 'Which cookies or tracking tools are used, if any.'],
      ['Retention and security', 'How long data is kept and how it is protected.'],
      ['Your choices and rights', 'How to access, correct or delete your information.'],
    ],
  },
  terms: {
    title: 'Terms of Service',
    intro: 'The terms that will apply to using this website and buying from the brand.',
    sections: [
      ['About these terms', 'Acceptance of terms and the legal entity offering the service.'],
      ['Products and information', 'How product descriptions, availability and suitability are to be understood.'],
      ['Pricing and payment', 'Currency, taxes and accepted payment methods.'],
      ['Orders and cancellation', 'How orders are accepted, changed or cancelled.'],
      ['Intellectual property', 'Ownership of the site’s content, names and imagery.'],
      ['Liability', 'Limits of liability as advised by the brand’s legal counsel.'],
      ['Governing law and contact', 'Jurisdiction and how to raise a concern.'],
    ],
  },
} satisfies Record<string, Policy>;

const anchor = (heading: string) => heading.toLowerCase().replace(/[^a-z]+/g, '-');

export default function Legal({ policy }: { policy: keyof typeof policies }) {
  const { title, intro, sections } = policies[policy];
  return (
    <>
      <PageIntro eyebrow="Customer information" title={title}>{intro}</PageIntro>
      <div className="shell grid gap-12 pb-24 lg:grid-cols-[16rem_1fr] lg:gap-20">
        <nav aria-label="On this page" className="h-fit lg:sticky lg:top-28">
          <p className="mb-3 text-[0.625rem] font-bold tracking-[0.22em] text-moss uppercase">On this page</p>
          <ul className="space-y-2 border-l border-gold/60 pl-4 text-sm">
            {sections.map(([heading]) => (
              <li key={heading}>
                <a href={`#${anchor(heading)}`} className="underline-hover">{heading}</a>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-2xl">
          <p className="border border-gold bg-parchment px-5 py-4 text-sm">
            <strong>Placeholder page.</strong> The approved policy has not yet been supplied. Nothing below is a commitment or
            legal advice.
          </p>
          {sections.map(([heading, needed], i) => (
            <section key={heading} id={anchor(heading)} className="scroll-mt-28 border-b border-gold/35 py-9">
              <h2 className="text-3xl">{i + 1}. {heading}</h2>
              <p className="mt-3 text-ink"><Placeholder>[To be supplied: {needed}]</Placeholder></p>
            </section>
          ))}
          <p className="mt-9 text-sm">
            Questions in the meantime? <Link to="/contact" className="underline">Contact us</Link>.
          </p>
        </article>
      </div>
    </>
  );
}
