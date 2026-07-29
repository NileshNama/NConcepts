import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Play, Layers, Video, User, CornerDownLeft, Sparkles } from 'lucide-react';
import { getThumbnailUrl } from '../utils/youtubeHelper';

export default function NotionSearchModal({ 
  isOpen, 
  onClose, 
  mediaList = [], 
  onSelectMedia,
  onSelectInstructor
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filter media based on live query matching title, channelTitle, category, description, and tags
  const results = React.useMemo(() => {
    if (!query.trim()) return mediaList.slice(0, 5); // Show top 5 recommended streams when empty

    const q = query.toLowerCase().trim();
    return mediaList.filter(item => {
      const matchesTitle = item.title.toLowerCase().includes(q);
      const matchesChannel = item.channelTitle?.toLowerCase().includes(q);
      const matchesDesc = item.description?.toLowerCase().includes(q);
      const matchesCategory = item.category?.toLowerCase().includes(q);
      const matchesTags = item.tags?.some(t => t.toLowerCase().includes(q));

      return matchesTitle || matchesChannel || matchesDesc || matchesCategory || matchesTags;
    });
  }, [query, mediaList]);

  if (!isOpen) return null;

  return (
    <div className="notion-search-overlay" onClick={onClose}>
      <div className="notion-search-container" onClick={(e) => e.stopPropagation()}>
        {/* Top Notion Search Header */}
        <div className="notion-search-header">
          <Search size={18} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search streams, courses, playlists, or instructors..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="notion-search-input"
          />
          {query && (
            <button 
              onClick={() => setQuery('')} 
              className="notion-clear-btn"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
          <span className="notion-esc-tag">ESC</span>
        </div>

        {/* Notion Results Body */}
        <div className="notion-results-body">
          <div className="notion-results-label">
            {query.trim() ? `SEARCH RESULTS (${results.length})` : 'TOP SUGGESTED COURSES & PATHS'}
          </div>

          {results.length > 0 ? (
            <div className="notion-results-list">
              {results.map((item) => {
                const isPlaylist = item.isPlaylist || item.type === 'playlist';
                const thumb = item.thumbnailUrl || getThumbnailUrl(item.videoId || item.id, 'hq');

                return (
                  <div
                    key={item.id}
                    className="notion-result-card"
                    onClick={() => {
                      onSelectMedia(item);
                      onClose();
                    }}
                  >
                    <div className="notion-result-thumb-wrapper">
                      <img src={thumb} alt={item.title} className="notion-result-thumb" />
                      <div className="notion-result-play">
                        <Play fill="white" size={14} style={{ marginLeft: '1px' }} />
                      </div>
                    </div>

                    <div className="notion-result-info">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                        <span className={`type-badge ${isPlaylist ? 'playlist' : 'video'}`} style={{ position: 'static', padding: '1px 6px', fontSize: '0.62rem' }}>
                          {isPlaylist ? 'SERIES' : 'STREAM'}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                          {item.category || 'Web Development'}
                        </span>
                      </div>

                      <h4 className="notion-result-title">{item.title}</h4>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        <User size={12} color="var(--accent-red)" />
                        <span>{item.channelTitle || 'freeCodeCamp.org'}</span>
                        <span>•</span>
                        <span style={{ color: '#46d369', fontWeight: '700' }}>{item.matchScore || '98% Match'}</span>
                      </div>
                    </div>

                    <div className="notion-select-action">
                      <span>Jump to</span>
                      <CornerDownLeft size={13} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="notion-empty-state">
              <Search size={36} style={{ color: 'var(--text-muted)', marginBottom: '8px', opacity: 0.6 }} />
              <p style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                No streams or courses found
              </p>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Try searching for "React", "AI", "Fireship", or "JavaScript"
              </p>
            </div>
          )}
        </div>

        {/* Notion Footer Keyboard Guide */}
        <div className="notion-search-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span className="notion-key-pill">ESC</span> to close
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span className="notion-key-pill">↵</span> to select
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '800', color: 'var(--accent-red)' }}>
            <Sparkles size={13} />
            <span>NOTION SPOTLIGHT NVIDEOS PRO SEARCH</span>
          </div>
        </div>
      </div>
    </div>
  );
}
