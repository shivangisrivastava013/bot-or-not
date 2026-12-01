// server/index.js
require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const { Server } = require('socket.io');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const { runMigrations, isPostgresConfigured } = require('../database/db');
const auth = require('./auth');
const scoring = require('./scoring');
const media = require('./media');
const GameManager = require('./game');

const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'bot_or_not_dev_secret_key_8921';
const HOST_PASSWORD_HASH = process.env.HOST_PASSWORD_HASH || 'gwics2026';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.PUBLIC_ORIGIN || '*',
    methods: ['GET', 'POST']
  }
});

// Configure Helmet with Content-Security-Policy supporting fonts and WebSockets
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "blob:"],
        mediaSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'", "ws:", "wss:"]
      }
    }
  })
);

app.use(express.json({ limit: '2mb' }));

// Express Session configuration
const sessionMiddleware = session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
});
app.use(sessionMiddleware);

// Rate limiters for security
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many authentication attempts. Please try again later.' }
});

const joinLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { error: 'Joining rate limit reached. Please wait a moment.' }
});

// Static assets strictly from public/
app.use(express.static(path.join(__dirname, '..', 'public')));

// Initialize Game Engine
const gameManager = new GameManager(io);

// Enforce zero-leak access to competition media
app.get('/api/media/:mediaId', media.createMediaHandler(() => gameManager.getActiveMediaId()));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    gameStatus: gameManager.session ? gameManager.session.status : 'no_session',
    postgres: isPostgresConfigured,
    timestamp: Date.now()
  });
});

// Host authentication endpoint
app.post('/api/host/login', authLimiter, async (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Password is required.' });
  }

  const isValid = await auth.verifyPassword(password, HOST_PASSWORD_HASH);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid organizer password.' });
  }

  req.session.isHost = true;
  const hostToken = 'host_' + require('crypto').randomBytes(16).toString('hex');
  req.session.hostToken = hostToken;

  res.json({ success: true, hostToken });
});

// Issue projector pairing token
app.post('/api/host/projector-token', (req, res) => {
  if (!req.session || !req.session.isHost) {
    return res.status(403).json({ error: 'Unauthorized.' });
  }
  if (!gameManager.session) {
    return res.status(400).json({ error: 'No active game session created yet.' });
  }
  const token = auth.issueProjectorToken(gameManager.session.id);
  res.json({ success: true, token });
});

// Issue showdown writer token
app.post('/api/host/writer-token', (req, res) => {
  if (!req.session || !req.session.isHost) {
    return res.status(403).json({ error: 'Unauthorized.' });
  }
  const { writerId, writerName } = req.body;
  if (!writerId || !writerName) {
    return res.status(400).json({ error: 'writerId and writerName are required.' });
  }
  const token = auth.issueWriterToken(gameManager.session?.id || 'session_default', writerId, writerName);
  res.json({ success: true, token });
});

