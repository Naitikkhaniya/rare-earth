import { useSearchParams } from 'react-router-dom';
import { ArrowLink, PageIntro } from '../components/Basics';
import { ProductGrid } from '../components/Cards';
import { categories, getCategory } from '../data/categories';
import { products } from '../data/products';

const SORTS = {
  featured: 'Featured',
  'name-asc': 'Name: A to Z',
  'name-desc': 'Name: Z to A',
} as const;
type Sort = keyof typeof SORTS;

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = getCategory(params.get('category'));
  const query = params.get('q') ?? '';
  const rawSort = params.get('sort') ?? 'featured';
  const sort: Sort = rawSort in SORTS ? (rawSort as Sort) : 'featured';

  // Filters live in the URL so collection links, sharing and Back all work.
  const update = (key: string, value: string | null, replace = false) => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace, preventScrollReset: true },
    );
  };

  const needle = query.trim().toLowerCase();
  const results = products
    .filter((p) => !category || p.category === category.id)
    .filter((p) => p.name.toLowerCase().includes(needle))
    .sort((a, b) => {
      if (sort === 'name-asc') return a.name.localeCompare(b.name);
      if (sort === 'name-desc') return b.name.localeCompare(a.name);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });

  const filtered = Boolean(category || query || sort !== 'featured');
  const clear = () => setParams({}, { preventScrollReset: true });

  const pill = (id: string | null, label: string) => {
    const active = (category?.id ?? null) === id;
    const count = id ? products.filter((p) => p.category === id).length : products.length;
    return (
      <li key={label} className="shrink-0">
        <button type="button" className="chip whitespace-nowrap" aria-pressed={active} onClick={() => update('category', id)}>
          {label}
          <span className="ml-2 text-[0.6875rem] opacity-70">{count}</span>
        </button>
      </li>
    );
  };

  return (
    <>
      <PageIntro eyebrow="The Shop" title={['Explore', 'the Collection']}>
        Discover our world of botanical skincare and fragrance rituals.
      </PageIntro>

      <div className="shell pb-24">
        <nav aria-label="Product categories" className="border-t border-gold/40 pt-6">
          <ul className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pt-1 pb-3 [scrollbar-width:thin] md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
            {pill(null, 'All')}
            {categories.map((c) => pill(c.id, c.name))}
          </ul>
        </nav>

        <div className="mt-4 grid gap-3 border-b border-gold/40 pb-6 sm:grid-cols-[minmax(0,22rem)_auto] sm:justify-between">
          <div>
            <label htmlFor="search" className="sr-only">Search by product name</label>
            <input
              id="search"
              type="search"
              className="field"
              placeholder="Search by product name"
              value={query}
              onChange={(e) => update('q', e.target.value, true)}
            />
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="sort" className="text-[0.625rem] font-bold tracking-[0.2em] uppercase">Sort</label>
            <select id="sort" className="field cursor-pointer sm:w-52" value={sort} onChange={(e) => update('sort', e.target.value === 'featured' ? null : e.target.value, true)}>
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="my-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-3xl">{category?.name ?? 'All products'}</h2>
            <p className="text-sm text-ink" role="status">
              {results.length} sample {results.length === 1 ? 'product' : 'products'}
              {needle && ` matching “${query.trim()}”`}
            </p>
          </div>
          {filtered && (
            <button type="button" onClick={clear} className="link-arrow cursor-pointer">Clear filters</button>
          )}
        </div>

        {results.length ? (
          <ProductGrid items={results} />
        ) : (
          <div className="border border-gold/50 px-6 py-20 text-center">
            <h3 className="display-md">Nothing matches just yet.</h3>
            <p className="mt-3 text-sm text-ink">Try a shorter name, or clear the filters to see the whole collection.</p>
            <button type="button" onClick={clear} className="btn btn-primary mt-7">Clear filters</button>
          </div>
        )}

        <div className="mt-20 border-t border-gold/40 pt-10 text-center">
          <p className="mb-3 font-display text-3xl">Not sure where to start?</p>
          <ArrowLink to="/consultation">Find your ritual</ArrowLink>
        </div>
      </div>
    </>
  );
}
