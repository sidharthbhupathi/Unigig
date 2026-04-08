import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="sticky top-0 z-50 bg-bg/90 backdrop-blur-md border-b border-white/8">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-syne text-xl font-extrabold">
          <span className="bg-gradient-to-r from-accent2 to-cyan-400 bg-clip-text text-transparent">Uni</span>
          <span className="text-white/40 font-normal">Gig</span>
        </Link>

        {/* Center Nav */}
        <div className="hidden md:flex items-center gap-1">
          {[['/', 'Explore'], ['/dashboard', 'Dashboard']].map(([path, label]) => (
            <Link key={path} to={path}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                ${isActive(path) ? 'text-accent2 bg-accent/10' : 'text-white/50 hover:text-white hover:bg-surface'}`}>
              {label}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link to="/post" className="btn-primary text-sm py-2 px-4">+ Post Gig</Link>
              <Link to={`/profile/${user.id}`}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-cyan-400 flex items-center justify-center text-xs font-bold text-white">
                {user.name?.charAt(0).toUpperCase()}
              </Link>
              <button onClick={handleLogout} className="text-xs text-white/30 hover:text-white/60 transition-colors">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm py-2 px-4">Log in</Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
