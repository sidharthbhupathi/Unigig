import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gigsAPI } from '../api/client';

const CATEGORIES = ['design','code','video','content','study','fashion','startup','photo','music','data','other'];
const DELIVERY_OPTIONS = [
  { label: '1 day', value: 1 },
  { label: '2–3 days', value: 3 },
  { label: '5 days', value: 5 },
  { label: '1 week', value: 7 },
  { label: '2 weeks', value: 14 },
  { label: 'Flexible (30 days)', value: 30 },
];

export default function PostGig() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', category: '', price: '', price_type: 'fixed',
    delivery_days: '', tags: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.description || !form.category || !form.price || !form.delivery_days) {
      return setError('Please fill in all required fields.');
    }
    if (Number(form.price) < 50) return setError('Minimum price is ₹50.');
    setLoading(true);
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
      const res = await gigsAPI.create({
        ...form, price: Number(form.price),
        delivery_days: Number(form.delivery_days), tags,
      });
      navigate(`/gig/${res.data.gig.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post gig');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-syne font-extrabold text-3xl mb-2">Post a Gig</h1>
        <p className="text-white/40 text-sm">List your skill and start earning from fellow students</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div className="card p-5">
          <h3 className="font-syne font-bold mb-4">Gig Details</h3>
          <div className="space-y-4">
            <div>
              <label className="label">Gig Title *</label>
              <input className="input" placeholder="e.g. I'll design your Instagram posts in Figma"
                value={form.title} onChange={set('title')} maxLength={200} />
            </div>
            <div>
              <label className="label">Description *</label>
              <textarea className="input min-h-[130px] resize-none"
                placeholder="Describe what you'll deliver, your tools, experience, and what the buyer needs to share with you..."
                value={form.description} onChange={set('description')} />
            </div>
            <div>
              <label className="label">Category *</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(c => (
                  <button type="button" key={c}
                    onClick={() => setForm(p => ({ ...p, category: c }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize
                      ${form.category === c
                        ? 'border-accent bg-accent/10 text-accent2'
                        : 'border-white/10 text-white/40 hover:border-white/20 hover:text-white'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="card p-5">
          <h3 className="font-syne font-bold mb-4">Pricing & Delivery</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Price (₹) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">₹</span>
                  <input className="input pl-7" type="number" placeholder="299" min={50}
                    value={form.price} onChange={set('price')} />
                </div>
                <p className="text-xs text-white/25 mt-1">Minimum ₹50</p>
              </div>
              <div>
                <label className="label">Price Type</label>
                <select className="input" value={form.price_type} onChange={set('price_type')}>
                  <option value="fixed">Fixed price</option>
                  <option value="per_hour">Per hour</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Delivery Time *</label>
              <div className="flex flex-wrap gap-2">
                {DELIVERY_OPTIONS.map(opt => (
                  <button type="button" key={opt.value}
                    onClick={() => setForm(p => ({ ...p, delivery_days: opt.value }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                      ${Number(form.delivery_days) === opt.value
                        ? 'border-accent bg-accent/10 text-accent2'
                        : 'border-white/10 text-white/40 hover:border-white/20 hover:text-white'}`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="card p-5">
          <h3 className="font-syne font-bold mb-4">Skill Tags</h3>
          <label className="label">Add up to 5 skill tags (comma separated)</label>
          <input className="input" placeholder="e.g. Figma, Adobe XD, UI Design, Branding"
            value={form.tags} onChange={set('tags')} />
          <p className="text-xs text-white/25 mt-1.5">Tags help students find your gig easily</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading}
          className="btn-primary w-full py-3 text-base font-semibold disabled:opacity-50">
          {loading ? 'Publishing...' : '🚀 Publish Gig'}
        </button>
      </form>
    </div>
  );
}
