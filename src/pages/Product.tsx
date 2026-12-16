import { useParams } from 'react-router-dom';
import { ArrowLink, SectionHeading } from '../components/Basics';
import { ProductGrid } from '../components/Cards';
import ProductDetail from '../components/ProductDetail';
import { getProduct, products } from '../data/products';
import NotFound from './NotFound';

export default function Product() {
  const { slug } = useParams();
  const product = getProduct(slug);
  if (!product) return <NotFound />;

  // Neighbours within the same collection, wrapping round the list.
  const peers = products.filter((p) => p.category === product.category);
  const at = peers.indexOf(product);
  const related = [...peers.slice(at + 1), ...peers.slice(0, at)].slice(0, 4);

  return (
    <>
      <ProductDetail key={product.slug} product={product} />
      <section className="border-t border-gold/35 bg-parchment py-20 md:py-28">
        <div className="shell">
          <SectionHeading title="You may also like" />
          <div className="mt-10">
            <ProductGrid items={related} />
          </div>
          <ArrowLink to={`/shop?category=${product.category}`} className="mt-12">View the full collection</ArrowLink>
        </div>
      </section>
    </>
  );
}
