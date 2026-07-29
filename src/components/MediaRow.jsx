import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Check, Plus, Layers, Video, Trash2, Star, Sparkles } from 'lucide-react';
import { getThumbnailUrl } from '../utils/youtubeHelper';

export default function MediaRow({ 
  title, 
  items, 
  onSelectMedia, 
  watchlist = [], 
  onToggleWatchlist,
  progressMap = {},
  isAdminAuthenticated,
  onDeleteMedia,
  onSetFeatured
}) {
  const rowRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);

  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      rowRef.current.scrollTo({ left: scrollLeft + scrollAmount, behavior: 'smooth' });
    }
  };

  const handleScrollEvent = () => {
    if (rowRef.current) {
      setShowLeftArrow(rowRef.current.scrollLeft > 20);
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="media-row">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <h2 className="row-title">
          <span>{title}</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            ({items.length} {items.length === 1 ? 'stream' : 'streams'})
          </span>
        </h2>
      </div>

      <div className="media-row-wrapper">
        {/* Sleek Floating Glassmorphic Left Scroll Button */}
        {showLeftArrow && (
          <button 
            className="row-nav-btn left"
            onClick={() => handleScroll('left')}
            aria-label="Scroll left"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div className="row-container" ref={rowRef} onScroll={handleScrollEvent}>
          {items.map((item) => {
            const isPlaylist = item.isPlaylist || item.type === 'playlist';
            const isWatchlisted = watchlist.some(w => w.id === item.id);
            const progress = progressMap[item.id] || 0;
            const thumb = item.thumbnailUrl || getThumbnailUrl(item.videoId || item.id, 'hq');

            // Format episode badge cleanly without word duplication
            let countLabel = 'PLAYLIST';
            if (item.episodesCount) {
              const countStr = String(item.episodesCount).toUpperCase();
              if (countStr.includes('EPISODES') || countStr.includes('LESSONS') || countStr.includes('TRACKS')) {
                countLabel = countStr;
              } else {
                countLabel = `${countStr} EPISODES`;
              }
            } else if (item.episodes && item.episodes.length > 0) {
              countLabel = `${item.episodes.length} EPISODES`;
            }

            return (
              <div 
                key={item.id} 
                className="media-card"
                onClick={() => onSelectMedia(item)}
              >
                <div className="card-image-wrapper">
                  <img 
                    src={thumb} 
                    alt={item.title} 
                    className="card-image"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop';
                    }}
                  />

                  <div className={`type-badge ${isPlaylist ? 'playlist' : 'video'}`}>
                    {isPlaylist ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Layers size={11} /> {countLabel}
                      </span>
                    ) : (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Video size={11} /> STREAM
                      </span>
                    )}
                  </div>

                  <div className="card-play-overlay">
                    <div className="play-bubble">
                      <Play fill="white" size={20} style={{ marginLeft: '2px' }} />
                    </div>

                    {/* Admin Action Bar on Hover */}
                    {isAdminAuthenticated && (
                      <div 
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          display: 'flex',
                          gap: '6px'
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {onSetFeatured && (
                          <button
                            onClick={() => onSetFeatured(item)}
                            style={{
                              background: 'rgba(0,0,0,0.85)',
                              color: 'var(--accent-gold)',
                              border: '1px solid rgba(255,255,255,0.3)',
                              borderRadius: '50%',
                              width: '30px',
                              height: '30px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer'
                            }}
                            title="Set as Featured Hero Banner"
                          >
                            <Star size={14} fill="var(--accent-gold)" />
                          </button>
                        )}
                        {onDeleteMedia && (
                          <button
                            onClick={() => onDeleteMedia(item.id)}
                            style={{
                              background: 'rgba(229, 9, 20, 0.9)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '50%',
                              width: '30px',
                              height: '30px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer'
                            }}
                            title="Delete from Platform"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {progress > 0 && (
                    <div className="progress-bar-container">
                      <div className="progress-bar-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
                    </div>
                  )}
                </div>

                <div className="card-info">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#46d369' }}>
                      {item.matchScore || '98% Match'}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                      {item.year || '2026'}
                    </span>
                  </div>

                  <h3 className="card-title">{item.title}</h3>

                  <div className="card-sub">
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                      {item.channelTitle || item.category || 'StreamFlix'}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWatchlist(item);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: isWatchlisted ? 'var(--accent-red)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '2px',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title={isWatchlisted ? 'Remove from My List' : 'Add to My List'}
                    >
                      {isWatchlisted ? <Check size={16} color="var(--accent-red)" /> : <Plus size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sleek Floating Glassmorphic Right Scroll Button */}
        {items.length > 3 && (
          <button 
            className="row-nav-btn right"
            onClick={() => handleScroll('right')}
            aria-label="Scroll right"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </div>
  );
}
