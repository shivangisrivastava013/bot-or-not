-- 001_initial_schema.sql
-- PostgreSQL migration for BOT OR NOT? game engine

CREATE TABLE IF NOT EXISTS game_sessions (
    id VARCHAR(64) PRIMARY KEY,
    pin VARCHAR(8) UNIQUE NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'lobby', -- lobby, intro, round_intro, countdown, question_active, locked, reveal, round_standings, showdown_writing, showdown_voting, showdown_reveal, finished
    current_round INT NOT NULL DEFAULT 0,
    current_question_index INT NOT NULL DEFAULT 0,
    phase VARCHAR(32) NOT NULL DEFAULT 'lobby',
    deadline_ms BIGINT DEFAULT 0,
    pack_id VARCHAR(64) NOT NULL DEFAULT 'official_gwics_v1',
    pack_version VARCHAR(32) NOT NULL DEFAULT '1.0.0',
    question_order JSONB NOT NULL DEFAULT '[]',
    text_mappings JSONB NOT NULL DEFAULT '{}',
    showdown_mappings JSONB NOT NULL DEFAULT '{}',
    is_paused BOOLEAN NOT NULL DEFAULT FALSE,
    paused_remaining_ms BIGINT DEFAULT 0,
    audio_replayed BOOLEAN NOT NULL DEFAULT FALSE,
    joining_closed BOOLEAN NOT NULL DEFAULT FALSE,
    revision INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS players (
    id VARCHAR(64) PRIMARY KEY,
    session_id VARCHAR(64) REFERENCES game_sessions(id) ON DELETE CASCADE,
    token VARCHAR(64) UNIQUE NOT NULL,
    display_name VARCHAR(64) NOT NULL,
    socket_id VARCHAR(64),
    connected BOOLEAN NOT NULL DEFAULT TRUE,
    is_practice_only BOOLEAN NOT NULL DEFAULT FALSE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS score_ledger (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) REFERENCES game_sessions(id) ON DELETE CASCADE,
    player_id VARCHAR(64) REFERENCES players(id) ON DELETE CASCADE,
    question_id VARCHAR(64),
    delta_xp INT NOT NULL,
    balance_after INT NOT NULL,
    reason VARCHAR(128) NOT NULL,
    action_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS submissions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) REFERENCES game_sessions(id) ON DELETE CASCADE,
    player_id VARCHAR(64) REFERENCES players(id) ON DELETE CASCADE,
    question_id VARCHAR(64) NOT NULL,
    chosen_option VARCHAR(64) NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_correct BOOLEAN DEFAULT NULL,
    action_id VARCHAR(64),
    CONSTRAINT unique_player_question_submission UNIQUE (session_id, player_id, question_id)
);

CREATE TABLE IF NOT EXISTS hint_purchases (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) REFERENCES game_sessions(id) ON DELETE CASCADE,
    player_id VARCHAR(64) REFERENCES players(id) ON DELETE CASCADE,
    question_id VARCHAR(64) NOT NULL,
    cost INT NOT NULL DEFAULT 25,
    refunded BOOLEAN NOT NULL DEFAULT FALSE,
    purchased_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    action_id VARCHAR(64),
    CONSTRAINT unique_player_question_hint UNIQUE (session_id, player_id, question_id)
);

CREATE TABLE IF NOT EXISTS showdown_submissions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) REFERENCES game_sessions(id) ON DELETE CASCADE,
    writer_id VARCHAR(64) NOT NULL,
    writer_name VARCHAR(64) NOT NULL,
    text TEXT NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_log (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64) REFERENCES game_sessions(id) ON DELETE CASCADE,
    actor VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    reason TEXT,
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_players_session ON players(session_id);
CREATE INDEX IF NOT EXISTS idx_ledger_session_player ON score_ledger(session_id, player_id);
CREATE INDEX IF NOT EXISTS idx_submissions_session_q ON submissions(session_id, question_id);
