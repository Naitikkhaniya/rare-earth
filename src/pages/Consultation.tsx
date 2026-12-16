import { useSearchParams } from 'react-router-dom';
import { Lotus } from '../components/Art';
import { PageIntro, Placeholder } from '../components/Basics';
import ConsultationForm from '../components/ConsultationForm';
import { getCategory } from '../data/categories';
import { founder } from '../data/founder';
import { getProduct } from '../data/products';

const steps = [
  ['Share', 'Tell us what draws you in. There are no wrong answers.'],
  ['Converse', 'The founder reads your note and replies by WhatsApp or email.'],
  ['Explore', 'Discover the oils, blends and rituals that suit your preferences.'],
];

export default function Consultation() {
  const [params] = useSearchParams();
  const product = getProduct(params.get('product') ?? undefined);
  const interest = getCategory(product?.category ?? params.get('interest'))?.name;

  return (
    <>
      <PageIntro eyebrow="Not Sure Where to Start? Connect with the Founder." title={['Your Journey Begins', 'With a Conversation.']}>
        Tell us a little about your preferences and the rituals you’re curious about. The founder will help you explore the
        collection.
      </PageIntro>

      <div className="shell grid gap-12 pb-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <aside className="order-2 lg:order-1">
          <div className="lg:sticky lg:top-28">
            <img
              src="/images/ritual.webp"
              alt="A bowl of petals with a bottle and dried flowers against sage, demo imagery"
              width={1200}
              height={1500}
              loading="lazy"
              className="arch hidden aspect-4/5 w-full object-cover lg:block"
            />
            <ol className="lg:mt-8">
              {steps.map(([title, text], i) => (
                <li key={title} className="flex gap-5 border-t border-gold/45 py-5">
                  <span className="font-display text-3xl leading-none text-moss">{i + 1}</span>
                  <div>
                    <h2 className="text-2xl">{title}</h2>
                    <p className="text-sm text-ink">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="flex items-center gap-4 border-t border-gold/45 pt-5 text-sm">
              <Lotus className="w-16 shrink-0 text-gold" />
              <span>
                Your guide: <Placeholder>{founder.name}</Placeholder>. This is a conversation about rituals and preferences, not
                medical advice.
              </span>
            </p>
          </div>
        </aside>

        <div className="order-1 h-fit border border-gold/55 bg-parchment/60 p-5 sm:p-9 lg:order-2">
          <ConsultationForm key={params.toString()} initialInterest={interest} product={product?.name} />
        </div>
      </div>
    </>
  );
}
