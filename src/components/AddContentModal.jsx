import React, { useState } from 'react';
import { X, Link2, Plus, Sparkles, AlertCircle, ShieldAlert } from 'lucide-react';
import { extractYouTubeId, getThumbnailUrl } from '../utils/youtubeHelper';
import { sanitizeInput, isSafeYouTubeUrl } from '../utils/security';

export default function AddContentModal({ isOpen, onClose, onAddContent, categories = [] }) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [channelTitle, setChannelTitle] = useState('');
  const [category, setCategory] = useState(categories[2] || 'Web Development');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!isSafeYouTubeUrl(url)) {
      setError('Security Error: Only valid YouTube URLs (youtube.com or youtu.be) are allowed.');
      return;
    }

    const parsed = extractYouTubeId(url);
    if (!parsed.id) {
      setError('Invalid YouTube link or ID format. Please paste a valid YouTube video or playlist link.');
      return;
    }

    const isPlaylist = parsed.type === 'playlist';
    
    // Sanitize user input strings
    const cleanTitle = sanitizeInput(title) || (isPlaylist ? 'Custom YouTube Series' : 'Custom YouTube Stream');
    const cleanChannel = sanitizeInput(channelTitle) || 'Admin Channel';
    const cleanDesc = sanitizeInput(description) || 'Custom embedded YouTube content added by Admin.';
    const cleanTags = tagsInput ? tagsInput.split(',').map(t => sanitizeInput(t)).filter(Boolean) : ['Custom', category];

    const newMedia = {
      id: `custom-${Date.now()}`,
      isPlaylist: isPlaylist,
      type: parsed.type,
      videoId: isPlaylist ? null : parsed.id,
      playlistId: isPlaylist ? parsed.id : null,
      title: cleanTitle,
      channelTitle: cleanChannel,
      category: category,
      description: cleanDesc,
      thumbnailUrl: isPlaylist 
        ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop'
        : getThumbnailUrl(parsed.id, 'maxres'),
      backdropUrl: isPlaylist 
        ? 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=1600&auto=format&fit=crop'
        : getThumbnailUrl(parsed.id, 'maxres'),
      rating: 'HD',
      matchScore: '99% Match',
      year: '2026',
      tags: cleanTags,
      episodes: isPlaylist ? [
        { id: 'ep-c1', title: 'Episode 1: Intro', videoId: 'dQw4w9WgXcQ', duration: '10:00', description: 'Playlist content.' }
      ] : []
    };

    onAddContent(newMedia);
    
    // Reset form
    setUrl('');
    setTitle('');
    setChannelTitle('');
    setDescription('');
    setTagsInput('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '600px', padding: '32px' }}
      >
        <button className="btn-icon modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Sparkles color="var(--accent-red)" size={24} />
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: '800' }}>
            Embed New Stream (Admin Verified)
          </h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
          Paste any YouTube video or playlist URL. Input is automatically sanitized and verified for platform security.
        </p>

        {error && (
          <div style={{
            background: 'rgba(229, 9, 20, 0.15)',
            border: '1px solid var(--accent-red)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#ff6b6b',
            fontSize: '0.88rem'
          }}>
            <ShieldAlert size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">YouTube Video or Playlist URL *</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. https://www.youtube.com/watch?v=... or https://youtube.com/playlist?list=..." 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Fullstack AI Masterclass" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Channel / Creator Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Fireship" 
                value={channelTitle}
                onChange={(e) => setChannelTitle(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select 
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.filter(c => c !== 'All' && c !== 'My Watchlist').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tags (comma separated)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="React, AI, Python" 
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Synopsis / Description</label>
            <textarea 
              className="form-textarea" 
              rows={3} 
              placeholder="Brief description of what this stream covers..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '28px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger">
              <Plus size={18} />
              <span>Embed Content</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
