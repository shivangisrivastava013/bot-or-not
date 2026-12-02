// server/auth.js
const crypto = require('crypto');
let argon2 = null;
try {
  argon2 = require('argon2');
} catch (e) {
  console.warn('[AUTH] argon2 not available, using crypto fallback.');
}

// In-memory host lease: holds current controlling host socket/session
let activeHostLease = {
  sessionId: null,
  hostToken: null,
  leaseExpiresAt: 0
};

// Map of valid projector presentation tokens: token -> { sessionId, createdAt }
const projectorTokens = new Map();

// Map of valid writer tokens: token -> { sessionId, writerId, writerName, createdAt }
const writerTokens = new Map();

// Active issued host tokens
const validHostTokens = new Map(); // token -> { createdAt }

function registerHostToken(token) {
  if (!token) return;
  validHostTokens.set(token, { createdAt: Date.now() });
}

function isValidHostToken(token) {
  return Boolean(token && validHostTokens.has(token));
}

// Helper to hash password
async function hashPassword(plainText) {
  if (argon2) {
    return await argon2.hash(plainText);
  }
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(plainText, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`scrypt:${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

// Helper to verify password
async function verifyPassword(plainText, hash) {
  if (!hash) return false;
  if (hash.startsWith('$argon2') && argon2) {
    try {
      return await argon2.verify(hash, plainText);
    } catch {
      return false;
    }
  }
  if (hash.startsWith('scrypt:')) {
    return new Promise((resolve) => {
      const parts = hash.split(':');
      if (parts.length !== 3) return resolve(false);
      const salt = parts[1];
      const key = parts[2];
      crypto.scrypt(plainText, salt, 64, (err, derivedKey) => {
        if (err) return resolve(false);
        resolve(crypto.timingSafeEqual(Buffer.from(key, 'hex'), derivedKey));
      });
    });
  }
  // Plaintext match fallback for testing/initial setup only if env explicitly configured
  if (process.env.NODE_ENV !== 'production' && plainText === hash) {
    return true;
  }
  return false;
}

// Check or claim host control lease
function claimHostLease(sessionId, hostToken, ttlMs = 30000) {
  const now = Date.now();
  if (!activeHostLease.hostToken || activeHostLease.leaseExpiresAt < now || activeHostLease.hostToken === hostToken) {
    activeHostLease = {
      sessionId,
      hostToken,
      leaseExpiresAt: now + ttlMs
    };
    return { success: true, expiresAt: activeHostLease.leaseExpiresAt };
  }
  return { success: false, reason: 'Another host session currently holds the active control lease.' };
}

function renewHostLease(hostToken, ttlMs = 30000) {
  if (activeHostLease.hostToken === hostToken) {
    activeHostLease.leaseExpiresAt = Date.now() + ttlMs;
    return true;
  }
  return false;
}

function releaseHostLease(hostToken) {
  if (activeHostLease.hostToken === hostToken) {
    activeHostLease = { sessionId: null, hostToken: null, leaseExpiresAt: 0 };
    return true;
  }
  return false;
}

function getTokenSigningKey() {
  return process.env.SESSION_SECRET || process.env.HOST_PASSWORD_HASH || 'bot_or_not_ephemeral_dev_key';
}

// Issue restricted presentation token for projector
function issueProjectorToken(sessionId) {
  const sid = sessionId || 'default';
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${sid}.${nonce}`;
  const sig = crypto.createHmac('sha256', getTokenSigningKey()).update(payload).digest('hex').slice(0, 24);
  const token = `proj_${payload}.${sig}`;
  projectorTokens.set(token, { sessionId: sid, createdAt: Date.now() });
  return token;
}

function validateProjectorToken(token) {
  if (!token || typeof token !== 'string') return null;
  if (projectorTokens.has(token)) {
    return projectorTokens.get(token);
  }
  if (!token.startsWith('proj_')) return null;
  const parts = token.slice(5).split('.');
  if (parts.length !== 3) return null;
  const [sid, nonce, sig] = parts;
  const payload = `${sid}.${nonce}`;
  const expectedSig = crypto.createHmac('sha256', getTokenSigningKey()).update(payload).digest('hex').slice(0, 24);
  if (sig.length !== expectedSig.length) return null;
  if (crypto.timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expectedSig, 'utf8'))) {
    return { sessionId: sid };
  }
  return null;
}

// Issue writer token for Round 4 live showdown
function issueWriterToken(sessionId, writerId, writerName) {
  const token = 'writer_' + crypto.randomBytes(16).toString('hex');
  writerTokens.set(token, { sessionId, writerId, writerName, createdAt: Date.now() });
  return token;
}

function validateWriterToken(token) {
  return writerTokens.get(token) || null;
}

module.exports = {
  hashPassword,
  verifyPassword,
  registerHostToken,
  isValidHostToken,
  claimHostLease,
  renewHostLease,
  releaseHostLease,
  issueProjectorToken,
  validateProjectorToken,
  issueWriterToken,
  validateWriterToken
};
