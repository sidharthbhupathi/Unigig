import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { gigsAPI } from '../api/client';
import GigCard from '../components/GigCard';

const CATEGORIES = [
  { key: '', label: 'All' },
  { key: 'design', label: '🎨 Design' },
  { key: 'code', label: '💻 Dev' },
  { key: 'video', label: '🎬 Video' },
  { key: 'content', label: '✍️ Content' },
  { key: 'study', label: '📚 Study Mate' },
  { key: 'fashion', label: '👗 Fashion' },
  { key: 'startup', label: '🚀 Startup' },
  { key: 'photo', label: '📸 Photo' },
  { key: 'music', label: '🎵 Music' },
  { key: 'data', label: '📊 Data' },
];

const SORTS = [
  { key: 'newest', label: 'Newest' },
  { key: 'price_asc', label: 'Price ↑' },
  { key: 'price_desc', label: 'Price ↓' },
  { key: 'rating', label: 'Top Rated' },
];

export default function Home() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  const fetchGigs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, page: 1, limit: 12 };
      if (category) params.category = category;
      if (search) params.search = search;
      const res = await gigsAPI.list(params);
      setGigs(res.data.gigs);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [category, sort, search]);

  useEffect(() => { fetchGigs(); }, [fetchGigs]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchGigs();
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="max-w-3xl mx-auto px-4 pt-14 pb-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-accent/10 border border-accent/30 rounded-full text-xs text-accent2 mb-6 font-medium">
          🎓 Student Peer-to-Peer Gig Platform
        </div>
        <h1 className="font-syne text-5xl font-extrabold leading-tight mb-4 tracking-tight">
          Find skills.<br />
          <span className="bg-gradient-to-r from-accent2 to-cyan-400 bg-clip-text text-transparent">Get paid.</span> Grow together.
        </h1>
        <p className="text-white/50 text-lg mb-8 max-w-lg mx-auto leading-relaxed">
          UniGig connects students with peers ready to earn. Pocket-money pricing, real-world experience.
        </p>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
          <input
            className="input flex-1"
            placeholder="Search design, code, video, tutoring..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-primary px-5">Search</button>
        </form>

        {/* Stats */}
        <div className="flex justify-center gap-8 mt-10">
          {[['1.2k+', 'Students'], [total || '340+', 'Gigs'], ['₹48k', 'Paid Out']].map(([n, l]) => (
            <div key={l} className="text-center">
              <div className="font-syne text-2xl font-bold text-accent2">{n}</div>
              <div className="text-xs text-white/40 mt-1">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-6xl mx-auto px-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {/* Category pills */}
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map(c => (
              <button key={c.key}
                onClick={() => setCategory(c.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                  ${category === c.key
                    ? 'border-accent bg-accent/10 text-accent2'
                    : 'border-white/10 text-white/50 hover:text-white hover:border-white/20'}`}>
                {c.label}
              </button>
            ))}
          </div>
          {/* Sort */}
          <select
            className="input w-auto text-xs py-1.5 px-3"
            value={sort} onChange={e => setSort(e.target.value)}>
            {SORTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto px-4 pb-16">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card h-52 animate-pulse bg-surface2" />
            ))}
          </div>
        ) : gigs.length === 0 ? (
          <div className="text-center py-20 text-white/30">
            <div className="text-5xl mb-4">🔍</div>
            <p>No gigs found. Try a different search.</p>
            <button onClick={() => { setSearch(''); setCategory(''); }} className="btn-ghost mt-4 text-sm py-2 px-4">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {gigs.map(g => <GigCard key={g.id} gig={g} />)}
          </div>
        )}
      </div>
    </div>
  );
}
