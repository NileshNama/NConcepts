import React, { useRef, useState } from 'react';
import { 
  ChevronLeft, ChevronRight, Play, Check, Plus, Layers, Video, Trash2, 
  Star, Sparkles, ThumbsUp, ChevronDown, Youtube 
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
  const [hoveredCardId, setHoveredCardId] = useState(null);

  const handleScroll = (direction) => {
    setHoveredCardId(null);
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

  const toggleLike = (e, id) => {
    e.stopPropagation();
    setLikedMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="media-row">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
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
          {items.map((item, idx) => {
            const isPlaylist = item.isPlaylist || item.type === 'playlist';
            const isWatchlisted = watchlist.some(w => w.id === item.id);
            const isLiked = !!likedMap[item.id];
            const progress = progressMap[item.id] || 0;
            const thumb = item.thumbnailUrl || getThumbnailUrl(item.videoId || item.id, 'hq');
            const isHovered = hoveredCardId === item.id;
            const isEndCard = idx > 0 && idx === items.length - 1;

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
                className={`media-card-wrapper ${isHovered ? 'hovered' : ''}`}
                onMouseEnter={() => setHoveredCardId(item.id)}
                onMouseLeave={() => setHoveredCardId(null)}
              >
                {/* Base Unhovered Media Poster Card */}
                <div 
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

                    {/* Red YouTube Brand Badge */}
                    <div className="youtube-brand-badge" title="YouTube Stream">
                      <Youtube size={22} color="#FF0000" fill="#FF0000" />
                    </div>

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

                  <div className="card-info-summary">
                    <h4 className="card-title-summary">{item.title}</h4>
                  </div>
                </div>

                {/* Instant Unclipped Netflix Hover Popover Overlay */}
                {isHovered && (
                  <div 
                    className="media-card-hover-popover"
                    style={{
                      left: isEndCard ? '-40px' : '-20px'
                    }}
                    onClick={() => onSelectMedia(item)}
                  >
                    <div className="popover-thumb-wrapper">
                      <img 
                        src={thumb} 
                        alt={item.title} 
                        className="popover-thumb-img"
                      />
                      {/* Red YouTube Brand Badge on Popover */}
                      <div className="youtube-brand-badge popover-badge" title="YouTube Stream">
                        <Youtube size={24} color="#FF0000" fill="#FF0000" />
                      </div>
                      
                      {/* Admin Action Buttons */}
                      {isAdminAuthenticated && (
                        <div 
                          className="popover-admin-bar"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {onSetFeatured && (
                            <button
                              className="admin-mini-btn gold"
                              onClick={() => onSetFeatured(item)}
                              title="Set as Featured Hero"
                            >
                              <Star size={13} fill="var(--accent-gold)" />
                            </button>
                          )}
                          {onDeleteMedia && (
                            <button
                              className="admin-mini-btn red"
                              onClick={() => onDeleteMedia(item.id)}
                              title="Delete Stream"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Interactive 4 Circular Button Bar matching user screenshot */}
                    <div className="popover-content-body">
                      <div className="popover-action-buttons">
                        <div className="action-buttons-left">
                          {/* ⚪ White Circular Play Button */}
                          <button 
                            className="netflix-round-btn play-white"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectMedia(item);
                            }}
                            title="Play Stream"
                          >
                            <Play fill="black" color="black" size={18} style={{ marginLeft: '2px' }} />
                          </button>

                          {/* 🔘 Checkmark / Plus Button */}
                          <button 
                            className={`netflix-round-btn ${isWatchlisted ? 'active-list' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWatchlist(item);
                            }}
                            title={isWatchlisted ? 'In My List' : 'Add to My List'}
                          >
                            {isWatchlisted ? <Check size={18} color="white" /> : <Plus size={18} color="white" />}
                          </button>

                          {/* 🔘 Thumbs Up Button */}
                          <button 
                            className={`netflix-round-btn ${isLiked ? 'active-like' : ''}`}
                            onClick={(e) => toggleLike(e, item.id)}
                            title={isLiked ? 'Liked' : 'Like Stream'}
                          >
                            <ThumbsUp size={16} color={isLiked ? 'var(--accent-red)' : 'white'} fill={isLiked ? 'var(--accent-red)' : 'none'} />
                          </button>
                        </div>

                        {/* 🔘 Down Chevron Expand Button */}
                        <div className="action-buttons-right">
                          <button 
                            className="netflix-round-btn expand-chevron"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectMedia(item);
                            }}
                            title="More Info"
                          >
                            <ChevronDown size={18} color="white" />
                          </button>
                        </div>
                      </div>

                      {/* Specs Row */}
                      <div className="popover-specs-row">
                        <span className="match-score">{item.matchScore || '98% Match'}</span>
                        <span className="rating-pill">{item.rating || 'HD'}</span>
                        <span className="year-spec">{item.year || '2026'}</span>
                      </div>

                      {/* Title & Channel Sub */}
                      <h4 className="popover-title">{item.title}</h4>
                      <p className="popover-channel">{item.channelTitle || item.category || 'NVideos Stream'}</p>

                      {/* Red Progress Bar */}
                      {progress > 0 && (
                        <div className="popover-progress-container">
                          <div className="popover-progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
                          <span className="popover-progress-text">{progress}% watched</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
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
