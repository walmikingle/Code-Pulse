
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090d18] px-5 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Activity className="mx-auto mb-3 text-indigo-400" size={36} />
          <h1 className="text-3xl font-bold">CloudPulse</h1>
          <p className="mt-2 text-sm text-slate-400">Create your incident operations account.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-[#101727] p-7">
          <h2 className="mb-6 text-xl font-semibold">Create account</h2>

          {error && (
            <p role="alert" className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {[
            { key: 'name', label: 'Full name', type: 'text', auto: 'name' },
            { key: 'email', label: 'Email address', type: 'email', auto: 'email' },
            { key: 'password', label: 'Password', type: 'password', auto: 'new-password' },
          ].map((field) => (
            <label key={field.key} className="mb-4 block text-sm text-slate-300">
              {field.label}
              <input
                type={field.type}
                autoComplete={field.auto}
                required
                minLength={field.key === 'password' ? 8 : undefined}
                value={form[field.key]}
                onChange={(event) =>
                  setForm({ ...form, [field.key]: event.target.value })
                }
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#090f1d] px-4 py-3 text-white outline-none focus:border-indigo-400"
              />
            </label>
          ))}

          <button
            disabled={submitting}
            className="mt-2 w-full rounded-xl bg-indigo-500 py-3 font-semibold hover:bg-indigo-400 disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
