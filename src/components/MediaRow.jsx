import React, { useRef, useState, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Play, Check, Plus, Layers, Video, Trash2, 
  Star, Sparkles, ThumbsUp, ChevronDown, Volume2, VolumeX 
} from 'lucide-react';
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
  const [likedMap, setLikedMap] = useState({});
  const [hoveredItem, setHoveredItem] = useState(null);
  const [hoverPos, setHoverPos] = useState(null);
  const hoverTimeoutRef = useRef(null);

  const handleScroll = (direction) => {
    setHoveredItem(null);
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      rowRef.current.scrollTo({ left: scrollLeft + scrollAmount, behavior: 'smooth' });
    }
  };

  const handleScrollEvent = () => {
    setHoveredItem(null);
    if (rowRef.current) {
      setShowLeftArrow(rowRef.current.scrollLeft > 20);
    }
  };

  const toggleLike = (e, id) => {
    e.stopPropagation();
    setLikedMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMouseEnterCard = (e, item) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    
    const rect = e.currentTarget.getBoundingClientRect();
    const popoverWidth = 310;
    
    let left = rect.left - 25;
    if (left < 10) left = 10;
    if (left + popoverWidth > window.innerWidth - 10) {
      left = window.innerWidth - popoverWidth - 10;
    }

    let top = rect.top - 24;
    // If top popover overflows past navbar (56px)
    if (top < 60) {
      top = rect.top - 10;
    }

    hoverTimeoutRef.current = setTimeout(() => {
      setHoverPos({ top, left, width: popoverWidth });
      setHoveredItem(item);
    }, 180);
  };

  const handleMouseLeaveCard = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setHoveredItem(null);
  };

  // Auto-dismiss hover popover on window scroll
  useEffect(() => {
    const handleWindowScroll = () => setHoveredItem(null);
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, []);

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
            const progress = progressMap[item.id] || 0;
            const thumb = item.thumbnailUrl || getThumbnailUrl(item.videoId || item.id, 'hq');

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
                className="media-card-wrapper"
                onMouseEnter={(e) => handleMouseEnterCard(e, item)}
                onMouseLeave={handleMouseLeaveCard}
                onClick={() => onSelectMedia(item)}
              >
                {/* Base Unhovered Clean Netflix Poster Card */}
                <div className="media-card">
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

                    {/* Red N Netflix Brand Badge */}
                    <div className="netflix-brand-badge">N</div>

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

                    {progress > 0 && (
                      <div className="progress-bar-container">
                        <div className="progress-bar-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Viewport Fixed Positioned Unclipped Netflix Hover Popover Overlay */}
        {hoveredItem && hoverPos && (
          <div 
            className="media-card-hover-popover fixed-viewport"
            style={{
              position: 'fixed',
              top: `${hoverPos.top}px`,
              left: `${hoverPos.left}px`,
              width: `${hoverPos.width}px`,
              zIndex: 9999
            }}
            onMouseEnter={() => {
              if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
            }}
            onMouseLeave={handleMouseLeaveCard}
            onClick={() => onSelectMedia(hoveredItem)}
          >
            <div className="popover-thumb-wrapper">
              <img 
                src={hoveredItem.thumbnailUrl || getThumbnailUrl(hoveredItem.videoId || hoveredItem.id, 'hq')} 
                alt={hoveredItem.title} 
                className="popover-thumb-img"
              />
              <div className="netflix-brand-badge popover-badge">N</div>
              
              {/* Admin Action Buttons */}
              {isAdminAuthenticated && (
                <div 
                  className="popover-admin-bar"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onSetFeatured && (
                    <button
                      className="admin-mini-btn gold"
                      onClick={() => onSetFeatured(hoveredItem)}
                      title="Set as Featured Hero"
                    >
                      <Star size={13} fill="var(--accent-gold)" />
                    </button>
                  )}
                  {onDeleteMedia && (
                    <button
                      className="admin-mini-btn red"
                      onClick={() => onDeleteMedia(hoveredItem.id)}
                      title="Delete Stream"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Button Action Bar matching user screenshot */}
            <div className="popover-content-body">
              <div className="popover-action-buttons">
                <div className="action-buttons-left">
                  {/* ⚪ White Circular Play Button */}
                  <button 
                    className="netflix-round-btn play-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectMedia(hoveredItem);
                    }}
                    title="Play Stream"
                  >
                    <Play fill="black" color="black" size={18} style={{ marginLeft: '2px' }} />
                  </button>

                  {/* 🔘 Checkmark / Plus Button */}
                  <button 
                    className={`netflix-round-btn ${watchlist.some(w => w.id === hoveredItem.id) ? 'active-list' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWatchlist(hoveredItem);
                    }}
                    title={watchlist.some(w => w.id === hoveredItem.id) ? 'In My List' : 'Add to My List'}
                  >
                    {watchlist.some(w => w.id === hoveredItem.id) ? <Check size={18} color="white" /> : <Plus size={18} color="white" />}
                  </button>

                  {/* 🔘 Thumbs Up Button */}
                  <button 
                    className={`netflix-round-btn ${likedMap[hoveredItem.id] ? 'active-like' : ''}`}
                    onClick={(e) => toggleLike(e, hoveredItem.id)}
                    title={likedMap[hoveredItem.id] ? 'Liked' : 'Like Stream'}
                  >
                    <ThumbsUp size={16} color={likedMap[hoveredItem.id] ? 'var(--accent-red)' : 'white'} fill={likedMap[hoveredItem.id] ? 'var(--accent-red)' : 'none'} />
                  </button>
                </div>

                {/* 🔘 Down Chevron Expand Button */}
                <div className="action-buttons-right">
                  <button 
                    className="netflix-round-btn expand-chevron"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectMedia(hoveredItem);
                    }}
                    title="More Info"
                  >
                    <ChevronDown size={18} color="white" />
                  </button>
                </div>
              </div>

              {/* Specs Row */}
              <div className="popover-specs-row">
                <span className="match-score">{hoveredItem.matchScore || '98% Match'}</span>
                <span className="rating-pill">{hoveredItem.rating || 'HD'}</span>
                <span className="year-spec">{hoveredItem.year || '2026'}</span>
              </div>

              {/* Title & Channel Sub */}
              <h4 className="popover-title">{hoveredItem.title}</h4>
              <p className="popover-channel">{hoveredItem.channelTitle || hoveredItem.category || 'NVideos Stream'}</p>

              {/* Red Progress Bar */}
              {progressMap[hoveredItem.id] > 0 && (
                <div className="popover-progress-container">
                  <div className="popover-progress-fill" style={{ width: `${Math.min(progressMap[hoveredItem.id], 100)}%` }} />
                  <span className="popover-progress-text">{progressMap[hoveredItem.id]}% watched</span>
                </div>
              )}
            </div>
          </div>
        )}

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
