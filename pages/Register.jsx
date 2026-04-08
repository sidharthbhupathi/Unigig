import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', college: '', course: '', year: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = key => e => setForm(p => ({ ...p, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="font-syne text-3xl font-extrabold mb-2">
            <span className="bg-gradient-to-r from-accent2 to-cyan-400 bg-clip-text text-transparent">Uni</span>
            <span className="text-white/40 font-normal">Gig</span>
          </div>
          <p className="text-white/40 text-sm">Join thousands of students earning on the side</p>
        </div>

        <div className="card p-6">
          <h2 className="font-syne font-bold text-xl mb-5">Create your account</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name *</label>
              <input className="input" placeholder="Arjun Kumar" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label">Email *</label>
              <input className="input" type="email" placeholder="arjun@college.edu" value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="label">Password *</label>
              <input className="input" type="password" placeholder="Minimum 6 characters" value={form.password} onChange={set('password')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">College</label>
                <input className="input" placeholder="MSRIT, Bengaluru" value={form.college} onChange={set('college')} />
              </div>
              <div>
                <label className="label">Year</label>
                <select className="input" value={form.year} onChange={set('year')}>
                  <option value="">Select year</option>
                  {[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Course / Branch</label>
              <input className="input" placeholder="B.Tech Computer Science" value={form.course} onChange={set('course')} />
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-2.5 text-sm font-medium disabled:opacity-50">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-white/30 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-accent2 hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
