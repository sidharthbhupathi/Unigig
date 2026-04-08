import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { gigsAPI, appsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_STYLES, Stars } from '../components/GigCard';

export default function GigDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    gigsAPI.get(id)
      .then(res => setGig(res.data.gig))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async () => {
    if (!user) return navigate('/login');
    if (!message.trim()) return setError('Please write a message to the poster.');
    setApplying(true); setError('');
    try {
      await appsAPI.apply({ gig_id: id, message });
      setApplied(true); setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-white/30 text-lg">Loading...</div>
    </div>
  );
  if (!gig) return null;

  const cat = CATEGORY_STYLES[gig.category] || CATEGORY_STYLES.other;
  const isOwner = user?.id === gig.poster_id;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Main */}
        <div className="lg:col-span-2 space-y-5">
          {/* Header card */}
          <div className="card p-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`tag ${cat.color}`}>{gig.category}</span>
              {(gig.tags || []).map(t => (
                <span key={t} className="tag bg-white/5 text-white/50">{t}</span>
              ))}
            </div>
            <h1 className="font-syne font-bold text-2xl mb-4 leading-snug">{gig.title}</h1>

            {/* Poster info */}
            <Link to={`/profile/${gig.poster_id}`} className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-cyan-400 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                {gig.poster_name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
              </div>
              <div>
                <div className="font-medium text-sm group-hover:text-accent2 transition-colors">{gig.poster_name}</div>
                <div className="text-xs text-white/40">{gig.poster_college}</div>
              </div>
              <div className="ml-auto flex items-center gap-1">
                <Stars rating={gig.poster_rating} />
                <span className="text-xs text-white/30">({gig.total_reviews})</span>
              </div>
            </Link>
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="font-syne font-bold text-lg mb-3">About this Gig</h2>
            <p className="text-white/60 leading-relaxed text-sm whitespace-pre-wrap">{gig.description}</p>
          </div>

          {/* Poster bio */}
          {gig.poster_bio && (
            <div className="card p-6">
              <h2 className="font-syne font-bold text-lg mb-3">About the Student</h2>
              <p className="text-white/60 text-sm leading-relaxed">{gig.poster_bio}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Price card */}
          <div className="card p-5 sticky top-20">
            <div className="text-3xl font-syne font-extrabold text-green-400 mb-1">
              ₹{gig.price}{gig.price_type === 'per_hour' ? '/hr' : ''}
            </div>
            <div className="text-xs text-white/30 mb-4">
              {gig.price_type === 'per_hour' ? 'per hour' : 'fixed price'}
            </div>

            <div className="space-y-2 mb-5 text-sm">
              <div className="flex justify-between text-white/60">
                <span>Delivery</span>
                <span className="text-white font-medium">{gig.delivery_days} day{gig.delivery_days > 1 ? 's' : ''}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Views</span>
                <span className="text-white font-medium">{gig.views}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Category</span>
                <span className="text-white font-medium capitalize">{gig.category}</span>
              </div>
            </div>

            {isOwner ? (
              <div className="space-y-2">
                <Link to={`/dashboard`} className="btn-ghost w-full text-center block text-sm py-2">
                  Manage Applications
                </Link>
              </div>
            ) : applied ? (
              <div className="text-center py-3 text-green-400 font-medium text-sm">
                ✓ Application sent!
              </div>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="btn-primary w-full text-center text-sm py-3">
                Apply for this Gig ↗
              </button>
            )}

            {!user && (
              <p className="text-xs text-white/30 text-center mt-3">
                <Link to="/login" className="underline text-accent2">Log in</Link> to apply
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="card w-full max-w-md p-6">
            <h2 className="font-syne font-bold text-xl mb-1">Apply for Gig</h2>
            <p className="text-white/40 text-sm mb-5">Write a short message to {gig.poster_name?.split(' ')[0]}</p>

            <label className="label">Your message</label>
            <textarea
              className="input min-h-[120px] resize-none mb-1"
              placeholder="Introduce yourself, mention relevant experience, and confirm you can meet the deadline..."
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
            {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowModal(false)} className="btn-ghost flex-1 text-sm py-2">Cancel</button>
              <button onClick={handleApply} disabled={applying} className="btn-primary flex-1 text-sm py-2 disabled:opacity-50">
                {applying ? 'Sending...' : 'Send Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
