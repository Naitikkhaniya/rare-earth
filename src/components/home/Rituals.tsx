import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { categories, type Category, type CategoryId } from '../../data/categories';
import { products } from '../../data/products';
import { Arrow, Moon, Saturn, Sun } from '../Art';
import { Lines, Reveal, Rule, Unveil } from '../Motion';

/** Section 03: five plates, each composed differently. */

const count = (id: CategoryId) => products.filter((p) => p.category === id).length;

function Photo({ category, ratio, className = '' }: { category: Category; ratio: string; className?: string }) {
  return (
    <Unveil className={className}>
      <div className={`overflow-hidden ${ratio}`}>
        <img src={category.image} alt={category.alt} loading="lazy" className="plate-photo h-full w-full object-cover" />
      </div>
    </Unveil>
  );
}

function Caption({
  category,
  number,
  accent,
  children,
}: {
  category: Category;
  number: string;
  accent: string;
  children?: ReactNode;
}) {
  return (
    <Reveal delay={120}>
      <p className="plate-number" aria-hidden="true">{number}</p>
      <span className="mt-4 mb-5 block h-px w-12" style={{ background: accent }} />
      <h3 className="display-md">
        <Link to={`/shop?category=${category.id}`} className="relative z-20">
          {category.name}
        </Link>
      </h3>
      <p className="mt-3 max-w-xs text-sm opacity-85">{category.line}</p>
      {children}
      <span className="link-arrow mt-6" aria-hidden="true">
        Explore {count(category.id)} sample pieces <Arrow />
      </span>
    </Reveal>
  );
}

/** Pointer target covering the whole plate; keyboard users use the title link. */
const Cover = ({ category }: { category: Category }) => (
  <Link to={`/shop?category=${category.id}`} className="absolute inset-0 z-10" tabIndex={-1} aria-hidden="true" />
);

const chakraColours = ['#9E3B2E', '#C4682B', '#B98A1E', '#65734A', '#4E7C93', '#4A4D80', '#76588C'];

export default function Rituals() {
  const [chakra, planetary, temple, diffusers, detox] = categories;

  return (
    <section aria-labelledby="rituals-heading">
      <div className="shell pb-16 md:pb-24">
        <Rule className="mb-12" />
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <Lines id="rituals-heading" className="display-xl" lines={['Explore', <em key="r">the Rituals</em>]} />
          <Reveal>
            <p className="lede max-w-sm">Five ways in: through oil, water, scent, air and a gathered set.</p>
          </Reveal>
        </div>
      </div>

      {/* 01 */}
      <article className="shell group relative grid gap-7 md:grid-cols-12 md:items-end">
        <Cover category={chakra} />
        <Photo category={chakra} ratio="aspect-4/5" className="md:col-span-6" />
        <div className="md:col-span-4 md:col-start-8 md:pb-10">
          <Caption category={chakra} number="01" accent="#9E3B2E">
            <ul className="mt-5 flex gap-2.5" aria-hidden="true">
              {chakraColours.map((c) => (
                <li key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
              ))}
            </ul>
          </Caption>
        </div>
      </article>

      {/* 02 */}
      <article className="shell group relative mt-24 grid gap-7 md:mt-40 md:grid-cols-12 md:items-start">
        <Cover category={planetary} />
        <Photo category={planetary} ratio="aspect-4/3 lg:aspect-15/11" className="md:col-span-8 md:col-start-5 md:row-start-1" />
        <div className="md:col-span-3 md:col-start-1 md:row-start-1 md:pt-8">
          <Caption category={planetary} number="02" accent="#B79555">
            <p className="mt-5 flex gap-4 text-gold" aria-hidden="true">
              <Sun className="h-8 w-8" />
              <Moon className="h-8 w-8" />
              <Saturn className="h-8 w-8" />
            </p>
          </Caption>
        </div>
      </article>

      {/* 03: the lamp-lit interlude */}
      <article className="on-dark group relative mt-24 bg-mahogany text-ivory md:mt-40">
        <Cover category={temple} />
        <div className="shell grid items-center gap-9 py-14 md:grid-cols-12 md:py-24">
          <div className="md:col-span-5">
            <Caption category={temple} number="03" accent="#B79555" />
          </div>
          <Photo category={temple} ratio="aspect-square" className="md:col-span-7" />
        </div>
      </article>

      {/* 04 */}
      <article className="shell group relative mt-24 grid gap-7 md:mt-40 md:grid-cols-12 md:items-center">
        <Cover category={diffusers} />
        <Photo category={diffusers} ratio="arch aspect-4/5" className="md:col-span-5 md:col-start-2" />
        <div className="md:col-span-4 md:col-start-8">
          <Caption category={diffusers} number="04" accent="#829477" />
        </div>
      </article>

      {/* 05 */}
      <article className="shell group relative mt-24 pb-[clamp(5rem,12vw,10rem)] md:mt-36">
        <Cover category={detox} />
        <Photo category={detox} ratio="aspect-4/3 md:aspect-21/11" className="md:ml-[16%]" />
        <div className="relative mt-7 bg-ivory md:-mt-32 md:w-[22rem] md:pt-9 md:pr-10">
          <Caption category={detox} number="05" accent="#65734A" />
        </div>
      </article>
    </section>
  );
}
