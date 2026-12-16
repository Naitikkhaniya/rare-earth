import { Link } from 'react-router-dom';
import { Lotus, Moon, Orbits, Saturn, Sun } from '../components/Art';
import { PageIntro, Placeholder, Reveal } from '../components/Basics';
import { Lines, Rule, Unveil } from '../components/Motion';
import { ClosingCta, Values } from '../components/Sections';

const celestial = [
  { name: 'Sun', sanskrit: 'Surya', text: 'Warmth, brightness and the start of the day.', Icon: Sun },
  { name: 'Moon', sanskrit: 'Chandra', text: 'Coolness, reflection and the quiet of night.', Icon: Moon },
  { name: 'Saturn', sanskrit: 'Shani', text: 'Patience, structure and the value of slowing down.', Icon: Saturn },
];

const approach = [
  ['Listen first', 'Begin with the person and the moment they want to make, not with a shelf of products.'],
  ['Keep it sensory', 'Let fragrance, texture and atmosphere lead the experience.'],
  ['Make it a ritual', 'Suggest something that can be returned to, simply and without hurry.'],
];

export default function About() {
  return (
    <>
      <PageIntro eyebrow="About Us" title={['Rooted in Vedic Wisdom.', 'Born of the Earth.']}>
        A homegrown Ayurvedic skincare and fragrance house, built around botanicals, ritual and the symbolism of the cosmos.
      </PageIntro>

      <Reveal className="shell">
        <img
          src="/images/about.webp"
          alt="A lotus inside a gold ring surrounded by herbs, stones and bowls, demo imagery"
          width={1500}
          height={1100}
          className="aspect-4/3 w-full object-cover md:aspect-21/10"
        />
      </Reveal>

      <div className="shell pt-20">
        <Rule />
      </div>

      <section className="section shell grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow mb-5">Background</p>
          <Lines className="display-lg" lines={['A brand grown', 'at home.']} />
        </Reveal>
        <Reveal className="space-y-5" delay={100}>
          <p className="lede">
            Rare Earth Elements is a homegrown brand whose world holds chakra and wellness oils, planetary body washes, temple
            fragrances, diffusers and detox kits. It sees each of them as more than a product: a way into a small, personal
            ritual.
          </p>
          <p className="text-ink">
            <Placeholder>[Brand history: when and where the brand began, and how it has grown. To be supplied.]</Placeholder>
          </p>
        </Reveal>
      </section>

      <section className="bg-parchment">
        <div className="section shell grid items-center gap-12 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <Unveil><img
              src="/images/elements.webp"
              alt="Stacked river stones, a leafy branch and a clay bowl in soft sunlight, demo imagery"
              width={1200}
              height={1500}
              loading="lazy"
              className="arch mx-auto aspect-4/5 w-full max-w-md object-cover"
            /></Unveil>
          </Reveal>
          <Reveal>
            <p className="eyebrow mb-5">Philosophy</p>
            <Lines className="display-lg" lines={['Where ancient wisdom', <em key="w">meets the art of living.</em>]} />
            <p className="lede mt-6">
              Vedic thought pays close attention to rhythm: of the day, of the seasons, of the sky. We borrow that attention.
              The aim is not to do more, but to do one small thing with care.
            </p>
            <Lotus className="mt-10 w-36 text-gold" />
          </Reveal>
        </div>
      </section>

      <section className="section relative overflow-hidden">
        <Orbits className="pointer-events-none absolute -top-40 -right-40 w-[34rem] text-gold/30" />
        <div className="shell relative">
          <Reveal className="max-w-2xl">
            <p className="eyebrow mb-5">Inspiration</p>
            <Lines className="display-lg" lines={['The sky as a', <em key="s">language of moods.</em>]} />
            <p className="lede mt-5">
              Planetary and chakra symbolism give each collection its character and colour. They are offered as inspiration and
              tradition, not as a promise of any particular effect.
            </p>
          </Reveal>
          <ul className="mt-14 grid gap-px border border-gold/45 bg-gold/45 md:grid-cols-3">
            {celestial.map(({ name, sanskrit, text, Icon }) => (
              <li key={name} className="bg-ivory p-9">
                <Icon className="h-14 w-14 text-gold" />
                <h3 className="mt-6 text-3xl">{name} <span className="text-moss italic">· {sanskrit}</span></h3>
                <p className="mt-3 text-sm text-ink">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-gold/35">
        <div className="section shell grid gap-14 lg:grid-cols-[1.3fr_1fr] lg:gap-24">
          <div>
            <p className="eyebrow mb-8">Our Approach</p>
            <ol>
              {approach.map(([title, text], i) => (
                <Reveal as="li" key={title} delay={i * 80} className="grid grid-cols-[3.5rem_1fr] border-t border-gold/45 py-7">
                  <span className="font-display text-4xl leading-none text-moss">{i + 1}</span>
                  <div>
                    <h3 className="text-3xl">{title}</h3>
                    <p className="mt-2 text-ink">{text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
            <p className="text-sm text-ink">
              <Placeholder>[Sourcing, formulation and making practices: to be confirmed by the brand before publication.]</Placeholder>
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/founder" className="btn btn-primary">Meet the Founder</Link>
              <Link to="/shop" className="btn btn-outline">Explore the Collection</Link>
            </div>
          </div>
          <Reveal>
            <Unveil><img
              src="/images/ritual.webp"
              alt="A bowl of petals with a bottle and dried flowers against sage, demo imagery"
              width={1200}
              height={1500}
              loading="lazy"
              className="aspect-4/5 w-full object-cover"
            /></Unveil>
          </Reveal>
        </div>
      </section>

      <section className="shell pb-24">
        <Values />
      </section>
      <ClosingCta />
    </>
  );
}
