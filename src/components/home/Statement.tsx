import { useScrollDrift } from '../../lib/motion';
import { Lotus } from '../Art';
import { ArrowLink } from '../Basics';
import { Draw, Lines, Reveal, Rule } from '../Motion';

/** Section 02: type and space only. */
export default function Statement() {
  const lotus = useScrollDrift<HTMLDivElement>(60, 'x');

  return (
    <section id="statement" className="shell scroll-mt-20 py-[clamp(7rem,17vw,15rem)]">
      <Lines
        className="statement-title statement-indent"
        lines={['Some things are not created.', <em key="found">They are rediscovered.</em>]}
      />
      <div className="mt-14 grid items-start gap-10 md:mt-20 md:grid-cols-12">
        <div className="hidden md:col-span-4 md:block">
          <div ref={lotus}>
            <Draw className="w-44 text-gold">
              <Lotus className="w-full" />
            </Draw>
          </div>
        </div>
        <div className="md:col-span-7 md:col-start-6 lg:col-span-5 lg:col-start-7">
          <Rule className="mb-8" />
          <Reveal>
            <p className="lede">
              Across nature, tradition and time, there is a quieter way of approaching beauty. Rare Earth Elements brings these
              worlds together through botanical skincare and thoughtful sensory rituals.
            </p>
          </Reveal>
          <Reveal delay={160}>
            <ArrowLink to="/about" className="mt-8">Explore Our Philosophy</ArrowLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
