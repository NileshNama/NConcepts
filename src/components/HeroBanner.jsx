import React from 'react';
import { Play, Plus, Check, Info, Sparkles, User, Award, Film } from 'lucide-react';
import { getThumbnailUrl } from '../utils/youtubeHelper';

export default function HeroBanner({ item, onPlay, isWatchlisted, onToggleWatchlist }) {
  if (!item) return null;

  const thumbnailUrl = item.thumbnailUrl || getThumbnailUrl(item.videoId || item.id, 'max');
  const instructorName = item.channelTitle || item.instructor || 'freeCodeCamp.org';

  return (
    <div className="hero-grid-container">
      {/* Left Spotlight Info Column */}
      <div className="hero-grid-left">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <span className="difficulty-badge advanced">
            <Award size={12} /> {item.level || 'ADVANCED MASTERCLASS'}
          </span>
          <span style={{ 
            fontSize: '0.72rem', 
            fontWeight: '800', 
            background: 'rgba(255, 255, 255, 0.08)', 
            padding: '3px 8px', 
            borderRadius: '4px',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-light)'
          }}>
            4K ULTRA HD
          </span>
        </div>

        <h1 className="hero-title">{item.title}</h1>

        {/* Dynamic Instructor Pill */}
        <div className="instructor-pill">
          <User size={13} color="var(--accent-red)" />
          <span>Instructor: <strong>{instructorName}</strong></span>
        </div>

        {/* Clean Specs Line with Gaps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', fontSize: '0.86rem', flexWrap: 'wrap' }}>
          <span className="match-score">{item.matchScore || '98% Match'}</span>
          <span className="year-spec">{item.year || '2026'}</span>
          <span className="rating-badge">HD</span>
          <span className="duration-spec">{item.duration || '4K • 45m'}</span>
        </div>

        <p className="hero-description">{item.description}</p>

        {/* Netflix Clean CTA Buttons */}
        <div className="hero-buttons">
          <button className="btn btn-primary" onClick={() => onPlay(item)}>
            <Play fill="white" size={16} style={{ marginLeft: '1px' }} />
            <span>Start Course Stream</span>
          </button>

          <button 
            className="btn btn-secondary" 
            onClick={() => onToggleWatchlist(item)}
            style={isWatchlisted ? { borderColor: 'var(--accent-red)', color: 'var(--accent-red)' } : {}}
          >
            {isWatchlisted ? <Check size={16} color="var(--accent-red)" /> : <Plus size={16} />}
            <span>{isWatchlisted ? 'In Learning List' : 'Bookmark'}</span>
          </button>

          <button className="btn btn-secondary" onClick={() => onPlay(item)}>
            <Info size={16} />
            <span>Course Syllabus</span>
          </button>
        </div>
      </div>

      {/* Right Video Spotlight Preview Card */}
      <div className="hero-grid-right" onClick={() => onPlay(item)}>
        <div className="hero-preview-card">
          <img 
            src={thumbnailUrl} 
            alt={item.title} 
            className="hero-preview-img" 
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop';
            }}
          />
          <div className="hero-preview-overlay">
            <div className="play-pulse-btn">
              <Play fill="white" size={26} style={{ marginLeft: '3px' }} />
            </div>
          </div>
          <span className="hero-preview-badge">NVIDEOS PRO STREAM</span>
        </div>
      </div>
    </div>
  );
}
