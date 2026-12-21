
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3 text-slate-400">Page not found.</p>
      <Link to="/" className="mt-6 inline-block text-indigo-400">
        Return to dashboard
      </Link>
    </div>
  );
}
