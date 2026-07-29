import React from 'react';
import { X, ShieldCheck, Trash2, Star, Plus, RotateCcw, Film, Layers, Play } from 'lucide-react';
import { getThumbnailUrl } from '../utils/youtubeHelper';

export default function AdminPanelModal({ 
  isOpen, 
  onClose, 
  mediaList, 
  onDeleteMedia, 
  onSetFeatured, 
  onResetData,
  onOpenAddModal
}) {
  if (!isOpen) return null;

  const totalPlaylists = mediaList.filter(m => m.isPlaylist || m.type === 'playlist').length;
  const totalVideos = mediaList.length - totalPlaylists;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '900px', padding: '32px' }}
      >
        <button className="btn-icon modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                background: 'var(--accent-red)',
                color: 'white',
                padding: '3px 8px',
                borderRadius: '4px',
                fontSize: '0.75rem',
                fontWeight: '800'
              }}>ADMIN DASHBOARD</span>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: '800' }}>
                Platform Content Manager
              </h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '4px' }}>
              Add, remove, or set hero featured YouTube streams across your StreamFlix platform.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-danger" onClick={() => { onClose(); onOpenAddModal(); }}>
              <Plus size={18} />
              <span>Embed Content</span>
            </button>
          </div>
        </div>

        {/* Analytics summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>Total Embedded Streams</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginTop: '4px' }}>{mediaList.length}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>Full Playlists / Series</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--accent-blue)', marginTop: '4px' }}>{totalPlaylists}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>Single Videos</div>
            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--accent-red)', marginTop: '4px' }}>{totalVideos}</div>
          </div>
        </div>

        {/* Content list table */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.6)', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '12px 16px' }}>Media Title</th>
                <th style={{ padding: '12px 16px' }}>Type</th>
                <th style={{ padding: '12px 16px' }}>Category</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {mediaList.map((item) => {
                const isPlaylist = item.isPlaylist || item.type === 'playlist';
                const thumb = item.thumbnailUrl || getThumbnailUrl(item.videoId || item.id, 'mq');

                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img 
                        src={thumb} 
                        alt="" 
                        style={{ width: '48px', height: '32px', borderRadius: '4px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop';
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: '700', color: 'white' }}>{item.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.channelTitle || 'YouTube'}</div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`type-badge ${isPlaylist ? 'playlist' : 'video'}`}>
                        {isPlaylist ? 'PLAYLIST' : 'VIDEO'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>
                      {item.category}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button
                          onClick={() => onSetFeatured(item)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                          title="Set as Featured Hero Banner"
                        >
                          <Star size={14} color="var(--accent-gold)" />
                          <span>Hero</span>
                        </button>
                        <button
                          onClick={() => onDeleteMedia(item.id)}
                          style={{
                            background: 'rgba(229, 9, 20, 0.2)',
                            color: '#ff6b6b',
                            border: '1px solid var(--accent-red)',
                            borderRadius: '4px',
                            padding: '6px 10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.78rem'
                          }}
                          title="Delete from Platform"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
          <button 
            type="button" 
            onClick={onResetData}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.85rem'
            }}
          >
            <RotateCcw size={14} />
            <span>Reset to Factory Seed Streams</span>
          </button>

          <button className="btn btn-secondary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
