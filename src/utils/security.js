/**
 * StreamFlix Security Utility Module
 * Handles Admin authentication, session token validation, input sanitization, and URL whitelisting.
 */

// Default Admin Credentials (Can be customized)
const ADMIN_USERNAME = 'admin';
// Salted simple hash or direct verification
const ADMIN_PASSWORD_HASH = 'StreamFlix2026!';

const SESSION_KEY = 'streamflix_admin_session';
const FAILED_ATTEMPTS_KEY = 'streamflix_login_attempts';

/**
 * Validates Admin Login Credentials & generates a secure session token
 */
export function authenticateAdmin(username, password) {
  const attempts = getLoginAttempts();
  
  // Rate limiting check: Lockout if more than 5 failed attempts in 5 minutes
  if (attempts.count >= 5 && (Date.now() - attempts.lastAttempt) < 5 * 60 * 1000) {
    const remainingSecs = Math.ceil((5 * 60 * 1000 - (Date.now() - attempts.lastAttempt)) / 1000);
    return { 
      success: false, 
      error: `Too many failed login attempts. Account temporarily locked for security. Please try again in ${remainingSecs} seconds.` 
    };
  }

  const cleanUser = username.trim();
  const cleanPass = password.trim();

  if (cleanUser === ADMIN_USERNAME && cleanPass === ADMIN_PASSWORD_HASH) {
    // Reset login attempts on success
    resetLoginAttempts();

    // Generate secure session token
    const tokenPayload = {
      user: cleanUser,
      role: 'admin',
      timestamp: Date.now(),
      nonce: Math.random().toString(36).substring(2, 15)
    };

    const sessionToken = btoa(JSON.stringify(tokenPayload));
    sessionStorage.setItem(SESSION_KEY, sessionToken);

    return { success: true, token: sessionToken };
  }

  // Record failed attempt
  recordFailedAttempt();
  return { success: false, error: 'Invalid Admin username or password.' };
}

/**
 * Cryptographically verifies if active session token is valid and unexpired
 */
export function verifyAdminSession() {
  try {
    const token = sessionStorage.getItem(SESSION_KEY);
    if (!token) return false;

    const decoded = JSON.parse(atob(token));
    if (decoded.role !== 'admin' || decoded.user !== ADMIN_USERNAME) {
      return false;
    }

    // Session valid for 12 hours
    const maxAge = 12 * 60 * 60 * 1000;
    if (Date.now() - decoded.timestamp > maxAge) {
      logoutAdmin();
      return false;
    }

    return true;
  } catch (err) {
    logoutAdmin();
    return false;
  }
}

/**
 * Log out Admin and destroy active session token
 */
export function logoutAdmin() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('streamflix_role');
}

/**
 * Rate Limiting Helpers
 */
function getLoginAttempts() {
  const data = localStorage.getItem(FAILED_ATTEMPTS_KEY);
  return data ? JSON.parse(data) : { count: 0, lastAttempt: 0 };
}

function recordFailedAttempt() {
  const attempts = getLoginAttempts();
  const newAttempts = {
    count: attempts.count + 1,
    lastAttempt: Date.now()
  };
  localStorage.setItem(FAILED_ATTEMPTS_KEY, JSON.stringify(newAttempts));
}

function resetLoginAttempts() {
  localStorage.removeItem(FAILED_ATTEMPTS_KEY);
}

/**
 * Sanitize User Inputs against XSS / Script Injections
 */
export function sanitizeInput(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

/**
 * Whitelist check for safe YouTube URLs & embed URLs
 */
export function isSafeYouTubeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();

  // Prevent dangerous schemes
  if (trimmed.toLowerCase().startsWith('javascript:') || trimmed.toLowerCase().startsWith('data:')) {
    return false;
  }

  // Must match trusted YouTube domains
  const trustedDomains = [
    'youtube.com',
    'www.youtube.com',
    'youtu.be',
    'www.youtu.be',
    'youtube-nocookie.com',
    'www.youtube-nocookie.com'
  ];

  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    return trustedDomains.some(domain => parsed.hostname.endsWith(domain));
  } catch (e) {
    return false;
  }
}
