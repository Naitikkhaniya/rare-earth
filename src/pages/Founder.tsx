import { Link } from 'react-router-dom';
import { Lotus, Orbits } from '../components/Art';
import { Placeholder, Reveal } from '../components/Basics';
import { Lines, Unveil } from '../components/Motion';
import { ConsultationCta, FounderPortrait } from '../components/Sections';
import { founder } from '../data/founder';

const figures = [
  { src: '/images/founder-study.webp', alt: 'A botanical study table with petals, mortar and jars, demo imagery', ratio: 'aspect-4/3' },
  { src: '/images/philosophy.webp', alt: 'A lotus floating in a water bowl, demo imagery', ratio: 'aspect-4/5' },
  { src: '/images/elements.webp', alt: 'Stacked river stones and a leafy branch, demo imagery', ratio: 'aspect-4/5' },
  { src: '/images/ritual.webp', alt: 'A bowl of petals beside a bottle and dried flowers, demo imagery', ratio: 'aspect-4/5' },
];

export default function Founder() {
  return (
    <>
      <header className="shell grid items-center gap-12 pt-32 pb-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:pt-40">
        <div>
          <p className="eyebrow mb-6">Meet the Founder</p>
          <Lines as="h1" className="display-xl" lines={['The soul behind', <em key="b">the brand.</em>]} />
          <p className="mt-8 font-display text-4xl"><Placeholder>{founder.name}</Placeholder></p>
          <p className="mt-1 text-[0.6875rem] font-bold tracking-[0.2em] text-moss uppercase">{founder.role}</p>
          <p className="lede mt-6 max-w-lg"><Placeholder>{founder.introduction}</Placeholder></p>
          <p className="mt-6 max-w-lg border border-gold/60 bg-parchment px-4 py-3 text-sm">
            This page is a layout preview. The founder’s name, portrait and story will replace everything marked with a dotted
            underline.
          </p>
        </div>
        <FounderPortrait className="mx-auto w-full max-w-lg" />
      </header>

      {founder.chapters.map((chapter, i) => {
        const figure = figures[i % figures.length];
        const flip = i % 2 === 1;
        return (
          <section key={chapter.title} className={i % 2 ? 'bg-parchment' : ''}>
            <div className="section shell grid items-center gap-12 lg:grid-cols-12">
              <Reveal className={`lg:col-span-5 ${flip ? 'lg:order-2 lg:col-start-8' : ''}`}>
                <Unveil>
                  <img src={figure.src} alt={figure.alt} loading="lazy" className={`w-full object-cover ${figure.ratio}`} />
                </Unveil>
              </Reveal>
              <Reveal className={`lg:col-span-6 ${flip ? 'lg:col-start-1 lg:row-start-1' : 'lg:col-start-7'}`}>
                <p className="eyebrow mb-5">{chapter.eyebrow}</p>
                <Lines className="display-lg" lines={[chapter.title]} />
                <div className="mt-6 space-y-4 text-ink">
                  {chapter.paragraphs.map((p) => (
                    <p key={p}><Placeholder>{p}</Placeholder></p>
                  ))}
                </div>
              </Reveal>
            </div>
          </section>
        );
      })}

      <section className="on-dark relative overflow-hidden bg-mahogany text-ivory">
        <Orbits className="pointer-events-none absolute top-1/2 left-1/2 w-[46rem] max-w-none -translate-x-1/2 -translate-y-1/2 text-gold/25" />
        <Reveal className="section shell relative text-center">
          <Lotus className="mx-auto w-28 text-gold" />
          <blockquote className="mx-auto mt-8 max-w-3xl font-display text-3xl leading-snug italic md:text-5xl md:leading-tight">
            “<Placeholder>{founder.quote}</Placeholder>”
          </blockquote>
          <h2 className="mt-14 font-sans text-[0.6875rem] font-bold tracking-[0.26em] text-gold uppercase">Her vision for the brand</h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/85"><Placeholder>{founder.vision}</Placeholder></p>
          <Link to="/consultation" className="btn btn-light mt-10">Consult with the Founder</Link>
        </Reveal>
      </section>

      <ConsultationCta />
    </>
  );
}
