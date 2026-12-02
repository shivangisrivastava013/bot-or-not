// database/db.js
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

let pool = null;
let memoryStore = null;

const isPostgresConfigured = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());

const STATE_SNAPSHOT_PATH = path.join(__dirname, '..', 'storage', 'runtime_state.json');
const IS_TEST_RUN = process.execArgv.some(a => a.includes('test')) || process.argv.some(a => a.includes('test'));

function serializeMemoryStore() {
  if (!memoryStore || IS_TEST_RUN) return;
  try {
    fs.mkdirSync(path.dirname(STATE_SNAPSHOT_PATH), { recursive: true });
    const snapshot = {
      sessions: Array.from(memoryStore.sessions.entries()),
      players: Array.from(memoryStore.players.entries()),
      ledger: memoryStore.ledger,
      submissions: Array.from(memoryStore.submissions.entries()),
      hints: Array.from(memoryStore.hints.entries()),
      showdown: memoryStore.showdown,
      audit: memoryStore.audit
    };
    const tmpPath = STATE_SNAPSHOT_PATH + '.tmp';
    fs.writeFileSync(tmpPath, JSON.stringify(snapshot), 'utf-8');
    fs.renameSync(tmpPath, STATE_SNAPSHOT_PATH);
  } catch (err) {
    console.warn('[DB] Failed to persist local runtime snapshot:', err.message);
  }
}

function hydrateMemoryStore() {
  if (IS_TEST_RUN || !fs.existsSync(STATE_SNAPSHOT_PATH)) return null;
  try {
    const raw = fs.readFileSync(STATE_SNAPSHOT_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      sessions: new Map(parsed.sessions || []),
      players: new Map(parsed.players || []),
      ledger: parsed.ledger || [],
      submissions: new Map(parsed.submissions || []),
      hints: new Map(parsed.hints || []),
      showdown: parsed.showdown || [],
      audit: parsed.audit || []
    };
  } catch (err) {
    console.warn('[DB] Failed to hydrate runtime snapshot:', err.message);
    return null;
  }
}

if (isPostgresConfigured) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false }
  });
} else {
  // Persistent store (file-backed outside test runs when PostgreSQL is not provisioned)
  memoryStore = hydrateMemoryStore() || {
    sessions: new Map(),
    players: new Map(),
    ledger: [],
    submissions: new Map(), // key: session_id:player_id:question_id
    hints: new Map(), // key: session_id:player_id:question_id
    showdown: [],
    audit: []
  };
}

