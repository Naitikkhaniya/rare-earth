import { useScrollDrift } from '../../lib/motion';
import { site } from '../../data/site';
import { Orbits } from '../Art';
import { Draw, Lines, Reveal } from '../Motion';

/** Section 08: the closing signature. The orbit turns only as the visitor scrolls. */
export default function Signature() {
  const orbit = useScrollDrift<HTMLDivElement>(40, 'turn');

  return (
    <section className="relative overflow-hidden text-center" aria-labelledby="signature-heading">
      <div className="shell relative py-[clamp(7rem,15vw,13rem)]">
        <div className="pointer-events-none absolute top-1/2 left-1/2 w-[min(94vw,40rem)] -translate-x-1/2 -translate-y-1/2">
          <div ref={orbit}>
            <Draw className="text-gold/45">
              <Orbits className="w-full" />
            </Draw>
          </div>
        </div>
        <Lines id="signature-heading" className="statement-title relative" lines={['Return to', <em key="m">what matters.</em>]} />
      </div>
      <div className="shell border-t border-gold/50 py-10 md:py-14">
        <Reveal>
          <p className="signature-mark" aria-label={site.name}>
            <span aria-hidden="true">Rare Earth Elements</span>
          </p>
          <p className="mt-5 font-display text-xl text-moss italic md:text-2xl">{site.philosophy}</p>
        </Reveal>
      </div>
    </section>
  );
}