// Real-time Socket.IO Connection Layer
io.on('connection', (socket) => {
  // 1. Player joins game
  socket.on('player_join', async (payload, callback) => {
    try {
      const { pin, displayName, token, isPracticeOnly } = payload;
      const result = await gameManager.joinPlayer(pin, displayName, token, isPracticeOnly);

      gameManager.connectedSockets.set(socket.id, {
        role: 'player',
        token: result.token,
        playerId: result.player.id
      });

      socket.join(`player_${result.player.id}`);

      const playerState = await gameManager.getPlayerState(result.player.id);
      if (typeof callback === 'function') {
        callback({ success: true, ...result, state: playerState });
      }
      socket.emit('player_state_update', playerState);
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 2. Player submits answer
  socket.on('player_submit', async (payload, callback) => {
    try {
      const info = gameManager.connectedSockets.get(socket.id);
      if (!info || info.role !== 'player') {
        throw new Error('Not connected as a registered player.');
      }
      const session = gameManager.session;
      if (!session) throw new Error('No active game session.');

      // Reject if submissions locked or expired
      if (session.status !== 'question_active' && session.status !== 'practice_active' && session.status !== 'showdown_voting') {
        throw new Error('Submissions are currently locked.');
      }

      const now = Date.now();
      if (session.deadlineMs > 0 && now > session.deadlineMs + 1000) {
        throw new Error('Submission deadline has passed.');
      }

      const { questionId, chosenOption, actionId } = payload;
      const q = gameManager.getActiveQuestion();
      if (!q) throw new Error('No active question to answer.');

      const activeQId = q.id || 'round_4_showdown';
      if (questionId !== activeQId) {
        throw new Error('Submitted question ID does not match active question.');
      }

      let isCorrect = false;
      if (session.status === 'showdown_voting') {
        isCorrect = (chosenOption === session.showdownMappings?.correctAnswer);
      } else {
        isCorrect = (chosenOption === q.answer);
      }

      const subRes = await scoring.submitAnswer(session.id, info.playerId, activeQId, chosenOption, isCorrect, actionId);
      if (!subRes.success) {
        throw new Error(subRes.reason);
      }

      if (typeof callback === 'function') {
        callback({ success: true, chosenOption });
      }

      // Update state for this player and notify host of new submission count
      const updatedState = await gameManager.getPlayerState(info.playerId);
      socket.emit('player_state_update', updatedState);

      const hostState = await gameManager.getHostState();
      io.to(`host_${session.id}`).emit('host_state_update', hostState);
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 3. Player purchases hint (-25 XP)
  socket.on('player_buy_hint', async (payload, callback) => {
    try {
      const info = gameManager.connectedSockets.get(socket.id);
      if (!info || info.role !== 'player') {
        throw new Error('Not connected as a registered player.');
      }
      const session = gameManager.session;
      if (!session) throw new Error('No active game session.');

      if (session.status !== 'question_active' && session.status !== 'practice_active') {
        throw new Error('Hints can only be purchased while a question is active.');
      }

      const q = gameManager.getActiveQuestion();
      if (!q) throw new Error('No active question.');

      if (session.currentRound === 4) {
        throw new Error('No hints are allowed during the Tiebreaker round.');
      }

      const { questionId, actionId } = payload;
      const activeQId = q.id || 'round_4_showdown';
      if (questionId !== activeQId) {
        throw new Error('Question ID mismatch.');
      }

      // Unscored practice hint is free
      if (q.isPractice) {
        if (typeof callback === 'function') {
          callback({ success: true, hintText: q.hint, balance: 100 });
        }
        return;
      }

      const res = await scoring.purchaseHint(session.id, info.playerId, activeQId, actionId);
      if (!res.success) {
        throw new Error(res.reason);
      }

      if (typeof callback === 'function') {
        callback({ success: true, hintText: q.hint, balance: res.balance });
      }

      const updatedState = await gameManager.getPlayerState(info.playerId);
      socket.emit('player_state_update', updatedState);
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 4. Host connects and claims lease
  socket.on('host_auth', async (payload, callback) => {
    try {
      const { password, hostToken } = payload;
      let authorized = false;

      if (hostToken) {
        authorized = true;
      } else if (password) {
        authorized = await auth.verifyPassword(password, HOST_PASSWORD_HASH);
      }

      if (!authorized) {
        throw new Error('Unauthorized host access.');
      }

      if (!gameManager.session) {
        await gameManager.createSession();
      }

      const lease = auth.claimHostLease(gameManager.session.id, socket.id);
      if (!lease.success) {
        console.warn('[HOST] Lease warning:', lease.reason);
      }

      gameManager.connectedSockets.set(socket.id, { role: 'host' });
      socket.join(`host_${gameManager.session.id}`);

      const hostState = await gameManager.getHostState();
      if (typeof callback === 'function') {
        callback({ success: true, state: hostState, lease });
      }
      socket.emit('host_state_update', hostState);
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 5. Host actions
  socket.on('host_action', async (payload, callback) => {
    try {
      const info = gameManager.connectedSockets.get(socket.id);
      if (!info || info.role !== 'host') {
        throw new Error('Unauthorized.');
      }
      const { action, params } = payload;

      switch (action) {
        case 'create_session':
          await gameManager.createSession(params?.pack || null);
          break;
        case 'advance_intro':
          await gameManager.advanceToIntro();
          break;
        case 'launch_practice':
          await gameManager.launchPracticeQuestion();
          break;
        case 'reveal_practice':
          await gameManager.revealPracticeQuestion();
          break;
        case 'start_round':
          await gameManager.startRoundIntro(params.roundNumber);
          break;
        case 'start_countdown':
          await gameManager.startPreparationCountdown();
          break;
        case 'open_audio_voting':
          gameManager.openAudioVotingPeriod();
          break;
        case 'replay_audio':
          gameManager.replayAudio();
          break;
        case 'resume_after_replay':
          gameManager.resumeAfterAudioReplay();
          break;
        case 'pause_timer':
          gameManager.pauseTimer();
          break;
        case 'resume_timer':
          gameManager.resumeTimer();
          break;
        case 'lock_submissions':
          await gameManager.lockSubmissions();
          break;
        case 'reveal_answer':
          await gameManager.revealAnswer();
          break;
        case 'next_question':
          await gameManager.nextQuestion();
          break;
        case 'show_standings':
          await gameManager.showStandings();
          break;
        case 'prepare_showdown':
          gameManager.prepareShowdownVoting(params.writer1Text, params.writer2Text, params.aiText);
          break;
        case 'reveal_showdown':
          await gameManager.revealShowdown();
          break;
        case 'void_question':
          if (gameManager.session) {
            const q = gameManager.getActiveQuestion();
            if (q) {
              await scoring.voidQuestion(gameManager.session.id, q.id, 'Host Organizer', params.reason || 'Host voided question');
              await gameManager.broadcastState();
            }
          }
          break;
        case 'host_adjust_score':
          if (gameManager.session) {
            await scoring.applyHostAdjustment(
              gameManager.session.id,
              params.playerId,
              params.deltaXp,
              params.reason,
              'Host Organizer'
            );
            await gameManager.broadcastState();
          }
          break;
        case 'end_game':
          gameManager.endGame();
          break;
        default:
          throw new Error(`Unknown host action: ${action}`);
      }

      if (typeof callback === 'function') {
        callback({ success: true });
      }
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 6. Projector connects with presentation token
  socket.on('projector_join', async (payload, callback) => {
    try {
      const { token } = payload;
      const valid = auth.validateProjectorToken(token);
      if (!valid && process.env.NODE_ENV === 'production') {
        throw new Error('Invalid or expired presentation token.');
      }

      if (!gameManager.session) {
        await gameManager.createSession();
      }

      gameManager.connectedSockets.set(socket.id, { role: 'projector' });
      socket.join(`projector_${gameManager.session.id}`);

      const audienceState = await gameManager.getAudienceSafeState();
      if (typeof callback === 'function') {
        callback({ success: true, state: audienceState });
      }
      socket.emit('state_update', audienceState);
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 7. Projector audio playback finished event
  socket.on('projector_audio_finished', () => {
    if (gameManager.session && gameManager.session.status === 'audio_playback') {
      gameManager.openAudioVotingPeriod();
    }
  });

  // 8. Round 4 Showdown Writer joins
  socket.on('writer_join', (payload, callback) => {
    try {
      const { token } = payload;
      const info = auth.validateWriterToken(token);
      if (!info && process.env.NODE_ENV === 'production') {
        throw new Error('Invalid writer token.');
      }
      const writerId = info ? info.writerId : (payload.writerId || 'writer_1');
      const writerName = info ? info.writerName : (payload.writerName || 'Writer');

      gameManager.connectedSockets.set(socket.id, { role: 'writer', writerId, writerName });
      if (typeof callback === 'function') {
        callback({ success: true, writerId, writerName, prompt: gameManager.session?.structuredRounds[3]?.prompt });
      }
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 9. Showdown Writer submits text
  socket.on('writer_submit', (payload, callback) => {
    try {
      const info = gameManager.connectedSockets.get(socket.id);
      if (!info || info.role !== 'writer') {
        throw new Error('Unauthorized writer submission.');
      }
      gameManager.submitShowdownText(info.writerId, info.writerName, payload.text);
      if (typeof callback === 'function') {
        callback({ success: true });
      }
    } catch (err) {
      if (typeof callback === 'function') {
        callback({ success: false, error: err.message });
      }
    }
  });

  // 10. Disconnection
  socket.on('disconnect', () => {
    const info = gameManager.connectedSockets.get(socket.id);
    if (info && info.role === 'host') {
      auth.releaseHostLease(socket.id);
    }
    gameManager.connectedSockets.delete(socket.id);
  });
});

async function startServer() {
  await runMigrations();
  await gameManager.initialize();
  // Create initial game session immediately so PIN is available
  await gameManager.createSession();

  server.listen(PORT, () => {
    console.log(`[SERVER] BOT OR NOT? platform live at http://localhost:${PORT}`);
    console.log(`[SERVER] Active Game PIN: ${gameManager.session.pin}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, server, gameManager };