async function query(text, params = []) {
  if (pool) {
    return pool.query(text, params);
  }

  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  if (lower.startsWith('select')) {
    // 1. SELECT count(*) FROM players
    if (lower.includes('count(*)') && lower.includes('from players')) {
      const sid = params[0];
      let count = 0;
      for (const p of memoryStore.players.values()) {
        if (!sid || p.session_id === sid) count++;
      }
      return { rows: [{ count }] };
    }

    // 2. game_sessions queries
    if (lower.includes('from game_sessions')) {
      if (lower.includes('order by created_at desc')) {
        const all = Array.from(memoryStore.sessions.values());
        all.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
        const filtered = lower.includes("status != 'finished'")
          ? all.filter(s => s.status !== 'finished')
          : all;
        return { rows: filtered.slice(0, 1).map(s => ({ ...s })) };
      }
      const param = params[0];
      for (const s of memoryStore.sessions.values()) {
        if (s.pin === param || s.id === param) {
          return { rows: [{ ...s }] };
        }
      }
      return { rows: [] };
    }

    // 3. players queries
    if (lower.includes('from players')) {
      if (lower.includes('where token =') || lower.includes('where session_id = $1 and token = $2')) {
        const token = params.length === 2 ? params[1] : params[0];
        for (const p of memoryStore.players.values()) {
          if (p.token === token) return { rows: [{ ...p }] };
        }
        return { rows: [] };
      }
      if (lower.includes('where session_id = $1')) {
        const sid = params[0];
        const res = [];
        for (const p of memoryStore.players.values()) {
          if (p.session_id === sid) res.push({ ...p });
        }
        return { rows: res };
      }
    }

    // 4. score_ledger queries
    if (lower.includes('from score_ledger')) {
      let filtered = [...memoryStore.ledger];
      if (lower.includes('where session_id = $1')) {
        filtered = filtered.filter(l => l.session_id === params[0]);
      }
      if (lower.includes('player_id = $2') || lower.includes('and player_id =')) {
        const pid = params[1];
        filtered = filtered.filter(l => l.player_id === pid);
      }
      if (lower.includes('question_id = $2') || lower.includes('question_id = $3')) {
        const reasonParamIdx = (lower.includes('reason = $3') || lower.includes('reason = $4')) ? params.length - 1 : -1;
        const qid = params.find((p, idx) => idx > 0 && idx !== reasonParamIdx && typeof p === 'string' && !['STARTING_BALANCE', 'CORRECT_ANSWER', 'TIEBREAKER_SPEED_BONUS'].includes(p));
        if (qid) filtered = filtered.filter(l => l.question_id === qid);
      }
      if (lower.includes('reason = $3') || lower.includes('reason = $4')) {
        const reason = params[params.length - 1];
        filtered = filtered.filter(l => l.reason === reason);
      }
      return { rows: filtered };
    }

    // 5. submissions queries
    if (lower.includes('from submissions')) {
      const sid = params[0];
      const res = [];
      for (const sub of memoryStore.submissions.values()) {
        if (sub.session_id !== sid) continue;
        if (lower.includes('player_id = $2') && sub.player_id !== params[1]) continue;
        const qid = lower.includes('player_id = $2') ? params[2] : params[1];
        if (qid && sub.question_id !== qid) continue;
        res.push({ ...sub });
      }
      return { rows: res };
    }

    // 6. hint_purchases queries
    if (lower.includes('from hint_purchases')) {
      const sid = params[0];
      const res = [];
      for (const hint of memoryStore.hints.values()) {
        if (hint.session_id !== sid) continue;
        if (lower.includes('player_id = $2') && hint.player_id !== params[1]) continue;
        const qid = lower.includes('player_id = $2') ? params[2] : params[1];
        if (qid && hint.question_id !== qid) continue;
        if (lower.includes('refunded = false') && hint.refunded) continue;
        res.push({ ...hint });
      }
      return { rows: res };
    }

    // 7. showdown_submissions queries
    if (lower.includes('from showdown_submissions')) {
      const [sid] = params;
      const res = memoryStore.showdown.filter(s => s.session_id === sid);
      return { rows: res };
    }

    // 8. audit_log queries
    if (lower.includes('from audit_log')) {
      const [sid] = params;
      const res = memoryStore.audit.filter(s => s.session_id === sid);
      return { rows: res };
    }
  }

  if (lower.startsWith('insert into game_sessions')) {
    const s = {
      id: params[0],
      pin: params[1],
      status: params[2] || 'lobby',
      current_round: params[3] || 0,
      current_question_index: params[4] || 0,
      phase: params[5] || 'lobby',
      deadline_ms: params[6] || 0,
      pack_id: params[7] || 'official_gwics_v1',
      pack_version: params[8] || '1.0.0',
      question_order: typeof params[9] === 'string' ? JSON.parse(params[9]) : (params[9] || []),
      text_mappings: typeof params[10] === 'string' ? JSON.parse(params[10]) : (params[10] || {}),
      showdown_mappings: typeof params[11] === 'string' ? JSON.parse(params[11]) : (params[11] || {}),
      is_paused: false,
      paused_remaining_ms: 0,
      audio_replayed: false,
      joining_closed: false,
      revision: 1,
      created_at: Date.now()
    };
    memoryStore.sessions.set(s.id, s);
    serializeMemoryStore();
    return { rows: [s] };
  }

  if (lower.startsWith('update game_sessions')) {
    const id = params[9];
    const existing = memoryStore.sessions.get(id);
    if (existing) {
      existing.status = params[0];
      existing.current_round = params[1];
      existing.current_question_index = params[2];
      existing.deadline_ms = params[3];
      existing.is_paused = Boolean(params[4]);
      existing.paused_remaining_ms = params[5] || 0;
      existing.audio_replayed = Boolean(params[6]);
      existing.joining_closed = Boolean(params[7]);
      existing.revision = params[8];
      existing.updated_at = Date.now();
      serializeMemoryStore();
      return { rows: [{ ...existing }] };
    }
    return { rows: [] };
  }

  if (lower.startsWith('insert into players')) {
    const p = {
      id: params[0],
      session_id: params[1],
      token: params[2],
      display_name: params[3],
      socket_id: params[4] || null,
      connected: true,
      is_practice_only: Boolean(params[5]),
      joined_at: new Date()
    };
    memoryStore.players.set(p.id, p);
    serializeMemoryStore();
    return { rows: [p] };
  }

  if (lower.startsWith('insert into score_ledger')) {
    const entry = {
      id: memoryStore.ledger.length + 1,
      session_id: params[0],
      player_id: params[1],
      question_id: params[2],
      delta_xp: params[3],
      balance_after: params[4],
      reason: params[5],
      action_id: params[6] || null,
      created_at: new Date()
    };
    memoryStore.ledger.push(entry);
    serializeMemoryStore();
    return { rows: [entry] };
  }

  if (lower.startsWith('insert into submissions')) {
    const key = `${params[0]}:${params[1]}:${params[2]}`;
    if (memoryStore.submissions.has(key)) {
      const err = new Error('duplicate key value violates unique constraint');
      err.code = '23505';
      throw err;
    }
    const sub = {
      session_id: params[0],
      player_id: params[1],
      question_id: params[2],
      chosen_option: params[3],
      is_correct: params[4],
      action_id: params[5] || null,
      submitted_at: new Date()
    };
    memoryStore.submissions.set(key, sub);
    serializeMemoryStore();
    return { rows: [sub] };
  }

  if (lower.startsWith('insert into hint_purchases')) {
    const key = `${params[0]}:${params[1]}:${params[2]}`;
    if (memoryStore.hints.has(key)) {
      const err = new Error('duplicate key value violates unique constraint');
      err.code = '23505';
      throw err;
    }
    const hint = {
      id: memoryStore.hints.size + 1,
      session_id: params[0],
      player_id: params[1],
      question_id: params[2],
      cost: params[3] || 25,
      refunded: false,
      action_id: params[4] || null,
      purchased_at: new Date()
    };
    memoryStore.hints.set(key, hint);
    serializeMemoryStore();
    return { rows: [hint] };
  }

  if (lower.startsWith('insert into showdown_submissions')) {
    const entry = {
      session_id: params[0],
      writer_id: params[1],
      writer_name: params[2],
      text: params[3],
      submitted_at: new Date()
    };
    memoryStore.showdown.push(entry);
    return { rows: [entry] };
  }

  if (lower.startsWith('insert into audit_log')) {
    const entry = {
      session_id: params[0],
      actor: params[1],
      action: params[2],
      reason: params[3],
      details: params[4],
      created_at: new Date()
    };
    memoryStore.audit.push(entry);
    return { rows: [entry] };
  }

  return { rows: [] };
}

async function runMigrations() {
  if (pool) {
    const migrationFile = path.join(__dirname, 'migrations', '001_initial_schema.sql');
    const sql = fs.readFileSync(migrationFile, 'utf-8');
    await pool.query(sql);
    console.log('[DB] PostgreSQL migrations applied successfully.');
  } else {
    console.log('[DB] In-memory database store initialized for local execution.');
  }
}

module.exports = {
  query,
  runMigrations,
  getMemoryStore: () => memoryStore,
  isPostgresConfigured
};
