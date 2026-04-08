import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usersAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import GigCard from '../components/GigCard';
import { Stars } from '../components/GigCard';

export default function Profile() {
  const { id } = useParams();
  const { user: me, updateUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const isMe = me?.id === id;

  useEffect(() => {
    usersAPI.get(id)
      .then(res => {
        setData(res.data);
        if (isMe) setForm({
          name: res.data.user.name,
          bio: res.data.user.bio || '',
          college: res.data.user.college || '',
          course: res.data.user.course || '',
          year: res.data.user.year || '',
          skills: (res.data.user.skills || []).join(', '),
        });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const skills = form.skills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await usersAPI.update({ ...form, skills });
      setData(prev => ({ ...prev, user: { ...prev.user, ...res.data.user } }));
      updateUser(res.data.user);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh] text-white/30">Loading...</div>
  );
  if (!data) return null;

  const { user, gigs, reviews } = data;
  const initials = user.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Profile Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent to-cyan-400 flex items-center justify-center text-2xl font-bold text-white font-syne flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <input className="input text-xl font-syne font-bold mb-2" value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            ) : (
              <h1 className="font-syne font-extrabold text-2xl">{user.name}</h1>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-1 mb-3">
              <span className="tag bg-green-500/10 text-green-400">✓ Student</span>
              {user.college && <span className="text-sm text-white/40">{user.college}</span>}
              {user.year && <span className="text-sm text-white/30">· Year {user.year}</span>}
            </div>

            {editing ? (
              <textarea className="input resize-none mb-2 text-sm" rows={3}
                placeholder="Write a short bio..." value={form.bio}
                onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} />
            ) : (
              user.bio && <p className="text-white/50 text-sm leading-relaxed">{user.bio}</p>
            )}
          </div>

          {/* Stats */}
          <div className="flex gap-6 sm:text-right flex-shrink-0">
            <div>
              <div className="font-syne font-bold text-xl text-green-400">₹{user.total_earned || 0}</div>
              <div className="text-xs text-white/30">Earned</div>
            </div>
            <div>
              <div className="font-syne font-bold text-xl text-accent2">{Number(user.rating || 0).toFixed(1)}</div>
              <div className="text-xs text-white/30">Rating</div>
            </div>
            <div>
              <div className="font-syne font-bold text-xl">{user.total_reviews || 0}</div>
              <div className="text-xs text-white/30">Reviews</div>
            </div>
          </div>
        </div>

        {/* Edit form extra fields */}
        {editing && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/8">
            <div>
              <label className="label">College</label>
              <input className="input" value={form.college}
                onChange={e => setForm(p => ({ ...p, college: e.target.value }))} />
            </div>
            <div>
              <label className="label">Course</label>
              <input className="input" value={form.course}
                onChange={e => setForm(p => ({ ...p, course: e.target.value }))} />
            </div>
            <div>
              <label className="label">Year</label>
              <select className="input" value={form.year}
                onChange={e => setForm(p => ({ ...p, year: e.target.value }))}>
                {[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="label">Skills (comma separated)</label>
              <input className="input" value={form.skills}
                onChange={e => setForm(p => ({ ...p, skills: e.target.value }))} />
            </div>
          </div>
        )}

        {isMe && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-white/8">
            {editing ? (
              <>
                <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2 px-4 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button onClick={() => setEditing(false)} className="btn-ghost text-sm py-2 px-4">Cancel</button>
              </>
            ) : (
              <button onClick={() => setEditing(true)} className="btn-ghost text-sm py-2 px-4">✏️ Edit Profile</button>
            )}
          </div>
        )}
      </div>

      {/* Skills */}
      {(user.skills?.filter(Boolean).length > 0) && (
        <div className="card p-5 mb-6">
          <h2 className="font-syne font-bold text-lg mb-3">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {user.skills.filter(Boolean).map(s => (
              <span key={s} className="px-3 py-1.5 bg-surface2 border border-white/8 rounded-full text-sm">{s}</span>
            ))}
          </div>
        </div>
      )}

      {/* Active Gigs */}
      {gigs.length > 0 && (
        <div className="mb-6">
          <h2 className="font-syne font-bold text-xl mb-4">Active Gigs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gigs.map(g => <GigCard key={g.id} gig={{ ...g, poster_name: user.name, poster_college: user.college, poster_rating: user.rating, total_reviews: user.total_reviews }} />)}
          </div>
        </div>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <div>
          <h2 className="font-syne font-bold text-xl mb-4">Reviews</h2>
          <div className="space-y-3">
            {reviews.map(r => (
              <div key={r.id} className="card p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-pink-400 flex items-center justify-center text-xs font-bold text-white">
                    {r.reviewer_name?.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-sm">{r.reviewer_name}</div>
                    <Stars rating={r.rating} />
                  </div>
                </div>
                {r.comment && <p className="text-sm text-white/50 leading-relaxed">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
