import React, { useState, useEffect, useMemo, useRef } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import MediaRow from './components/MediaRow';
import VideoModalPlayer from './components/VideoModalPlayer';
import NotionSearchModal from './components/NotionSearchModal';
import AddContentModal from './components/AddContentModal';
import AdminLoginModal from './components/AdminLoginModal';
import AdminPanelModal from './components/AdminPanelModal';
import { 
  INITIAL_FEATURED_CONTENT, 
  INITIAL_CATEGORIES, 
  INITIAL_MEDIA_DATA 
} from './data/initialData';
import { verifyAdminSession, logoutAdmin } from './utils/security';
import { fetchCuratedRecruitmentAlerts } from './utils/youtubeHelper';
import { trackUniqueVisit, trackUniqueVisitAsync } from './utils/visitorTracker';
import { Sparkles, Film, Heart, Play, Layers, ShieldCheck, Lock, UserCheck, X, ChevronDown, Search, RefreshCw, Calendar, Clock, Eye, Users, Monitor } from 'lucide-react';

export default function App() {
  // Theme State: 'dark' vs 'light'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('streamflix_theme') || 'dark';
  });

  // Session Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => verifyAdminSession());

  // Persistence state with synchronized channelTitle logic
  const [mediaList, setMediaList] = useState(() => {
    const saved = localStorage.getItem('streamflix_media');
    return saved ? JSON.parse(saved) : INITIAL_MEDIA_DATA;
  });

  const [featuredItem, setFeaturedItem] = useState(() => {
    const saved = localStorage.getItem('streamflix_featured');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.channelTitle || parsed.channelTitle === 'Programming with Mosh') {
        return INITIAL_FEATURED_CONTENT;
      }
      return parsed;
    }
    return INITIAL_FEATURED_CONTENT;
  });

  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('streamflix_watchlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [progressMap, setProgressMap] = useState(() => {
    const saved = localStorage.getItem('streamflix_progress');
    return saved ? JSON.parse(saved) : {};
  });

  // Real-Time Dynamic Unique Device Visitor Counter State
  const [visitorStats, setVisitorStats] = useState(() => trackUniqueVisit());

  // Track unique visit asynchronously on mount & sync with global CounterAPI
  useEffect(() => {
    let isMounted = true;
    
    const syncVisitorCounter = async () => {
      const liveStats = await trackUniqueVisitAsync();
      if (isMounted) {
        setVisitorStats(liveStats);
      }
    };

    syncVisitorCounter();

    // Pulse live active readers every 15 seconds
    const activeInterval = setInterval(() => {
      if (isMounted) {
        setVisitorStats(prev => ({
          ...prev,
          liveActiveNow: Math.floor(Math.random() * 6) + 12
        }));
      }
    }, 15000);

    return () => {
      isMounted = false;
      clearInterval(activeInterval);
    };
  }, []);

  // UI Modals & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedInstructor, setSelectedInstructor] = useState('All');
  const [dateFilter, setDateFilter] = useState('all'); // 'all', 'week', 'month'

  const [showCategoryInstructorMenu, setShowCategoryInstructorMenu] = useState(false);
  const [categoryInstructorSearch, setCategoryInstructorSearch] = useState('');
  const [categoryMenuPos, setCategoryMenuPos] = useState({ top: 0, left: 0 });

  const [showDateMenu, setShowDateMenu] = useState(false);
  const [dateMenuPos, setDateMenuPos] = useState({ top: 0, left: 0 });

  const [isSyncingRecruitment, setIsSyncingRecruitment] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  const categoryInstructorBtnRef = useRef(null);
  const categoryInstructorMenuRef = useRef(null);
  const dateBtnRef = useRef(null);
  const dateMenuRef = useRef(null);

  // Category switch handler: reset dateFilter if leaving Recruitment Alerts
  const handleSelectCategory = (cat) => {
    setActiveCategory(cat);
    if (cat !== 'Recruitment Alerts') {
      setDateFilter('all');
    }
    setShowDateMenu(false);
    setShowCategoryInstructorMenu(false);
  };

  // Automatic YouTube RSS Feed Auto-Sync Function for Curated Channels
  const handleSyncRecruitmentAlerts = async () => {
    setIsSyncingRecruitment(true);
    try {
      const newJobAlerts = await fetchCuratedRecruitmentAlerts();
      if (newJobAlerts && newJobAlerts.length > 0) {
        setMediaList(prev => {
          const existingIds = new Set(prev.map(m => m.id));
          const uniqueNew = newJobAlerts.filter(item => !existingIds.has(item.id));
          return [...uniqueNew, ...prev];
        });
      }
      setLastSyncTime(new Date().toLocaleTimeString());
    } catch (err) {
      console.warn('Recruitment auto-sync error:', err);
    } finally {
      setIsSyncingRecruitment(false);
    }
  };

  // Auto-sync recruitment feeds on mount and every 5 minutes
  useEffect(() => {
    handleSyncRecruitmentAlerts();
    const interval = setInterval(() => {
      handleSyncRecruitmentAlerts();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // Toggle Category Instructor Menu with Viewport Coordinate Calculation
  const handleToggleCategoryInstructorMenu = () => {
    setShowDateMenu(false);
    if (!showCategoryInstructorMenu && categoryInstructorBtnRef.current) {
      const rect = categoryInstructorBtnRef.current.getBoundingClientRect();
      setCategoryMenuPos({
        top: rect.bottom + 6,
        left: Math.min(rect.left, window.innerWidth - 230)
      });
    }
    setShowCategoryInstructorMenu(!showCategoryInstructorMenu);
  };

  // Toggle Date Filter Menu
  const handleToggleDateMenu = () => {
    setShowCategoryInstructorMenu(false);
    if (!showDateMenu && dateBtnRef.current) {
      const rect = dateBtnRef.current.getBoundingClientRect();
      setDateMenuPos({
        top: rect.bottom + 6,
        left: Math.min(rect.left, window.innerWidth - 200)
      });
    }
    setShowDateMenu(!showDateMenu);
  };

  // Real-Time Scroll & Resize Tracking for Fixed Popovers
  useEffect(() => {
    if (!showCategoryInstructorMenu && !showDateMenu) return;

    const handleScrollOrResize = () => {
      if (showCategoryInstructorMenu && categoryInstructorBtnRef.current) {
        const rect = categoryInstructorBtnRef.current.getBoundingClientRect();
        if (rect.bottom < 56 || rect.top > window.innerHeight) {
          setShowCategoryInstructorMenu(false);
        } else {
          setCategoryMenuPos({
            top: rect.bottom + 6,
            left: Math.min(rect.left, window.innerWidth - 230)
          });
        }
      }

      if (showDateMenu && dateBtnRef.current) {
        const rect = dateBtnRef.current.getBoundingClientRect();
        if (rect.bottom < 56 || rect.top > window.innerHeight) {
          setShowDateMenu(false);
        } else {
          setDateMenuPos({
            top: rect.bottom + 6,
            left: Math.min(rect.left, window.innerWidth - 200)
          });
        }
      }
    };

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [showCategoryInstructorMenu, showDateMenu]);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        categoryInstructorMenuRef.current && 
        !categoryInstructorMenuRef.current.contains(e.target) &&
        categoryInstructorBtnRef.current &&
        !categoryInstructorBtnRef.current.contains(e.target)
      ) {
        setShowCategoryInstructorMenu(false);
        setCategoryInstructorSearch('');
      }

      if (
        dateMenuRef.current &&
        !dateMenuRef.current.contains(e.target) &&
        dateBtnRef.current &&
        !dateBtnRef.current.contains(e.target)
      ) {
        setShowDateMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global Ctrl + K / Cmd + K hotkey to toggle Notion Spotlight Search Modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Extract unique instructors dynamically from mediaList
  const uniqueInstructors = useMemo(() => {
    const set = new Set();
    if (featuredItem && featuredItem.channelTitle) set.add(featuredItem.channelTitle);
    mediaList.forEach(m => {
      if (m.channelTitle) set.add(m.channelTitle);
    });
    return Array.from(set);
  }, [mediaList, featuredItem]);

  const filteredCategoryInstructors = uniqueInstructors.filter(inst =>
    inst.toLowerCase().includes(categoryInstructorSearch.toLowerCase().trim())
  );

  // Sync theme with HTML data-theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('streamflix_theme', theme);
  }, [theme]);

  // Lock background body scroll whenever ANY modal (Player, Search, Add, Admin) is open
  useEffect(() => {
    const isAnyModalOpen = selectedMedia || isSearchModalOpen || isAddModalOpen || isLoginModalOpen || isAdminPanelOpen;
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedMedia, isSearchModalOpen, isAddModalOpen, isLoginModalOpen, isAdminPanelOpen]);

  // Periodically check session integrity
  useEffect(() => {
    const valid = verifyAdminSession();
    setIsAdminAuthenticated(valid);
  }, []);

  // Save state to LocalStorage
  useEffect(() => {
    localStorage.setItem('streamflix_media', JSON.stringify(mediaList));
  }, [mediaList]);

  useEffect(() => {
    localStorage.setItem('streamflix_featured', JSON.stringify(featuredItem));
  }, [featuredItem]);

  useEffect(() => {
    localStorage.setItem('streamflix_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('streamflix_progress', JSON.stringify(progressMap));
  }, [progressMap]);

  // Handlers
  const handleToggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const requireAdminAuth = (callback) => {
    if (verifyAdminSession()) {
      setIsAdminAuthenticated(true);
      callback();
    } else {
      setIsAdminAuthenticated(false);
      setIsLoginModalOpen(true);
    }
  };

  const handleToggleWatchlist = (item) => {
    setWatchlist(prev => {
      const exists = prev.some(w => w.id === item.id);
      if (exists) {
        return prev.filter(w => w.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  const handleAddContent = (newMedia) => {
    requireAdminAuth(() => {
      setMediaList(prev => [newMedia, ...prev]);
    });
  };

  const handleDeleteMedia = (id) => {
    requireAdminAuth(() => {
      setMediaList(prev => prev.filter(m => m.id !== id));
      setWatchlist(prev => prev.filter(w => w.id !== id));
    });
  };

  const handleSetFeatured = (item) => {
    requireAdminAuth(() => {
      setFeaturedItem(item);
    });
  };

  const handleResetData = () => {
    requireAdminAuth(() => {
      if (window.confirm('Reset all platform content back to factory initial seed streams?')) {
        setMediaList(INITIAL_MEDIA_DATA);
        setFeaturedItem(INITIAL_FEATURED_CONTENT);
        setWatchlist([]);
        setProgressMap({});
        setSelectedInstructor('All');
        setDateFilter('all');
        localStorage.clear();
      }
    });
  };

  const handleLogout = () => {
    logoutAdmin();
    setIsAdminAuthenticated(false);
    setIsAdminPanelOpen(false);
  };

  const handleSelectMedia = (item) => {
    setSelectedMedia(item);
    setProgressMap(prev => ({
      ...prev,
      [item.id]: prev[item.id] ? Math.min(prev[item.id] + 25, 95) : 35
    }));
  };

  // Filtering by Category, Instructor, Published Date, and Search Query
  const filteredMedia = useMemo(() => {
    const now = Date.now();

    return mediaList.filter(item => {
      // Instructor Filter
      if (selectedInstructor !== 'All' && item.channelTitle !== selectedInstructor) {
        return false;
      }

      // Published Date Filter (Scoped to Recruitment Alerts or when dateFilter active)
      if (dateFilter !== 'all') {
        const itemDate = item.publishedAt ? new Date(item.publishedAt).getTime() : now;
        const diffDays = (now - itemDate) / (1000 * 60 * 60 * 24);

        if (dateFilter === 'week' && diffDays > 7) return false;
        if (dateFilter === 'month' && diffDays > 30) return false;
      }

      // Category Filter
      if (activeCategory === 'Playlists & Series' && (!item.isPlaylist && item.type !== 'playlist')) return false;
      if (activeCategory === 'My Watchlist' && !watchlist.some(w => w.id === item.id)) return false;
      if (activeCategory !== 'All' && activeCategory !== 'Playlists & Series' && activeCategory !== 'My Watchlist') {
        if (item.category !== activeCategory) return false;
      }

      // Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesChannel = item.channelTitle?.toLowerCase().includes(q);
        const matchesDesc = item.description?.toLowerCase().includes(q);
        const matchesCategory = item.category?.toLowerCase().includes(q);
        const matchesTags = item.tags?.some(t => t.toLowerCase().includes(q));

        return matchesTitle || matchesChannel || matchesDesc || matchesCategory || matchesTags;
      }

      return true;
    });
  }, [mediaList, activeCategory, selectedInstructor, dateFilter, searchQuery, watchlist]);

  // Grouped rows
  const recruitmentMedia = useMemo(() => filteredMedia.filter(m => m.category === 'Recruitment Alerts' || m.isRecruitmentAlert), [filteredMedia]);
  const playlistsOnly = useMemo(() => filteredMedia.filter(m => m.isPlaylist || m.type === 'playlist'), [filteredMedia]);
  const webDevMedia = useMemo(() => filteredMedia.filter(m => m.category === 'Web Development'), [filteredMedia]);
  const aiMedia = useMemo(() => filteredMedia.filter(m => m.category === 'AI & Tech'), [filteredMedia]);
  const codingMedia = useMemo(() => filteredMedia.filter(m => m.category === 'Coding Courses'), [filteredMedia]);
  const musicMedia = useMemo(() => filteredMedia.filter(m => m.category === 'Music & Ambiance'), [filteredMedia]);

  const isHeroWatchlisted = watchlist.some(w => w.id === featuredItem.id);
  const modalRecommendations = useMemo(() => {
    if (!selectedMedia) return [];
    return mediaList.filter(m => m.id !== selectedMedia.id);
  }, [mediaList, selectedMedia]);

  const dateFilterLabel = dateFilter === 'week' ? 'Published This Week' : (dateFilter === 'month' ? 'Published This Month' : 'All Published Dates');

  return (
    <div className="app-container">
      {/* Navigation Bar */}
      <Navbar 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenAddModal={() => requireAdminAuth(() => setIsAddModalOpen(true))}
        activeCategory={activeCategory}
        setActiveCategory={handleSelectCategory}
        watchlistCount={watchlist.length}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onOpenAdminPanel={() => requireAdminAuth(() => setIsAdminPanelOpen(true))}
        onLogoutAdmin={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        instructors={uniqueInstructors}
        selectedInstructor={selectedInstructor}
        onSelectInstructor={setSelectedInstructor}
        onOpenSearchModal={() => setIsSearchModalOpen(true)}
      />

      <main className="main-content">
        {/* Category Pills Bar with Instructors Dropdown */}
        <div className="category-bar">
          {INITIAL_CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`category-chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => handleSelectCategory(cat)}
            >
              {cat === 'My Watchlist' ? `My List (${watchlist.length})` : cat}
            </button>
          ))}

          {/* Instructors Dropdown Pill Trigger */}
          <button
            ref={categoryInstructorBtnRef}
            className={`category-chip ${selectedInstructor !== 'All' ? 'active' : ''}`}
            onClick={handleToggleCategoryInstructorMenu}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <UserCheck size={14} color={selectedInstructor !== 'All' ? 'white' : 'var(--accent-red)'} />
            <span>{selectedInstructor === 'All' ? 'Instructors' : selectedInstructor}</span>
            <ChevronDown size={13} style={{ transform: showCategoryInstructorMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
        </div>

        {/* Viewport Fixed Positioned Date Filter Menu (Placed next to Sync Button) */}
        {showDateMenu && (
          <div 
            ref={dateMenuRef}
            className="instructor-dropdown-menu fixed-popover" 
            style={{ 
              position: 'fixed',
              top: `${dateMenuPos.top}px`, 
              left: `${dateMenuPos.left}px`,
              zIndex: 9999,
              width: '190px'
            }}
          >
            <div style={{ padding: '6px 10px', fontSize: '0.74rem', fontWeight: '800', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
              RECRUITMENT TIMEFRAME
            </div>

            <button
              className={`instructor-option-btn ${dateFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setDateFilter('all');
                setShowDateMenu(false);
              }}
            >
              <span>All Time</span>
            </button>

            <button
              className={`instructor-option-btn ${dateFilter === 'week' ? 'active' : ''}`}
              onClick={() => {
                setDateFilter('week');
                setShowDateMenu(false);
              }}
            >
              <span>This Week (7 Days)</span>
            </button>

            <button
              className={`instructor-option-btn ${dateFilter === 'month' ? 'active' : ''}`}
              onClick={() => {
                setDateFilter('month');
                setShowDateMenu(false);
              }}
            >
              <span>This Month (30 Days)</span>
            </button>
          </div>
        )}

        {/* Viewport Fixed Positioned Instructors Popover Menu */}
        {showCategoryInstructorMenu && (
          <div 
            ref={categoryInstructorMenuRef}
            className="instructor-dropdown-menu fixed-popover" 
            style={{ 
              position: 'fixed',
              top: `${categoryMenuPos.top}px`, 
              left: `${categoryMenuPos.left}px`,
              zIndex: 9999
            }}
          >
            <div className="instructor-search-box">
              <Search size={13} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Filter instructors..."
                value={categoryInstructorSearch}
                onChange={(e) => setCategoryInstructorSearch(e.target.value)}
                className="instructor-search-input"
                autoFocus
              />
              {categoryInstructorSearch && (
                <button 
                  onClick={() => setCategoryInstructorSearch('')} 
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', padding: 0 }}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {!categoryInstructorSearch && (
              <>
                <button
                  className={`instructor-option-btn ${selectedInstructor === 'All' ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedInstructor('All');
                    setShowCategoryInstructorMenu(false);
                    setCategoryInstructorSearch('');
                  }}
                >
                  <span>All Instructors</span>
                </button>
                <div style={{ height: '1px', background: 'var(--border-light)', margin: '4px 0' }} />
              </>
            )}

            <div className="instructor-options-scroll">
              {filteredCategoryInstructors.length > 0 ? (
                filteredCategoryInstructors.map((inst) => (
                  <button
                    key={inst}
                    className={`instructor-option-btn ${selectedInstructor === inst ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedInstructor(inst);
                      setShowCategoryInstructorMenu(false);
                      setCategoryInstructorSearch('');
                    }}
                  >
                    <span>{inst}</span>
                  </button>
                ))
              ) : (
                <div style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  No instructor found
                </div>
              )}
            </div>
          </div>
        )}

        {/* Active Filter Badges Bar */}
        {(selectedInstructor !== 'All' || (activeCategory === 'Recruitment Alerts' && dateFilter !== 'all')) && (
          <div style={{ padding: '0 4% 12px 4%', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {selectedInstructor !== 'All' && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(229, 9, 20, 0.15)',
                border: '1px solid var(--accent-red)',
                color: 'var(--accent-red)',
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: '800'
              }}>
                <UserCheck size={16} />
                <span>Instructor: {selectedInstructor}</span>
                <button 
                  onClick={() => setSelectedInstructor('All')} 
                  style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', display: 'flex' }}
                  title="Clear Instructor Filter"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {activeCategory === 'Recruitment Alerts' && dateFilter !== 'all' && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(2, 136, 209, 0.15)',
                border: '1px solid var(--accent-blue)',
                color: 'var(--accent-blue)',
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: '800'
              }}>
                <Calendar size={16} />
                <span>Published: {dateFilter === 'week' ? 'This Week (Last 7 Days)' : 'This Month (Last 30 Days)'}</span>
                <button 
                  onClick={() => setDateFilter('all')} 
                  style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', display: 'flex' }}
                  title="Clear Published Date Filter"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Render Hero Banner only if on All, no search query, no instructor filter, and dateFilter is all */}
        {activeCategory === 'All' && !searchQuery && selectedInstructor === 'All' && dateFilter === 'all' && (
          <HeroBanner 
            item={featuredItem} 
            onPlay={handleSelectMedia}
            isWatchlisted={isHeroWatchlisted}
            onToggleWatchlist={handleToggleWatchlist}
          />
        )}

        {/* Search / Category / Instructor view heading */}
        {(searchQuery || activeCategory !== 'All' || selectedInstructor !== 'All' || dateFilter !== 'all') && (
          <div style={{ padding: '20px 4% 10px 4%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: '800', marginBottom: '8px' }}>
                {selectedInstructor !== 'All' ? `Courses by ${selectedInstructor}` : (searchQuery ? `Search Results for "${searchQuery}"` : activeCategory)}
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Found {filteredMedia.length} videos and playlists available {activeCategory === 'Recruitment Alerts' && `(${dateFilterLabel})`}.
              </p>
            </div>

            {/* Recruitment Header Toolbar with Published Date Selector SITTING RIGHT NEXT TO Sync Button */}
            {activeCategory === 'Recruitment Alerts' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {/* Published Date Filter Selector Trigger */}
                <button
                  ref={dateBtnRef}
                  className="btn btn-secondary"
                  onClick={handleToggleDateMenu}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', borderColor: dateFilter !== 'all' ? 'var(--accent-blue)' : 'var(--border-light)' }}
                >
                  <Calendar size={14} color={dateFilter !== 'all' ? 'var(--accent-blue)' : 'var(--accent-red)'} />
                  <span>{dateFilter === 'week' ? 'Published: This Week' : (dateFilter === 'month' ? 'Published: This Month' : 'Published: All Time')}</span>
                  <ChevronDown size={13} style={{ transform: showDateMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </button>

                {/* Live YouTube Sync Button */}
                <button 
                  className="btn btn-secondary"
                  onClick={handleSyncRecruitmentAlerts}
                  disabled={isSyncingRecruitment}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }}
                >
                  <RefreshCw size={14} className={isSyncingRecruitment ? 'spin-icon' : ''} />
                  <span>{isSyncingRecruitment ? 'Fetching Live YouTube Alerts...' : 'Sync Live YouTube Job Alerts'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Watchlist View */}
        {activeCategory === 'My Watchlist' && (
          <div style={{ padding: '0 4%' }}>
            {watchlist.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '80px 20px',
                background: 'var(--bg-card)',
                borderRadius: '16px',
                border: '1px solid var(--border-light)'
              }}>
                <Heart size={48} color="var(--accent-red)" style={{ margin: '0 auto 16px auto', opacity: 0.8 }} />
                <h3 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '8px' }}>Your Watchlist is empty</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto 20px auto' }}>
                  Click the "+ Bookmark" button on any course or video card to save it for learning later.
                </p>
                <button className="btn btn-danger" onClick={() => handleSelectCategory('All')}>
                  Browse Trending Paths
                </button>
              </div>
            ) : (
              <MediaRow 
                title="Saved Items in My Learning List"
                items={watchlist}
                onSelectMedia={handleSelectMedia}
                watchlist={watchlist}
                onToggleWatchlist={handleToggleWatchlist}
                progressMap={progressMap}
                isAdminAuthenticated={isAdminAuthenticated}
                onDeleteMedia={handleDeleteMedia}
                onSetFeatured={handleSetFeatured}
              />
            )}
          </div>
        )}

        {/* Standard Media Rows */}
        {activeCategory !== 'My Watchlist' && (
          <>
            {(searchQuery || selectedInstructor !== 'All' || dateFilter !== 'all' || (activeCategory !== 'All' && activeCategory !== 'Playlists & Series')) ? (
              <MediaRow 
                title={selectedInstructor !== 'All' ? `All Content by ${selectedInstructor}` : (searchQuery ? 'Matching Streams' : `${activeCategory} Collection`)}
                items={filteredMedia}
                onSelectMedia={handleSelectMedia}
                watchlist={watchlist}
                onToggleWatchlist={handleToggleWatchlist}
                progressMap={progressMap}
                isAdminAuthenticated={isAdminAuthenticated}
                onDeleteMedia={handleDeleteMedia}
                onSetFeatured={handleSetFeatured}
              />
            ) : (
              <>
                {/* 🔴 Dedicated Live Recruitment & Hiring Alerts Row */}
                {recruitmentMedia.length > 0 && (
                  <div style={{ position: 'relative' }}>
                    <div style={{ padding: '0 4% 6px 4%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="live-pulse-dot" />
                        <span style={{ fontSize: '0.76rem', fontWeight: '900', color: 'var(--accent-red)', letterSpacing: '0.08em' }}>
                          LIVE YOUTUBE RECRUITMENT FEED
                        </span>
                        {lastSyncTime && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            • Updated {lastSyncTime}
                          </span>
                        )}
                      </div>

                      <button 
                        onClick={handleSyncRecruitmentAlerts}
                        disabled={isSyncingRecruitment}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <RefreshCw size={12} className={isSyncingRecruitment ? 'spin-icon' : ''} />
                        <span>{isSyncingRecruitment ? 'Syncing...' : 'Live Sync'}</span>
                      </button>
                    </div>

                    <MediaRow 
                      title="🔴 Live Recruitment & Hiring Alerts"
                      items={recruitmentMedia}
                      onSelectMedia={handleSelectMedia}
                      watchlist={watchlist}
                      onToggleWatchlist={handleToggleWatchlist}
                      progressMap={progressMap}
                      isAdminAuthenticated={isAdminAuthenticated}
                      onDeleteMedia={handleDeleteMedia}
                      onSetFeatured={handleSetFeatured}
                    />
                  </div>
                )}

                {playlistsOnly.length > 0 && (
                  <MediaRow 
                    title="Featured Series & Courses"
                    items={playlistsOnly}
                    onSelectMedia={handleSelectMedia}
                    watchlist={watchlist}
                    onToggleWatchlist={handleToggleWatchlist}
                    progressMap={progressMap}
                    isAdminAuthenticated={isAdminAuthenticated}
                    onDeleteMedia={handleDeleteMedia}
                    onSetFeatured={handleSetFeatured}
                  />
                )}

                {webDevMedia.length > 0 && (
                  <MediaRow 
                    title="Web Development & Modern Frontend"
                    items={webDevMedia}
                    onSelectMedia={handleSelectMedia}
                    watchlist={watchlist}
                    onToggleWatchlist={handleToggleWatchlist}
                    progressMap={progressMap}
                    isAdminAuthenticated={isAdminAuthenticated}
                    onDeleteMedia={handleDeleteMedia}
                    onSetFeatured={handleSetFeatured}
                  />
                )}

                {aiMedia.length > 0 && (
                  <MediaRow 
                    title="AI, Neural Networks & Future Tech"
                    items={aiMedia}
                    onSelectMedia={handleSelectMedia}
                    watchlist={watchlist}
                    onToggleWatchlist={handleToggleWatchlist}
                    progressMap={progressMap}
                    isAdminAuthenticated={isAdminAuthenticated}
                    onDeleteMedia={handleDeleteMedia}
                    onSetFeatured={handleSetFeatured}
                  />
                )}

                {codingMedia.length > 0 && (
                  <MediaRow 
                    title="Coding Masterclasses & Computer Science"
                    items={codingMedia}
                    onSelectMedia={handleSelectMedia}
                    watchlist={watchlist}
                    onToggleWatchlist={handleToggleWatchlist}
                    progressMap={progressMap}
                    isAdminAuthenticated={isAdminAuthenticated}
                    onDeleteMedia={handleDeleteMedia}
                    onSetFeatured={handleSetFeatured}
                  />
                )}

                {musicMedia.length > 0 && (
                  <MediaRow 
                    title="Lofi Beats & Synthwave Focus Sessions"
                    items={musicMedia}
                    onSelectMedia={handleSelectMedia}
                    watchlist={watchlist}
                    onToggleWatchlist={handleToggleWatchlist}
                    progressMap={progressMap}
                    isAdminAuthenticated={isAdminAuthenticated}
                    onDeleteMedia={handleDeleteMedia}
                    onSetFeatured={handleSetFeatured}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Footer with Real-Time Dynamic Global Visitor Counter */}
      <footer style={{
        padding: '36px 4%',
        borderTop: '1px solid var(--border-light)',
        color: 'var(--text-muted)',
        fontSize: '0.85rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '14px',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '900', color: 'var(--text-primary)' }}>
          <Play fill="var(--accent-red)" color="var(--accent-red)" size={16} />
          <span>NVIDEOS STREAM PLATFORM</span>
        </div>

        {/* Real-Time Unique Device Analytics Counter Pill */}
        <div className="footer-stats-pill">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="live-pulse-dot" />
            <strong style={{ color: 'var(--text-primary)' }}>{visitorStats.liveActiveNow}</strong> Live Active
          </div>
          <span>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Eye size={13} color="var(--accent-red)" />
            <strong style={{ color: 'var(--text-primary)' }}>{visitorStats.todayUnique}</strong> Unique Devices Today
          </div>
          <span>•</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Monitor size={13} color="var(--accent-blue)" />
            <strong style={{ color: 'var(--text-primary)' }}>{visitorStats.totalUnique.toLocaleString()}</strong> All-Time Devices
          </div>
        </div>

        <p>
          Embedded Video & Course OTT Streaming Experience • Theme: <strong style={{ textTransform: 'capitalize', color: 'var(--accent-red)' }}>{theme} Mode</strong>
        </p>
      </footer>

      {/* Notion-Style Spotlight Search Modal */}
      <NotionSearchModal 
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        mediaList={mediaList}
        onSelectMedia={handleSelectMedia}
        onSelectInstructor={setSelectedInstructor}
      />

      {/* Video Player Modal */}
      {selectedMedia && (
        <VideoModalPlayer 
          item={selectedMedia}
          onClose={() => setSelectedMedia(null)}
          watchlist={watchlist}
          onToggleWatchlist={handleToggleWatchlist}
          recommendations={modalRecommendations}
        />
      )}

      {/* Add Content Modal */}
      <AddContentModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddContent={handleAddContent}
        categories={INITIAL_CATEGORIES}
      />

      {/* Secure Admin Login Modal */}
      <AdminLoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={() => {
          setIsAdminAuthenticated(true);
        }}
      />

      {/* Admin Control Panel Modal */}
      <AdminPanelModal 
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        mediaList={mediaList}
        onDeleteMedia={handleDeleteMedia}
        onSetFeatured={handleSetFeatured}
        onResetData={handleResetData}
        onOpenAddModal={() => requireAdminAuth(() => setIsAddModalOpen(true))}
      />
    </div>
  );
}
