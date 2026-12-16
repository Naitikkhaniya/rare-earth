import { Link } from 'react-router-dom';
import { getCategory } from '../data/categories';
import { PRICE_PLACEHOLDER, productImage, type Product } from '../data/products';
import { Arrow } from './Art';
import { Reveal } from './Motion';

export function ProductCard({ product, cta = 'View Details', eager = false }: { product: Product; cta?: string; eager?: boolean }) {
  const category = getCategory(product.category)!;
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-4/5 overflow-hidden bg-sand">
        <img
          src={productImage(product)}
          alt={`${product.name}, demo product imagery`}
          width={880}
          height={1100}
          loading={eager ? 'eager' : 'lazy'}
          className="card-photo h-full w-full object-cover"
        />
        <img
          src={productImage(product, true)}
          alt=""
          width={880}
          height={1100}
          loading="lazy"
          className="card-photo absolute inset-0 h-full w-full object-cover opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
        />
        <span className="tag absolute top-2 left-2 md:top-3 md:left-3">Sample</span>
      </div>
      <div className="flex grow flex-col pt-4">
        <p className="text-[0.5625rem] leading-relaxed font-bold tracking-[0.18em] text-moss uppercase md:text-[0.625rem]">
          {category.name}
        </p>
        <h3 className="mt-1.5 text-[1.3rem] leading-tight transition-[color,letter-spacing] duration-500 group-hover:tracking-[0.012em] group-hover:text-moss md:text-[1.6rem]">
          <Link to={`/products/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink md:text-sm">{product.sensory}</p>
        <div className="mt-auto pt-4">
          <p className="border-t border-gold/40 pt-3 text-xs text-ink">
            <span className="placeholder">{product.price ?? PRICE_PLACEHOLDER}</span>
          </p>
          <span className="link-arrow mt-3 text-[0.625rem]!" aria-hidden="true">
            {cta} <Arrow />
          </span>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ items, cta }: { items: Product[]; cta?: string }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3.5 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14 lg:grid-cols-4">
      {items.map((p, i) => (
        <Reveal as="li" key={p.slug} delay={(i % 4) * 70}>
          <ProductCard product={p} cta={cta} />
        </Reveal>
      ))}
    </ul>
  );
}
