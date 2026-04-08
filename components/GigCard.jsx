import { Link } from 'react-router-dom';

const CATEGORY_STYLES = {
  design:  { emoji: '🎨', color: 'bg-pink-500/10 text-pink-400' },
  code:    { emoji: '💻', color: 'bg-violet-500/10 text-violet-400' },
  video:   { emoji: '🎬', color: 'bg-red-500/10 text-red-400' },
  content: { emoji: '✍️', color: 'bg-amber-500/10 text-amber-400' },
  study:   { emoji: '📚', color: 'bg-blue-500/10 text-blue-400' },
  fashion: { emoji: '👗', color: 'bg-pink-500/10 text-pink-300' },
  startup: { emoji: '🚀', color: 'bg-cyan-500/10 text-cyan-400' },
  photo:   { emoji: '📸', color: 'bg-green-500/10 text-green-400' },
  music:   { emoji: '🎵', color: 'bg-purple-500/10 text-purple-400' },
  data:    { emoji: '📊', color: 'bg-teal-500/10 text-teal-400' },
  other:   { emoji: '✦',  color: 'bg-white/5 text-white/50' },
};

const Stars = ({ rating }) => {
  const full = Math.round(rating || 0);
  return <span className="stars text-xs">{'★'.repeat(full)}{'☆'.repeat(5 - full)}</span>;
};

const GigCard = ({ gig }) => {
  const cat = CATEGORY_STYLES[gig.category] || CATEGORY_STYLES.other;
  const initials = gig.poster_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Link to={`/gig/${gig.id}`}
      className="card block overflow-hidden hover:border-white/20 hover:-translate-y-1 transition-all duration-200 group">
      {/* Category Banner */}
      <div className="h-24 flex items-center justify-center text-4xl bg-white/3 group-hover:bg-white/5 transition-colors">
        {cat.emoji}
      </div>

      <div className="p-4">
        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          <span className={`tag ${cat.color}`}>{gig.category}</span>
          {(gig.tags || []).slice(0, 2).map(t => (
            <span key={t} className="tag bg-white/5 text-white/50">{t}</span>
          ))}
        </div>

        {/* Title */}
        <h3 className="font-syne font-semibold text-sm leading-snug mb-2 line-clamp-2 group-hover:text-accent2 transition-colors">
          {gig.title}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <Stars rating={gig.poster_rating} />
          <span className="text-xs text-white/30">({gig.total_reviews || 0})</span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-accent to-cyan-400 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {initials}
            </div>
            <span className="text-xs text-white/40 truncate max-w-[100px]">
              {gig.poster_name?.split(' ')[0]} · {gig.poster_college?.split(',')[0]}
            </span>
          </div>
          <span className="font-syne font-bold text-sm text-green-400">
            ₹{gig.price}{gig.price_type === 'per_hour' ? '/hr' : ''}
          </span>
        </div>
      </div>
    </Link>
  );
};

export { CATEGORY_STYLES, Stars };
export default GigCard;
