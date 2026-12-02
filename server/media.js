// server/media.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// In-memory media registry: mediaId -> metadata
const mediaRegistry = new Map();

const MEDIA_DIR = path.join(__dirname, '..', 'storage', 'media');

/**
 * Registers a media item in the registry
 */
function registerMedia(metadata) {
  const {
    mediaId,
    filename,
    type, // 'image' | 'audio'
    mimeType,
    origin, // 'HUMAN' | 'AI'
    provenance,
    license = 'Verified educational use',
    creationPrompt = null,
    transcript = '',
    isPublic = false
  } = metadata;

  const filePath = path.join(MEDIA_DIR, filename);
  let checksum = '';
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath);
    checksum = crypto.createHash('sha256').update(data).digest('hex');
  }

  const record = {
    mediaId,
    filename,
    filePath,
    type,
    mimeType: mimeType || (type === 'image' ? 'image/png' : 'audio/mpeg'),
    origin,
    provenance,
    license,
    creationPrompt,
    transcript,
    checksum,
    isPublic: Boolean(isPublic)
  };

  mediaRegistry.set(mediaId, record);
  return record;
}

/**
 * Get media metadata (safe for host)
 */
function getMedia(mediaId) {
  return mediaRegistry.get(mediaId) || null;
}

/**
 * Express route handler for /api/media/:mediaId
 * Enforces zero-leak access control
 */
function createMediaHandler(getActiveMediaIdFn) {
  return (req, res) => {
    const { mediaId } = req.params;
    const item = mediaRegistry.get(mediaId);

    if (!item) {
      return res.status(404).json({ error: 'Media not found.' });
    }

    // 1. If public (e.g. practice), always allow
    if (item.isPublic) {
      return serveFile(req, res, item);
    }

    // 2. If host session, allow
    if (req.session && req.session.isHost) {
      return serveFile(req, res, item);
    }

    // 3. Otherwise, verify that this media is associated with the CURRENT active question
    const activeMediaId = getActiveMediaIdFn();
    if (activeMediaId && activeMediaId === mediaId) {
      return serveFile(req, res, item);
    }

    return res.status(403).json({
      error: 'Access denied. Media can only be accessed while its corresponding question is active.'
    });
  };
}

function serveFile(req, res, item) {
  if (fs.existsSync(item.filePath)) {
    const stat = fs.statSync(item.filePath);
    const total = stat.size;
    res.setHeader('Content-Type', item.mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');

    const rangeHeader = req.headers && req.headers.range;
    if (rangeHeader) {
      const match = String(rangeHeader).match(/bytes=(\d*)-(\d*)/);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(total - 1, parseInt(match[2], 10)) : total - 1;
        if (start >= 0 && start <= end && start < total) {
          res.status(206);
          res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
          res.setHeader('Content-Length', end - start + 1);
          return fs.createReadStream(item.filePath, { start, end }).pipe(res);
        }
        res.status(416);
        res.setHeader('Content-Range', `bytes */${total}`);
        return res.end();
      }
    }

    res.setHeader('Content-Length', total);
    return fs.createReadStream(item.filePath).pipe(res);
  } else {
    // If file missing on disk (e.g. in test env), return SVG placeholder or 404
    if (item.type === 'image') {
      res.setHeader('Content-Type', 'image/svg+xml');
      return res.send(`
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
          <rect width="800" height="450" fill="#181e2b"/>
          <text x="400" y="210" fill="#ffb547" font-family="sans-serif" font-size="26" font-weight="bold" text-anchor="middle">
            BOT OR NOT?
          </text>
          <text x="400" y="250" fill="#9aa1bd" font-family="sans-serif" font-size="18" text-anchor="middle">
            [${item.transcript || item.mediaId}]
          </text>
        </svg>
      `);
    }
    return res.status(404).send('Media file placeholder.');
  }
}

module.exports = {
  MEDIA_DIR,
  registerMedia,
  getMedia,
  createMediaHandler,
  mediaRegistry
};
