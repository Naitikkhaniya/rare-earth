import { Link } from 'react-router-dom';
import { products } from '../../data/products';
import { Arrow } from '../Art';
import { ProductCard } from '../Cards';
import { Lines, Reveal } from '../Motion';

const featured = products.filter((p) => p.featured).slice(0, 6);

/** Section 04: large objects, little text, a staggered middle column. */
export default function Objects() {
  return (
    <section className="border-t border-gold/35 bg-parchment py-[clamp(5rem,11vw,10rem)]" aria-labelledby="objects-heading">
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Lines id="objects-heading" className="display-xl" lines={['Objects of', <em key="o">Everyday Ritual.</em>]} />
          <Reveal>
            <p className="max-w-xs text-sm text-ink">
              A first selection. Every piece shown is a sample, awaiting the brand’s confirmed details.
            </p>
          </Reveal>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-3.5 gap-y-12 md:mt-20 md:gap-x-8 md:gap-y-16 lg:grid-cols-3 lg:gap-x-14 lg:pb-16">
          {featured.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={(i % 3) * 110} className={i % 3 === 1 ? 'lg:relative lg:top-16' : ''}>
              {/* The middle column is offset with `top`, leaving transform to the reveal. */}
              <ProductCard product={p} cta="Discover Product" />
            </Reveal>
          ))}
        </ul>

        <div className="mt-16 text-center">
          <Link to="/shop" className="btn btn-outline">
            View All Products <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
