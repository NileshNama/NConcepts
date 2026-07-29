import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Play, Pause, Plus, Check, Share2, Layers, Tv, Clock, Sparkles, 
  SkipForward, RotateCcw, RotateCw, Volume2, VolumeX, Maximize, 
  Minimize, ArrowLeft, Flag, Gauge, Film, Monitor
} from 'lucide-react';
import { getEmbedUrl, getThumbnailUrl } from '../utils/youtubeHelper';

export default function VideoModalPlayer({ 
  item, 
  onClose, 
  watchlist = [], 
  onToggleWatchlist,
  recommendations = []
}) {
  if (!item) return null;

  // Lock background body scroll while modal is open
  useEffect(() => {
    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  // Screen View Modes: 'modal' | 'theater' | 'fullscreen'
  const [screenMode, setScreenMode] = useState('modal');
  const [controlsVisible, setControlsVisible] = useState(true);
  
  const isPlaylist = item.isPlaylist || item.type === 'playlist';
  
  // Filter out any legacy dummy episode IDs (e.g. dQw4w9WgXcQ / ep-c1)
  const episodes = (item.episodes || []).filter(ep => ep.videoId !== 'dQw4w9WgXcQ' && ep.id !== 'ep-c1');
  
  // Track active episode if playlist
  const [currentEpisodeIndex, setCurrentEpisodeIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showEpisodesDrawer, setShowEpisodesDrawer] = useState(false);
  const [copied, setCopied] = useState(false);

  const containerRef = useRef(null);
  const inactivityTimerRef = useRef(null);

  const activeEpisode = isPlaylist && episodes.length > 0 ? episodes[currentEpisodeIndex] : null;
  const isWatchlisted = watchlist.some(w => w.id === item.id);
  const hasNextEpisode = isPlaylist && currentEpisodeIndex < episodes.length - 1;

  // Next Episode Handler
  const handleNextEpisode = () => {
    if (hasNextEpisode) {
      setCurrentEpisodeIndex(prev => prev + 1);
      setIsPlaying(true);
    }
  };

  // Previous Episode Handler
  const handlePrevEpisode = () => {
    if (isPlaylist && currentEpisodeIndex > 0) {
      setCurrentEpisodeIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  };

  // Automatic Sequential Auto-Playback Listener for YouTube iFrame ENDED event (playerState === 0)
  useEffect(() => {
    const handleYouTubeMessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        // YouTube JS API postMessage: infoDelivery event with playerState 0 (ENDED)
        if (data && data.event === 'infoDelivery' && data.info) {
          if (data.info.playerState === 0) {
            if (hasNextEpisode) {
              handleNextEpisode();
            }
          }
        }
      } catch (err) {
        // Ignore non-JSON postMessage events
      }
    };

    window.addEventListener('message', handleYouTubeMessage);
    return () => window.removeEventListener('message', handleYouTubeMessage);
  }, [hasNextEpisode, currentEpisodeIndex]);

  // Derive embed URL based on active episode or video (Fallback to playlist item if activeEpisode is absent)
  const activeMediaItem = activeEpisode ? {
    id: activeEpisode.videoId,
    videoId: activeEpisode.videoId,
    type: 'video'
  } : item;

  const embedUrl = getEmbedUrl(activeMediaItem, { 
    autoplay: isPlaying ? 1 : 0, 
    mute: isMuted ? 1 : 0,
    controls: 1
  });

  // Handle native browser HTML5 Fullscreen API
  const handleToggleFullscreen = () => {
    if (screenMode === 'fullscreen') {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => console.log(err));
      }
      setScreenMode('modal');
    } else {
      if (containerRef.current && containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(err => console.log(err));
      }
      setScreenMode('fullscreen');
    }
  };

  // Listen to native browser ESC key or fullscreenchange event
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && screenMode === 'fullscreen') {
        setScreenMode('modal');
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [screenMode]);

  // Motion Auto-Fade Engine: Auto-hide top & bottom controls & mouse cursor after 2.5 seconds of inactivity
  const triggerActivity = () => {
    setControlsVisible(true);
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    
    if (screenMode === 'fullscreen' || screenMode === 'theater') {
      inactivityTimerRef.current = setTimeout(() => {
        if (!showSpeedMenu && !showEpisodesDrawer) {
          setControlsVisible(false);
        }
      }, 2500);
    }
  };

  // Start inactivity timer when changing screen mode or toggling menus
  useEffect(() => {
    triggerActivity();
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [screenMode, showSpeedMenu, showEpisodesDrawer]);

  const handleShare = () => {
    const urlToShare = activeEpisode 
      ? `https://youtu.be/${activeEpisode.videoId}` 
      : (item.videoId ? `https://youtu.be/${item.videoId}` : window.location.href);
    
    navigator.clipboard.writeText(urlToShare);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div 
      className={`modal-overlay ${screenMode}-mode`} 
      onClick={() => {
        if (screenMode === 'fullscreen' && document.fullscreenElement) {
          document.exitFullscreen().catch(err => console.log(err));
        }
        onClose();
      }}
    >
      <div 
        ref={containerRef}
        className={`modal-content netflix-modal-container ${screenMode}-container ${(!controlsVisible && screenMode !== 'modal') ? 'hide-cursor' : ''}`} 
        onClick={(e) => {
          e.stopPropagation();
          triggerActivity();
        }}
        onMouseMove={triggerActivity}
        onTouchStart={triggerActivity}
      >
        {/* Dedicated Modal Top Header Bar */}
        {screenMode === 'modal' && (
          <div className="modal-top-header">
            <div className="modal-header-title">
              <Play fill="var(--accent-red)" color="var(--accent-red)" size={16} />
              <span>NVIDEOS STREAM CINEMA</span>
            </div>
            <button className="btn-icon modal-close-btn-header" onClick={onClose} aria-label="Close modal">
              <X size={18} />
            </button>
          </div>
        )}

        {/* Netflix Top Player Bar (Visible ONLY in Fullscreen / Theater Mode) */}
        {screenMode !== 'modal' && (
          <div className={`netflix-top-bar ${controlsVisible ? 'visible' : 'hidden'}`}>
            <button 
              className="netflix-icon-btn" 
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(err => console.log(err));
                }
                setScreenMode('modal');
              }} 
              title="Back to Preview Modal"
            >
              <ArrowLeft size={24} />
            </button>
            
            <div className="netflix-top-title">
              {activeEpisode ? `${item.title} — ${activeEpisode.title}` : item.title}
            </div>

            <button className="netflix-icon-btn" onClick={handleToggleFullscreen} title="Toggle Fullscreen">
              {screenMode === 'fullscreen' ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
          </div>
        )}

        {/* Clean 16:9 Video Player Container with Custom Streaming Controls */}
        <div className={`player-wrapper ${screenMode}-wrapper`}>
          <iframe
            src={embedUrl}
            title={item.title}
            className="player-iframe"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          />

          {/* Our Custom Fullscreen Control Bar Overlay */}
          {(screenMode === 'fullscreen' || screenMode === 'theater') && (
            <div className={`netflix-custom-control-bar ${controlsVisible ? 'visible' : 'hidden'}`}>
              <div className="netflix-control-left">
                {/* Play / Pause Toggle */}
                <button 
                  className="netflix-control-btn"
                  onClick={() => setIsPlaying(!isPlaying)}
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause size={22} fill="white" /> : <Play size={22} fill="white" />}
                </button>

                {/* Rewind 10 Seconds */}
                <button className="netflix-control-btn" title="Rewind 10 Seconds">
                  <RotateCcw size={22} />
                </button>

                {/* Skip Forward 10 Seconds */}
                <button className="netflix-control-btn" title="Forward 10 Seconds">
                  <RotateCw size={22} />
                </button>

                {/* Next Episode Button in Control Bar */}
                {hasNextEpisode && (
                  <button 
                    className="netflix-control-btn" 
                    onClick={handleNextEpisode}
                    title="Next Episode in Sequence"
                    style={{ background: 'var(--accent-red)', borderRadius: '50%', padding: '6px' }}
                  >
                    <SkipForward size={20} fill="white" />
                  </button>
                )}

                {/* Mute / Volume */}
                <button 
                  className="netflix-control-btn" 
                  onClick={() => setIsMuted(!isMuted)}
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
                </button>
              </div>

              {/* Center Stream Title */}
              <div className="netflix-control-center">
                <span className="control-title-text">
                  {activeEpisode ? `${item.title} E${currentEpisodeIndex + 1} ${activeEpisode.title}` : item.title}
                </span>
              </div>

              <div className="netflix-control-right">
                {/* Episodes Drawer Toggle (For Playlists) */}
                {isPlaylist && (
                  <button 
                    className="netflix-control-btn"
                    onClick={() => setShowEpisodesDrawer(!showEpisodesDrawer)}
                    title="Episodes Selector"
                  >
                    <Layers size={22} />
                  </button>
                )}

                {/* Playback Speed Selector */}
                <div style={{ position: 'relative' }}>
                  <button 
                    className="netflix-control-btn"
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    title="Playback Speed"
                  >
                    <Gauge size={22} />
                  </button>

                  {showSpeedMenu && (
                    <div className="speed-popover-menu">
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map((spd) => (
                        <button
                          key={spd}
                          className={`speed-option ${playbackSpeed === spd ? 'active' : ''}`}
                          onClick={() => {
                            setPlaybackSpeed(spd);
                            setShowSpeedMenu(false);
                          }}
                        >
                          {spd === 1 ? 'Normal' : `${spd}x`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Screen View Mode Switcher */}
                <button 
                  className="netflix-control-btn" 
                  onClick={handleToggleFullscreen}
                  title={screenMode === 'fullscreen' ? 'Exit Fullscreen' : 'Enter Native Fullscreen'}
                >
                  {screenMode === 'modal' && <Monitor size={22} />}
                  {screenMode === 'theater' && <Maximize size={22} />}
                  {screenMode === 'fullscreen' && <Minimize size={22} />}
                </button>
              </div>
            </div>
          )}

          {/* Quick Episodes Drawer Popup */}
          {showEpisodesDrawer && isPlaylist && (
            <div className="episodes-drawer-popup">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ fontWeight: '800', fontSize: '1rem', color: 'white' }}>Episodes List</h4>
                <button className="btn-icon" onClick={() => setShowEpisodesDrawer(false)} style={{ width: '28px', height: '28px' }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
                {episodes.map((ep, idx) => (
                  <div 
                    key={ep.id || idx}
                    onClick={() => {
                      setCurrentEpisodeIndex(idx);
                      setShowEpisodesDrawer(false);
                    }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '4px',
                      background: idx === currentEpisodeIndex ? 'rgba(235, 87, 87, 0.2)' : 'transparent',
                      color: idx === currentEpisodeIndex ? 'var(--accent-red)' : 'white',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      marginBottom: '4px',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span>{idx + 1}. {ep.title}</span>
                    <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{ep.duration || '15:00'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Netflix Details Section (Visible in Modal & Theater Modes) */}
        {screenMode !== 'fullscreen' && (
          <div className="modal-body">
            <div className="netflix-details-grid">
              {/* Left Column: Specs, Title, Toolbar, Description */}
              <div className="netflix-details-left">
                <div className="netflix-specs-bar">
                  <span className="match-score">{item.matchScore || '98% Match'}</span>
                  <span className="year-spec">{item.year || '2026'}</span>
                  <span className="rating-badge">{item.rating || 'TV-MA'}</span>
                  <span className="badge-pill">4K ULTRA HD</span>
                  <span className="badge-pill">5.1 AUDIO</span>
                  <span className="duration-spec">
                    {isPlaylist ? `${episodes.length} Episodes` : item.duration || '45m'}
                  </span>
                </div>

                <h2 className="netflix-title">
                  {activeEpisode ? activeEpisode.title : item.title}
                </h2>

                <div className="netflix-action-toolbar">
                  <button className="btn btn-danger" onClick={handleToggleFullscreen}>
                    <Play fill="white" size={18} />
                    <span>Fullscreen Cinema</span>
                  </button>

                  {/* Prominent Next Episode Action Button for Playlists */}
                  {hasNextEpisode && (
                    <button 
                      className="btn btn-primary" 
                      onClick={handleNextEpisode}
                      style={{ background: 'var(--accent-blue)', boxShadow: '0 4px 14px rgba(2, 136, 209, 0.35)' }}
                    >
                      <SkipForward size={18} fill="white" />
                      <span>Next Episode</span>
                    </button>
                  )}

                  <button 
                    className="btn btn-secondary"
                    onClick={() => setScreenMode(screenMode === 'theater' ? 'modal' : 'theater')}
                  >
                    <Monitor size={18} />
                    <span>{screenMode === 'theater' ? 'Exit Theater' : 'Theater Mode'}</span>
                  </button>

                  <button 
                    className={`btn btn-secondary ${isWatchlisted ? 'active' : ''}`}
                    onClick={() => onToggleWatchlist(item)}
                  >
                    {isWatchlisted ? <Check size={18} color="var(--accent-red)" /> : <Plus size={18} />}
                    <span>{isWatchlisted ? 'In My List' : 'My List'}</span>
                  </button>

                  <button className="btn btn-secondary" onClick={handleShare} title="Share video link">
                    <Share2 size={18} />
                    <span>{copied ? 'Link Copied!' : 'Share'}</span>
                  </button>
                </div>

                <p className="netflix-synopsis">
                  {activeEpisode ? activeEpisode.description : item.description}
                </p>
              </div>

              {/* Right Column: Meta Info */}
              <div className="netflix-details-right">
                <div className="meta-info-item">
                  <span className="meta-label">Creator / Channel:</span>
                  <span className="meta-value">{item.channelTitle || 'Programming with Mosh'}</span>
                </div>

                <div className="meta-info-item">
                  <span className="meta-label">Category:</span>
                  <span className="meta-value">{item.category}</span>
                </div>

                {item.tags && item.tags.length > 0 && (
                  <div className="meta-info-item">
                    <span className="meta-label">Tags & Topics:</span>
                    <div className="netflix-tags-container">
                      {item.tags.map((tag, idx) => (
                        <span key={idx} className="netflix-tag-chip">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Ultra-Modern Glassmorphic Netflix Episodes List */}
            {isPlaylist && episodes.length > 0 && (
              <div className="episodes-section">
                <div className="episodes-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Layers size={22} color="var(--accent-red)" />
                    <span>Episodes & Modules</span>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    Season 1 • {episodes.length} Episodes
                  </span>
                </div>

                <div className="netflix-episodes-list">
                  {episodes.map((ep, idx) => {
                    const isActive = idx === currentEpisodeIndex;
                    const epThumb = getThumbnailUrl(ep.videoId, 'hq');

                    return (
                      <div 
                        key={ep.id || idx}
                        className={`netflix-episode-card ${isActive ? 'active' : ''}`}
                        onClick={() => setCurrentEpisodeIndex(idx)}
                      >
                        <div className="episode-number">{idx + 1}</div>
                        <div className="episode-thumb-wrapper">
                          <img 
                            src={epThumb} 
                            alt={ep.title} 
                            className="episode-thumb"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop';
                            }} 
                          />
                          <div className="episode-play-icon">
                            <Play fill="white" size={18} />
                          </div>
                        </div>
                        <div className="episode-details">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <h4 className="episode-title">{ep.title}</h4>
                              {isActive && (
                                <span className="now-playing-pill">
                                  <Play fill="currentColor" size={10} />
                                  <span>NOW PLAYING</span>
                                </span>
                              )}
                            </div>
                            <span className="episode-duration-badge">{ep.duration || '15:00'}</span>
                          </div>
                          <p className="episode-desc">{ep.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
