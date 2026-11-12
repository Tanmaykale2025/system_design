import sys
from app.database.base import Base, init_models
from app.database.session import engine, SessionLocal
from app.database.seed_data import seed_database
from app.database.seed_content import seed_learning_content
from app.database.migrations import run_migrations
from app.core.logging import logger

def main():
    logger.info("Initializing database tables...")
    init_models()
    Base.metadata.create_all(bind=engine)
    run_migrations(engine)
    
    db = SessionLocal()
    try:
        seed_database(db)
        seed_learning_content(db)
        logger.info("Database successfully seeded with 30-Day System Design Curriculum!")
    except Exception as e:
        logger.error(f"Error during seeding: {e}", exc_info=True)
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    main()
