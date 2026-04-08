import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gigsAPI, appsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

const StatusBadge = ({ status }) => {
  const map = {
    active:    'bg-green-500/10 text-green-400 border-green-500/20',
    pending:   'bg-amber-500/10 text-amber-400 border-amber-500/20',
    accepted:  'bg-blue-500/10 text-blue-400 border-blue-500/20',
    rejected:  'bg-red-500/10 text-red-400 border-red-500/20',
    completed: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    paused:    'bg-white/5 text-white/40 border-white/10',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border capitalize ${map[status] || map.paused}`}>
      {status}
    </span>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('mygigs');
  const [myGigs, setMyGigs] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [selectedGig, setSelectedGig] = useState(null);
  const [gigApps, setGigApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([gigsAPI.myGigs(), appsAPI.myApplications()])
      .then(([gigsRes, appsRes]) => {
        setMyGigs(gigsRes.data.gigs);
        setMyApps(appsRes.data.applications);
      })
      .finally(() => setLoading(false));
  }, []);

  const loadGigApps = async (gig) => {
    setSelectedGig(gig);
    const res = await appsAPI.gigApplications(gig.id);
    setGigApps(res.data.applications);
  };

  const updateAppStatus = async (appId, status) => {
    await appsAPI.updateStatus(appId, status);
    setGigApps(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
  };

  const toggleGigStatus = async (gig) => {
    const newStatus = gig.status === 'active' ? 'paused' : 'active';
    await gigsAPI.update(gig.id, { status: newStatus });
    setMyGigs(prev => prev.map(g => g.id === gig.id ? { ...g, status: newStatus } : g));
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh] text-white/30">Loading...</div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-syne font-extrabold text-3xl">Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">Welcome back, {user?.name?.split(' ')[0]}</p>
        </div>
        <Link to="/post" className="btn-primary text-sm py-2 px-4">+ Post New Gig</Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface p-1 rounded-xl w-fit border border-white/8">
        {[
          { key: 'mygigs', label: `My Gigs (${myGigs.length})` },
          { key: 'applied', label: `Applied (${myApps.length})` },
        ].map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setSelectedGig(null); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all
              ${tab === t.key ? 'bg-accent text-white' : 'text-white/40 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* My Gigs Tab */}
      {tab === 'mygigs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Gig list */}
          <div className="space-y-3">
            {myGigs.length === 0 ? (
              <div className="card p-8 text-center text-white/30">
                <div className="text-4xl mb-3">📭</div>
                <p className="mb-4">You haven't posted any gigs yet.</p>
                <Link to="/post" className="btn-primary text-sm py-2 px-4">Post your first gig</Link>
              </div>
            ) : myGigs.map(gig => (
              <div key={gig.id}
                onClick={() => loadGigApps(gig)}
                className={`card p-4 cursor-pointer transition-all hover:border-white/20
                  ${selectedGig?.id === gig.id ? 'border-accent/50 bg-accent/5' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-syne font-semibold text-sm truncate mb-1">{gig.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-white/40">
                      <span>₹{gig.price}</span>
                      <span>·</span>
                      <span>{gig.application_count} application{gig.application_count != 1 ? 's' : ''}</span>
                      <span>·</span>
                      <span>{gig.views} views</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <StatusBadge status={gig.status} />
                    <button
                      onClick={e => { e.stopPropagation(); toggleGigStatus(gig); }}
                      className="text-xs text-white/30 hover:text-white/60 transition-colors">
                      {gig.status === 'active' ? 'Pause' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Applications panel */}
          {selectedGig && (
            <div className="card p-5">
              <h3 className="font-syne font-bold mb-4 text-sm">
                Applications for: <span className="text-accent2 line-clamp-1">{selectedGig.title}</span>
              </h3>
              {gigApps.length === 0 ? (
                <div className="text-center py-8 text-white/30 text-sm">No applications yet</div>
              ) : gigApps.map(app => (
                <div key={app.id} className="border-b border-white/8 py-4 last:border-0">
                  <div className="flex items-center justify-between mb-2">
                    <Link to={`/profile/${app.applicant_id}`}
                      className="font-medium text-sm hover:text-accent2 transition-colors">{app.name}</Link>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="text-xs text-white/40 mb-1">{app.college}</p>
                  <p className="text-xs text-white/60 leading-relaxed mb-3">{app.message}</p>
                  {app.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateAppStatus(app.id, 'accepted')}
                        className="text-xs px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg hover:bg-green-500/20 transition-all">
                        Accept
                      </button>
                      <button onClick={() => updateAppStatus(app.id, 'rejected')}
                        className="text-xs px-3 py-1.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/20 transition-all">
                        Decline
                      </button>
                    </div>
                  )}
                  {app.status === 'accepted' && (
                    <button onClick={() => updateAppStatus(app.id, 'completed')}
                      className="text-xs px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/20 transition-all">
                      Mark as Completed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Applied Tab */}
      {tab === 'applied' && (
        <div className="space-y-3">
          {myApps.length === 0 ? (
            <div className="card p-8 text-center text-white/30">
              <div className="text-4xl mb-3">🔍</div>
              <p className="mb-4">You haven't applied to any gigs yet.</p>
              <Link to="/" className="btn-ghost text-sm py-2 px-4">Browse Gigs</Link>
            </div>
          ) : myApps.map(app => (
            <div key={app.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link to={`/gig/${app.gig_id}`}
                    className="font-syne font-semibold text-sm hover:text-accent2 transition-colors">
                    {app.gig_title}
                  </Link>
                  <div className="text-xs text-white/40 mt-1">
                    Posted by {app.poster_name} · {app.poster_college?.split(',')[0]}
                  </div>
                  <div className="text-xs text-white/30 mt-1">
                    Your message: <span className="italic text-white/50 line-clamp-1">{app.message}</span>
                  </div>
                </div>
                <div className="flex-shrink-0 text-right">
                  <StatusBadge status={app.status} />
                  <div className="text-green-400 font-syne font-bold text-sm mt-2">₹{app.price}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
