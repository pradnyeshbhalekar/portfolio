-- The tables in Neon. Already there; this is for setting up a new database.
CREATE TABLE IF NOT EXISTS posts (
    id TEXT COLLATE "C" PRIMARY KEY,
    kind TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    media JSONB NOT NULL DEFAULT '[]',
    title TEXT,
    body TEXT,
    minutes INTEGER,
    done BOOLEAN,
    created_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS post_views (
    post_id TEXT COLLATE "C" NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    day DATE NOT NULL,
    views INTEGER NOT NULL,
    PRIMARY KEY (post_id, day)
);
