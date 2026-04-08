import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="font-syne text-3xl font-extrabold mb-2">
            <span className="bg-gradient-to-r from-accent2 to-cyan-400 bg-clip-text text-transparent">Uni</span>
            <span className="text-white/40 font-normal">Gig</span>
          </div>
          <p className="text-white/40 text-sm">Welcome back, student</p>
        </div>

        <div className="card p-6">
          <h2 className="font-syne font-bold text-xl mb-5">Log in</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@college.edu"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading}
              className="btn-primary w-full py-2.5 text-sm font-medium disabled:opacity-50">
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>
          <p className="text-center text-sm text-white/30 mt-5">
            No account?{' '}
            <Link to="/register" className="text-accent2 hover:underline">Sign up free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
