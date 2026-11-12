from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine
from app.core.logging import logger

def run_migrations(engine: Engine):
    """
    Ensure schema consistency for SQLite when models have evolved (e.g. adding user_id,
    replacing single-user unique indexes with composite multi-user unique constraints).
    Runs safely and idempotently on startup.
    """
    try:
        inspector = inspect(engine)
        table_names = inspector.get_table_names()

        with engine.begin() as conn:
            # Check user_settings table
            if "user_settings" in table_names:
                cols = [c["name"] for c in inspector.get_columns("user_settings")]
                if "user_id" not in cols:
                    logger.info("Migrating table 'user_settings': adding 'user_id' column...")
                    conn.execute(text("ALTER TABLE user_settings ADD COLUMN user_id INTEGER REFERENCES users(id)"))
                    conn.execute(text("UPDATE user_settings SET user_id = 1 WHERE user_id IS NULL"))

            # Check topic_progress table
            if "topic_progress" in table_names:
                cols = [c["name"] for c in inspector.get_columns("topic_progress")]
                if "user_id" not in cols:
                    logger.info("Migrating table 'topic_progress': adding 'user_id' column...")
                    conn.execute(text("ALTER TABLE topic_progress ADD COLUMN user_id INTEGER REFERENCES users(id)"))
                    conn.execute(text("UPDATE topic_progress SET user_id = 1 WHERE user_id IS NULL"))

            # Check daily_notes table
            if "daily_notes" in table_names:
                cols = [c["name"] for c in inspector.get_columns("daily_notes")]
                if "user_id" not in cols:
                    logger.info("Migrating table 'daily_notes': adding 'user_id' column...")
                    conn.execute(text("ALTER TABLE daily_notes ADD COLUMN user_id INTEGER REFERENCES users(id)"))
                    conn.execute(text("UPDATE daily_notes SET user_id = 1 WHERE user_id IS NULL"))

            # Migrate topic_progress indexes from single-user (unique topic_id) to multi-user composite
            if "topic_progress" in table_names:
                conn.execute(text("DROP INDEX IF EXISTS ix_topic_progress_topic_id"))
                conn.execute(text("CREATE INDEX IF NOT EXISTS ix_topic_progress_topic_id ON topic_progress(topic_id)"))
                conn.execute(text("CREATE INDEX IF NOT EXISTS ix_topic_progress_user_id ON topic_progress(user_id)"))
                conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS uq_user_topic_progress ON topic_progress(user_id, topic_id)"))

            # Migrate daily_notes indexes from single-user (unique day_id) to multi-user composite
            if "daily_notes" in table_names:
                conn.execute(text("DROP INDEX IF EXISTS ix_daily_notes_day_id"))
                conn.execute(text("CREATE INDEX IF NOT EXISTS ix_daily_notes_day_id ON daily_notes(day_id)"))
                conn.execute(text("CREATE INDEX IF NOT EXISTS ix_daily_notes_user_id ON daily_notes(user_id)"))
                conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS uq_user_day_notes ON daily_notes(user_id, day_id)"))

            # Ensure user_settings indexes
            if "user_settings" in table_names:
                conn.execute(text("CREATE INDEX IF NOT EXISTS ix_user_settings_user_id ON user_settings(user_id)"))

            # Add is_admin column to users table if missing
            if "users" in table_names:
                cols = [c["name"] for c in inspector.get_columns("users")]
                if "is_admin" not in cols:
                    logger.info("Migrating table 'users': adding 'is_admin' column...")
                    conn.execute(text("ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT 0"))

    except Exception as e:
        logger.warning(f"Error checking/applying migrations: {e}")
