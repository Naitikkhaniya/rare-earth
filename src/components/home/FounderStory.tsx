import { Link } from 'react-router-dom';
import { founder } from '../../data/founder';
import { Arrow } from '../Art';
import { Placeholder } from '../Basics';
import { Lines, Reveal, Rule, Unveil } from '../Motion';

/** Section 06: split composition. The portrait slot holds a still life until supplied. */
export default function FounderStory() {
  return (
    <section className="grid bg-sand/60 lg:grid-cols-2" aria-labelledby="founder-heading">
      <figure className="relative min-h-[26rem]">
        <Unveil className="absolute inset-0 [&>div]:h-full">
          <img
            src={founder.portrait}
            alt={founder.portraitIsPlaceholder ? 'A sunlit archway still life, standing in until the founder’s portrait is supplied' : `Portrait of ${founder.name}`}
            width={1200}
            height={1500}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </Unveil>
        {founder.portraitIsPlaceholder && <figcaption className="tag absolute bottom-4 left-4">Founder portrait to be supplied</figcaption>}
      </figure>

      <div className="px-5 py-20 md:px-14 lg:py-32 lg:pr-[clamp(3rem,7vw,8rem)] lg:pl-[clamp(3rem,6vw,7rem)]">
        <p className="eyebrow mb-8">The Founder</p>
        <Lines id="founder-heading" className="display-lg" lines={['Every story begins', <em key="b">with a belief.</em>]} />
        <Reveal delay={150}>
          <p className="lede mt-7 max-w-md">
            Behind Rare Earth Elements is a person, a philosophy and a reason for beginning. Meet the founder and discover what
            inspired the brand.
          </p>
        </Reveal>
        <Reveal delay={220}>
          <Rule className="my-9" />
          <p className="font-display text-3xl"><Placeholder>{founder.name}</Placeholder></p>
          <p className="mt-3 max-w-md text-sm text-ink"><Placeholder>{founder.introduction}</Placeholder></p>
          <dl className="mt-7 space-y-4">
            {founder.spotlight.map((row) => (
              <div key={row.label} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-5">
                <dt className="text-[0.625rem] leading-7 font-bold tracking-[0.2em] text-moss uppercase">{row.label}</dt>
                <dd className="text-sm text-ink"><Placeholder>{row.text}</Placeholder></dd>
              </div>
            ))}
          </dl>
          <Link to="/founder" className="btn btn-primary mt-10">
            Discover Her Story <Arrow />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
