import { Link } from 'react-router-dom';
import { Arrow } from '../Art';
import { Lines, Reveal, Unveil } from '../Motion';

/** Section 07: the invitation to ask, set on mahogany. */
export default function Discovery() {
  return (
    <section className="on-dark bg-mahogany text-ivory" aria-labelledby="discovery-heading">
      <div className="shell grid items-center gap-14 py-[clamp(5rem,11vw,10rem)] lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Lines
            id="discovery-heading"
            className="display-xl"
            lines={['Not every ritual', <em key="k" className="text-blush">begins with knowing.</em>]}
          />
          <Reveal delay={200}>
            <p className="mt-9 max-w-md text-lg leading-relaxed text-ivory/85">
              Sometimes, it begins with a question. Explore our collections and connect with the founder to discover where your
              journey might begin.
            </p>
          </Reveal>
          <Reveal delay={320}>
            <Link to="/consultation" className="btn btn-light mt-11">
              Begin a Conversation <Arrow />
            </Link>
          </Reveal>
        </div>
        <Unveil className="lg:col-span-4 lg:col-start-9">
          <img
            src="/images/conversation.webp"
            alt="A lit brass lamp beside a bowl of petals and dried flowers, demo imagery"
            width={1200}
            height={1500}
            loading="lazy"
            className="arch mx-auto aspect-4/5 w-full max-w-md object-cover"
          />
        </Unveil>
      </div>
    </section>
  );
}
