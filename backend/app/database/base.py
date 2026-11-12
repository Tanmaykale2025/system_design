from sqlalchemy.orm import declarative_base

Base = declarative_base()

def init_models():
    # Ensure all models are imported so Base.metadata is fully populated
    import app.models.user  # noqa
    import app.models.learning_day  # noqa
    import app.models.topic  # noqa
    import app.models.daily_task  # noqa
    import app.models.topic_progress  # noqa
    import app.models.daily_notes  # noqa
    import app.models.user_settings  # noqa
    import app.models.notification_subscription  # noqa
    import app.models.learning_content  # noqa
