import { isSafeYouTubeUrl, sanitizeInput } from './security';

/**
 * Curated Tech Recruitment & Hiring YouTube Channels
 */
export const CURATED_RECRUITMENT_CHANNELS = [
  { id: 'UC_x5XG1OV2P6uZZ5FSM9Ttw', name: 'Google Students & Careers' },
  { id: 'UCV0qA-eJpLdthb4D6R1g-yA', name: 'Meta Engineering Careers' },
  { id: 'UCc12T4fTf_q8K7_Gz4O1Ovw', name: 'Microsoft Tech Careers' },
  { id: 'UCeVMnSShP_Iviwkknt83cHQ', name: 'Apna College Job Drives' },
  { id: 'UCn1L_A-4D7gSgXG2A86O70Q', name: 'Harkirat Tech Hiring Alerts' }
];

/**
 * Extracts YouTube Video ID or Playlist ID from various YouTube URL formats
 */
export function extractYouTubeId(url) {
  if (!url || typeof url !== 'string') return { type: null, id: null, videoId: null, playlistId: null };

  const trimmed = url.trim();

  // Security check: Reject malicious URL protocols or unknown domains
  if (!isSafeYouTubeUrl(trimmed) && trimmed.length > 15) {
    return { type: null, id: null, videoId: null, playlistId: null };
  }

  // Extract video ID if present in query string or embed link
  const videoRegExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const videoMatch = trimmed.match(videoRegExp);
  const extractedVideoId = (videoMatch && videoMatch[2] && videoMatch[2].length === 11) 
    ? sanitizeInput(videoMatch[2]) 
    : null;

  // Playlist check
  const playlistMatch = trimmed.match(/[?&]list=([^#&?]+)/);
  if (playlistMatch && playlistMatch[1]) {
    const cleanPlaylistId = sanitizeInput(playlistMatch[1]);
    return { 
      type: 'playlist', 
      id: cleanPlaylistId,
      playlistId: cleanPlaylistId,
      videoId: extractedVideoId 
    };
  }

  // Standard Video check
  if (extractedVideoId) {
    return { 
      type: 'video', 
      id: extractedVideoId, 
      videoId: extractedVideoId,
      playlistId: null 
    };
  }

  // Raw 11-char ID direct entry fallback
  if (trimmed.length === 11 && !trimmed.includes('/')) {
    const cleanRawId = sanitizeInput(trimmed);
    return { 
      type: 'video', 
      id: cleanRawId, 
      videoId: cleanRawId,
      playlistId: null 
    };
  }

  return { type: null, id: null, videoId: null, playlistId: null };
}

/**
 * Returns high quality thumbnail URL for a video ID
 */
export function getThumbnailUrl(videoId, quality = 'maxres') {
  if (!videoId) return 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?q=80&w=1000&auto=format&fit=crop';
  
  const cleanId = sanitizeInput(videoId);
  if (quality === 'maxres') {
    return `https://img.youtube.com/vi/${cleanId}/maxresdefault.jpg`;
  } else if (quality === 'hq') {
    return `https://img.youtube.com/vi/${cleanId}/hqdefault.jpg`;
  }
  return `https://img.youtube.com/vi/${cleanId}/mqdefault.jpg`;
}

/**
 * Generates iframe Embed URL for single video or playlist (Enforces HTTPS, nocookie origin, and disables native YouTube overlays)
 */
export function getEmbedUrl(item, options = {}) {
  const { autoplay = 1, mute = 0, start = 0, controls = 1 } = options;
  
  if (item.type === 'playlist' || item.isPlaylist) {
    const playlistId = sanitizeInput(item.playlistId || item.id);
    return `https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}&autoplay=${autoplay}&controls=${controls}&fs=0&enablejsapi=1&rel=0&modestbranding=1&iv_load_policy=3`;
  }

  const videoId = sanitizeInput(item.videoId || item.id);
  let url = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=${autoplay}&mute=${mute}&controls=${controls}&fs=0&enablejsapi=1&rel=0&modestbranding=1&iv_load_policy=3`;
  if (start > 0) {
    url += `&start=${Math.floor(start)}`;
  }
  return url;
}

/**
 * Format duration string
 */
export function formatDuration(seconds) {
  if (!seconds) return '12:45';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/**
 * Fetches latest published videos automatically from curated YouTube recruitment channels
 * Uses RSS-to-JSON public proxy with published date parsing
 */
export async function fetchCuratedRecruitmentAlerts() {
  const fetchedItems = [];

  for (const channel of CURATED_RECRUITMENT_CHANNELS) {
    try {
      const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channel.id}`;
      const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
      
      const response = await fetch(apiUrl);
      if (!response.ok) continue;

      const data = await response.json();
      if (data.status === 'ok' && Array.isArray(data.items)) {
        data.items.slice(0, 2).forEach((feedItem) => {
          // Extract video ID from link URL
          const vIdMatch = feedItem.link.match(/v=([^&]+)/);
          const videoId = vIdMatch ? vIdMatch[1] : null;

          if (videoId) {
            const pubDate = feedItem.pubDate ? new Date(feedItem.pubDate).toISOString() : new Date().toISOString();

            fetchedItems.push({
              id: `job-live-${videoId}`,
              isPlaylist: false,
              title: sanitizeInput(feedItem.title),
              channelTitle: sanitizeInput(feedItem.author || channel.name),
              instructor: sanitizeInput(feedItem.author || channel.name),
              description: `Live Recruitment & Hiring Update published by ${channel.name}. Watch full video for eligibility and application details.`,
              type: 'video',
              videoId: videoId,
              thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
              backdropUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
              category: 'Recruitment Alerts',
              rating: 'LIVE HIRING 2026',
              matchScore: '99% Match',
              year: '2026',
              duration: '15m',
              isRecruitmentAlert: true,
              publishedAt: pubDate,
              tags: ['Job Hiring', 'Recruitment', 'Career', 'Off Campus', channel.name]
            });
          }
        });
      }
    } catch (err) {
      console.warn(`Could not fetch RSS feed for channel ${channel.name}:`, err);
    }
  }

  return fetchedItems;
}
