import { Link } from 'react-router-dom';
import { Lotus } from '../components/Art';

export default function NotFound() {
  return (
    <div className="shell flex min-h-[80svh] flex-col items-center justify-center pt-24 pb-16 text-center">
      <Lotus className="w-40 text-gold" />
      <h1 className="display-lg mt-8">This path leads elsewhere.</h1>
      <p className="lede mt-4">The page you were looking for is not here.</p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link to="/" className="btn btn-primary">Return Home</Link>
        <Link to="/shop" className="btn btn-outline">Explore the Collection</Link>
      </div>
    </div>
  );
}
