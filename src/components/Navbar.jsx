import React, { useState } from 'react';
import { 
  Play, Search, Plus, LogOut, Sun, Moon, Lock, ShieldCheck, Menu, X 
} from 'lucide-react';

export default function Navbar({
  searchQuery,
  setSearchQuery,
  onOpenAddModal,
  activeCategory,
  setActiveCategory,
  watchlistCount,
  isAdminAuthenticated,
  onOpenLoginModal,
  onOpenAdminPanel,
  onLogoutAdmin,
  theme,
  onToggleTheme,
  instructors = [],
  selectedInstructor,
  onSelectInstructor,
  onOpenSearchModal
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const handleNavClick = (category) => {
    setActiveCategory(category);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="navbar scrolled">
        {/* Brand Logo - NVideos Stream */}
        <a href="#" className="nav-logo" onClick={(e) => { e.preventDefault(); handleNavClick('All'); }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '5px',
            background: 'var(--accent-red)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-red)',
            flexShrink: 0
          }}>
            <Play fill="white" color="white" size={14} style={{ marginLeft: '2px' }} />
          </div>
          <span>NVIDEOS</span>
          <span className="nav-logo-badge">STREAM</span>
        </a>

        {/* Desktop Nav Links (Clean 3-link layout) */}
        <ul className="nav-links desktop-only">
          <li>
            <button 
              className={`nav-link ${activeCategory === 'All' ? 'active' : ''}`}
              onClick={() => handleNavClick('All')}
            >
              Home & Paths
            </button>
          </li>
          <li>
            <button 
              className={`nav-link ${activeCategory === 'Playlists & Series' ? 'active' : ''}`}
              onClick={() => handleNavClick('Playlists & Series')}
            >
              Courses & Series
            </button>
          </li>
          <li>
            <button 
              className={`nav-link ${activeCategory === 'My Watchlist' ? 'active' : ''}`}
              onClick={() => handleNavClick('My Watchlist')}
            >
              My Learning List {watchlistCount > 0 && `(${watchlistCount})`}
            </button>
          </li>
        </ul>

        {/* Nav Actions (Desktop + Mobile Controls) */}
        <div className="nav-actions">
          {/* Desktop Search Trigger Pill (Opens Notion Search Modal) */}
          <div className="search-box desktop-only" onClick={onOpenSearchModal} style={{ cursor: 'pointer' }}>
            <Search size={14} className="search-icon" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              readOnly
              className="search-input"
              style={{ cursor: 'pointer' }}
            />
            <span className="search-shortcut">Ctrl+K</span>
          </div>

          {/* Mobile Search Icon Toggle */}
          <button 
            className="btn-icon mobile-only"
            onClick={onOpenSearchModal}
            title="Search"
          >
            <Search size={16} />
          </button>

          {/* Theme Toggle Button */}
          <button 
            className="btn-icon" 
            onClick={onToggleTheme} 
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun size={16} color="#f39c12" /> : <Moon size={16} color="#37352f" />}
          </button>

          {/* Admin Secured Actions (Desktop) */}
          <div className="desktop-only" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {isAdminAuthenticated ? (
              <>
                <button className="btn btn-primary" onClick={onOpenAddModal}>
                  <Plus size={15} />
                  <span>+ Add Course</span>
                </button>

                <button 
                  className="btn btn-secondary" 
                  onClick={onOpenAdminPanel}
                  style={{ borderColor: 'var(--accent-red)' }}
                  title="Admin Dashboard"
                >
                  <ShieldCheck size={15} color="var(--accent-red)" />
                  <span>Admin Panel</span>
                </button>

                <button className="btn-icon" onClick={onLogoutAdmin} title="Logout Admin">
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <button 
                className="btn btn-secondary" 
                onClick={onOpenLoginModal}
                title="Admin Credential Login"
              >
                <Lock size={14} />
                <span>Admin Login</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger Drawer Button */}
          <button 
            className="btn-icon mobile-only"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Navigation Drawer"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Expandable Search Bar Header */}
      {isMobileSearchOpen && (
        <div className="mobile-search-bar-expand mobile-only">
          <Search size={16} style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search all courses and playlists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="mobile-search-input"
            autoFocus
          />
          <button 
            className="btn-icon" 
            onClick={() => setIsMobileSearchOpen(false)}
            style={{ width: '28px', height: '28px' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Mobile Slide-Out Drawer Navigation Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-drawer-overlay mobile-only" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="mobile-drawer-content" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '4px',
                  background: 'var(--accent-red)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Play fill="white" color="white" size={12} style={{ marginLeft: '1px' }} />
                </div>
                <span style={{ fontWeight: '900', fontSize: '1rem', letterSpacing: '-0.02em' }}>NAVIGATION</span>
              </div>

              <button className="btn-icon" onClick={() => setIsMobileMenuOpen(false)} style={{ width: '30px', height: '30px' }}>
                <X size={16} />
              </button>
            </div>

            <div className="mobile-drawer-links">
              <button 
                className={`mobile-drawer-link ${activeCategory === 'All' ? 'active' : ''}`}
                onClick={() => handleNavClick('All')}
              >
                <span>Home & Learning Paths</span>
              </button>

              <button 
                className={`mobile-drawer-link ${activeCategory === 'Playlists & Series' ? 'active' : ''}`}
                onClick={() => handleNavClick('Playlists & Series')}
              >
                <span>Courses & Series</span>
              </button>

              <button 
                className={`mobile-drawer-link ${activeCategory === 'My Watchlist' ? 'active' : ''}`}
                onClick={() => handleNavClick('My Watchlist')}
              >
                <span>My Learning List {watchlistCount > 0 && `(${watchlistCount})`}</span>
              </button>

              <div style={{ margin: '12px 0', borderTop: '1px solid var(--border-light)' }} />

              <div style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-muted)', marginBottom: '8px' }}>
                FILTER BY INSTRUCTOR
              </div>

              <button
                className={`mobile-drawer-link ${selectedInstructor === 'All' ? 'active' : ''}`}
                onClick={() => {
                  onSelectInstructor('All');
                  setIsMobileMenuOpen(false);
                }}
              >
                <span>All Instructors</span>
              </button>

              {instructors.map((inst) => (
                <button
                  key={inst}
                  className={`mobile-drawer-link ${selectedInstructor === inst ? 'active' : ''}`}
                  onClick={() => {
                    onSelectInstructor(inst);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <span>{inst}</span>
                </button>
              ))}

              <div style={{ margin: '16px 0', borderTop: '1px solid var(--border-light)' }} />

              {/* Mobile Admin Actions */}
              {isAdminAuthenticated ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button className="btn btn-primary" onClick={() => { setIsMobileMenuOpen(false); onOpenAddModal(); }}>
                    <Plus size={15} />
                    <span>+ Add Course</span>
                  </button>

                  <button className="btn btn-secondary" onClick={() => { setIsMobileMenuOpen(false); onOpenAdminPanel(); }}>
                    <ShieldCheck size={15} color="var(--accent-red)" />
                    <span>Admin Panel</span>
                  </button>

                  <button className="btn btn-secondary" onClick={() => { setIsMobileMenuOpen(false); onLogoutAdmin(); }}>
                    <LogOut size={15} />
                    <span>Logout Admin</span>
                  </button>
                </div>
              ) : (
                <button className="btn btn-secondary" onClick={() => { setIsMobileMenuOpen(false); onOpenLoginModal(); }}>
                  <Lock size={14} />
                  <span>Admin Credential Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
