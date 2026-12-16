import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { getCategory } from '../data/categories';
import { PRICE_PLACEHOLDER, productImage, type Product } from '../data/products';
import { Lotus, Moon, Saturn, Sun } from './Art';
import { Placeholder } from './Basics';
import EnquiryDialog from './EnquiryDialog';
import { Lines } from './Motion';

function Gallery({ product }: { product: Product }) {
  const category = getCategory(product.category)!;
  const shots = [
    { src: productImage(product), alt: `${product.name}, front view, demo imagery` },
    { src: productImage(product, true), alt: `${product.name}, angled view, demo imagery` },
    { src: category.image, alt: `${category.name} collection mood, demo imagery` },
  ];
  const [index, setIndex] = useState(0);

  return (
    <div className="lg:sticky lg:top-24">
      <div className="relative aspect-4/5 overflow-hidden bg-sand">
        {shots.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt={i === index ? s.alt : ''}
            aria-hidden={i !== index}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${i === index ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
        <span className="tag absolute bottom-3 left-3">Demo imagery · not actual packaging</span>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-3" aria-label="Choose product view">
        {shots.map((s, i) => (
          <li key={s.src}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              aria-label={`Show image ${i + 1} of ${shots.length}`}
              className={`block w-full cursor-pointer border p-1 transition-colors ${i === index ? 'border-mahogany' : 'border-transparent hover:border-gold'}`}
            >
              <img src={s.src} alt="" loading="lazy" className="aspect-square w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const Pending = ({ children = 'To be confirmed by the brand' }: { children?: ReactNode }) => <Placeholder>[{children}]</Placeholder>;

function Association({ product }: { product: Product }) {
  const a = product.association;
  const Icon = !a ? Lotus : a.name === 'Sun' ? Sun : a.name === 'Moon' ? Moon : a.kind === 'Planet' ? Saturn : Lotus;
  return (
    <div className="flex items-center gap-4 border border-gold/50 bg-parchment p-4" style={{ borderLeft: `4px solid ${product.accent}` }}>
      <Icon className="h-11 w-11 shrink-0" style={{ color: product.accent }} />
      <div>
        <p className="text-[0.625rem] font-bold tracking-[0.2em] text-moss uppercase">
          {a ? `${a.kind} association · sample` : 'Chakra or planetary association'}
        </p>
        <p className="font-display text-xl">{a ? `${a.name} (${a.sanskrit})` : <Pending />}</p>
      </div>
    </div>
  );
}

const sampleUsage = [
  'Choose a quiet moment and a space where you will not be hurried.',
  'Take a few slow breaths before you begin.',
  'Follow the confirmed directions for quantity and use: [to be supplied by the brand].',
  'Close the ritual by pausing for a moment to notice how the space and your senses feel.',
];

export default function ProductDetail({ product }: { product: Product }) {
  const category = getCategory(product.category)!;
  const [enquiring, setEnquiring] = useState(false);

  return (
    <>
      <div className="shell pt-28 md:pt-36">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-ink">
          <ol className="flex flex-wrap gap-2">
            <li><Link to="/shop" className="underline-hover">Shop</Link> /</li>
            <li><Link to={`/shop?category=${category.id}`} className="underline-hover">{category.name}</Link> /</li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          <Gallery product={product} />

          <div className="pb-6">
            <p className="eyebrow mb-4">{category.name}</p>
            <Lines as="h1" className="display-lg" lines={[product.name]} />
            <p className="mt-4 flex flex-wrap items-center gap-3 text-base">
              <span className={product.price ? '' : 'placeholder'}>{product.price ?? PRICE_PLACEHOLDER}</span>
              <span className="tag">Sample product</span>
            </p>
            <p className="mt-6 font-display text-2xl leading-snug italic">{product.sensory}</p>
            <p className="lede mt-4">{product.intro}</p>

            <div className="mt-8">
              <Association product={product} />
            </div>

            <button type="button" className="btn btn-primary mt-8 w-full" onClick={() => setEnquiring(true)}>
              Enquire About This Product
            </button>
            <Link to={`/consultation?product=${product.slug}`} className="btn btn-outline mt-3 w-full">
              Consult with the Founder
            </Link>
          </div>
        </div>
      </div>

      <div className="section shell grid gap-px lg:grid-cols-3 lg:gap-10">
        <section aria-labelledby="sensory" className="border-t border-gold pt-7 pb-9">
          <h2 id="sensory" className="display-md">Sensory profile</h2>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Sample mood words">
            {product.mood.map((m) => (
              <li key={m} className="border px-3.5 py-1.5 text-sm" style={{ borderColor: product.accent }}>{m}</li>
            ))}
          </ul>
          <dl className="mt-6 space-y-4 text-sm">
            <div>
              <dt className="font-bold">Aroma</dt>
              <dd className="text-ink">{product.aroma ?? <Pending />}</dd>
            </div>
            <div>
              <dt className="font-bold">Texture</dt>
              <dd className="text-ink">{product.texture ?? <Pending />}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="ingredients" className="border-t border-gold pt-7 pb-9">
          <h2 id="ingredients" className="display-md">Oils &amp; botanicals</h2>
          <ul className="mt-6 text-sm">
            {(product.ingredients ?? ['Key oil', 'Botanical ingredient', 'Full ingredient list']).map((x) => (
              <li key={x} className="flex justify-between gap-4 border-b border-gold/35 py-3">
                {product.ingredients ? x : (<><span>{x}</span><span className="text-right text-ink"><Pending>Awaiting confirmation</Pending></span></>)}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ritual" className="border-t border-gold pt-7 pb-9">
          <h2 id="ritual" className="display-md">The ritual</h2>
          {!product.usage && <p className="tag mt-5">Sample guidance</p>}
          <ol className="mt-5 space-y-4 text-sm">
            {(product.usage ?? sampleUsage).map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="font-display text-2xl leading-none text-moss">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-xs text-ink">Cautions and patch-test guidance: <Pending /></p>
        </section>
      </div>

      <EnquiryDialog product={product} open={enquiring} onClose={() => setEnquiring(false)} />
    </>
  );
}
