from sqlalchemy.orm import Session
from app.models.user import User
from app.models.learning_day import LearningDay
from app.models.topic import Topic
from app.models.daily_task import DailyTask
from app.models.topic_progress import TopicProgress
from app.models.daily_notes import DailyNotes
from app.models.user_settings import UserSettings
from app.core.security import hash_password
from app.core.logging import logger

DAYS_DATA = [
    # Week 1
    {
        "day_number": 1,
        "title": "System Design Introduction",
        "week_number": 1,
        "category": "HLD",
        "milestone": "Understand fundamentals of distributed architectures and scalability",
        "expected_outcomes": "Gain clarity on client-server cycles, vertical vs horizontal scaling trade-offs, and HLD vs LLD distinctions.",
        "topics": [
            "What is System Design?",
            "Why System Design?",
            "HLD vs LLD",
            "Scalability fundamentals",
            "Client-Server Architecture",
            "Request-Response Cycle"
        ]
    },
    {
        "day_number": 2,
        "title": "Networking Basics",
        "week_number": 1,
        "category": "HLD",
        "milestone": "Master internet protocols and network request flows",
        "expected_outcomes": "Understand TCP/IP, DNS lookup resolution, port binding, and secure HTTP/HTTPS handshakes.",
        "topics": [
            "HTTP and HTTPS",
            "DNS",
            "TCP/IP",
            "IP Addresses",
            "Ports",
            "Networking request-response flow"
        ]
    },
    {
        "day_number": 3,
        "title": "APIs and Architecture",
        "week_number": 1,
        "category": "HLD",
        "milestone": "Differentiate monolithic vs microservice paradigms and communication styles",
        "expected_outcomes": "Design RESTful contracts, assess real-time WebSockets vs HTTP polling, and evaluate monolithic vs microservice trade-offs.",
        "topics": [
            "REST APIs",
            "WebSockets",
            "Monolithic Architecture",
            "Microservices Architecture",
            "Architecture comparison"
        ]
    },
    {
        "day_number": 4,
        "title": "Communication and Scaling",
        "week_number": 1,
        "category": "HLD",
        "milestone": "Apply synchronous vs asynchronous communication and scale strategies",
        "expected_outcomes": "Identify bottlenecks in synchronous blocking calls and devise horizontal auto-scaling strategies.",
        "topics": [
            "Synchronous Communication",
            "Asynchronous Communication",
            "Vertical Scaling",
            "Horizontal Scaling"
        ]
    },
    {
        "day_number": 5,
        "title": "Databases",
        "week_number": 1,
        "category": "HLD",
        "milestone": "Select appropriate relational and non-relational storage",
        "expected_outcomes": "Choose between SQL and NoSQL engines, and understand use-cases for PostgreSQL, MongoDB, and Redis.",
        "topics": [
            "Database fundamentals",
            "SQL",
            "NoSQL",
            "MySQL",
            "PostgreSQL",
            "MongoDB",
            "Redis",
            "SQL vs NoSQL"
        ]
    },
    {
        "day_number": 6,
        "title": "Database Scaling",
        "week_number": 1,
        "category": "HLD",
        "milestone": "Implement database scaling and replication patterns",
        "expected_outcomes": "Design primary-replica read/write split topologies and horizontal database sharding schemas.",
        "topics": [
            "Vertical Database Scaling",
            "Horizontal Database Scaling",
            "Database Replication",
            "Database Sharding"
        ]
    },
    {
        "day_number": 7,
        "title": "Weekly Revision",
        "week_number": 1,
        "category": "HLD",
        "milestone": "Consolidate Week 1 concepts with an end-to-end architecture exercise",
        "expected_outcomes": "Design Employee Management System architecture and pass the weekly assessment.",
        "topics": [
            "Revise Days 1–3",
            "Revise Days 4–6",
            "Employee Management System architecture",
            "Weekly assessment"
        ]
    },
    # Week 2
    {
        "day_number": 8,
        "title": "Caching",
        "week_number": 2,
        "category": "HLD",
        "milestone": "Implement in-memory caching tiers for ultra-low latency reads",
        "expected_outcomes": "Design write-through, write-back, and cache-aside patterns while tracking cache hit/miss rates.",
        "topics": [
            "Caching fundamentals",
            "Cache Hit",
            "Cache Miss"
        ]
    },
    {
        "day_number": 9,
        "title": "Cache Eviction and Load Balancing",
        "week_number": 2,
        "category": "HLD",
        "milestone": "Master eviction policies and traffic distribution algorithms",
        "expected_outcomes": "Implement LRU/LFU cache policies and configure Round Robin vs Least Connections load balancing.",
        "topics": [
            "LRU",
            "LFU",
            "Load Balancing",
            "Round Robin",
            "Least Connections"
        ]
    },
    {
        "day_number": 10,
        "title": "Request Routing",
        "week_number": 2,
        "category": "HLD",
        "milestone": "Understand reverse proxies, gateway routing, and session state",
        "expected_outcomes": "Configure reverse proxies (Nginx), sticky sessions, and centralized Redis session management.",
        "topics": [
            "Reverse Proxy",
            "Session Persistence",
            "Session Management"
        ]
    },
    {
        "day_number": 11,
        "title": "CDN",
        "week_number": 2,
        "category": "HLD",
        "milestone": "Distribute static & dynamic media with Content Delivery Networks",
        "expected_outcomes": "Architect edge caching servers, reduce TTFB (Time to First Byte), and manage CDN cache invalidations.",
        "topics": [
            "CDN Fundamentals",
            "Edge Servers",
            "Origin Servers",
            "CDN Caching",
            "Cache Hit and Cache Miss"
        ]
    },
    {
        "day_number": 12,
        "title": "Messaging Queues",
        "week_number": 2,
        "category": "HLD",
        "milestone": "Decouple services with message brokers and event-driven architectures",
        "expected_outcomes": "Compare Apache Kafka log-based streaming vs RabbitMQ message queues for event-driven systems.",
        "topics": [
            "Messaging Queue Fundamentals",
            "Producer",
            "Consumer",
            "Message Broker",
            "Apache Kafka",
            "RabbitMQ"
        ]
    },
    {
        "day_number": 13,
        "title": "Reliability",
        "week_number": 2,
        "category": "HLD",
        "milestone": "Design resilient and highly available distributed systems",
        "expected_outcomes": "Apply CAP theorem trade-offs (CP vs AP) and implement circuit breakers, redundancy, and failover.",
        "topics": [
            "CAP Theorem",
            "Fault Tolerance",
            "High Availability",
            "Server and Network Failures"
        ]
    },
    {
        "day_number": 14,
        "title": "HLD Assessment",
        "week_number": 2,
        "category": "HLD",
        "milestone": "Design YouTube-like scalable architecture integrating all HLD components",
        "expected_outcomes": "Pass Week 2 assessment with a complete multi-tier media streaming high-level design diagram.",
        "topics": [
            "Revise caching, load balancing and CDN",
            "Revise messaging queues and reliability",
            "YouTube-like scalable architecture",
            "Weekly assessment"
        ]
    },
    # Week 3
    {
        "day_number": 15,
        "title": "OOP Fundamentals",
        "week_number": 3,
        "category": "LLD",
        "milestone": "Anchor object-oriented programming primitives for clean code",
        "expected_outcomes": "Structure clean class hierarchies, maintain strong cohesion, and avoid leaky abstractions.",
        "topics": [
            "Classes",
            "Objects",
            "Attributes",
            "Methods"
        ]
    },
    {
        "day_number": 16,
        "title": "Four Pillars of OOP",
        "week_number": 3,
        "category": "LLD",
        "milestone": "Master Encapsulation, Inheritance, Polymorphism, Abstraction",
        "expected_outcomes": "Apply dynamic polymorphism, favor composition over deep inheritance, and hide internal states.",
        "topics": [
            "Encapsulation",
            "Inheritance",
            "Polymorphism",
            "Abstraction"
        ]
    },
    {
        "day_number": 17,
        "title": "SOLID Principles",
        "week_number": 3,
        "category": "LLD",
        "milestone": "Write maintainable, extensible code adhering to SOLID principles",
        "expected_outcomes": "Identify and refactor SOLID code smells across real-world codebases.",
        "topics": [
            "Single Responsibility",
            "Open-Closed",
            "Liskov Substitution",
            "Interface Segregation",
            "Dependency Inversion"
        ]
    },
    {
        "day_number": 18,
        "title": "Creational Design Patterns",
        "week_number": 3,
        "category": "LLD",
        "milestone": "Implement Singleton, Factory Method, and Builder patterns",
        "expected_outcomes": "Safely create objects with thread-safe singletons, factory polymorphism, and fluent builders.",
        "topics": [
            "Singleton",
            "Factory Method",
            "Builder"
        ]
    },
    {
        "day_number": 19,
        "title": "Structural Design Patterns",
        "week_number": 3,
        "category": "LLD",
        "milestone": "Compose classes and objects with Adapter, Composite, Decorator",
        "expected_outcomes": "Adapt legacy interfaces, model tree structures with composite, and dynamically attach behavior with decorators.",
        "topics": [
            "Adapter",
            "Composite",
            "Decorator"
        ]
    },
    {
        "day_number": 20,
        "title": "Behavioral Design Patterns",
        "week_number": 3,
        "category": "LLD",
        "milestone": "Master Strategy, Command, and State behavioral design patterns",
        "expected_outcomes": "Implement interchangeable algorithms with Strategy, transactional commands, and finite state machines.",
        "topics": [
            "Strategy",
            "Command",
            "State"
        ]
    },
    {
        "day_number": 21,
        "title": "LLD Assessment",
        "week_number": 3,
        "category": "LLD",
        "milestone": "Implement a full Parking Lot Low-Level Design from scratch",
        "expected_outcomes": "Code a clean Parking Lot system applying SOLID and patterns; complete Week 3 assessment.",
        "topics": [
            "Revise OOP",
            "Revise SOLID",
            "Revise all nine design patterns",
            "Parking Lot LLD exercise"
        ]
    },
    # Week 4
    {
        "day_number": 22,
        "title": "UML and Class Diagrams",
        "week_number": 4,
        "category": "LLD",
        "milestone": "Draft industry-standard UML class diagrams with correct relationships",
        "expected_outcomes": "Diagram associations, aggregations, compositions, and generalizations precisely.",
        "topics": [
            "UML Fundamentals",
            "Classes",
            "Attributes",
            "Methods",
            "Relationships",
            "Class Diagram"
        ]
    },
    {
        "day_number": 23,
        "title": "Use Case and Sequence Diagrams",
        "week_number": 4,
        "category": "LLD",
        "milestone": "Visualize temporal interactions and user system boundaries",
        "expected_outcomes": "Draft actor use cases and multi-lifeline asynchronous sequence diagrams.",
        "topics": [
            "Actors",
            "Use Cases",
            "System Interactions",
            "Sequence Diagram",
            "Message Flow"
        ]
    },
    {
        "day_number": 24,
        "title": "Activity and Component Diagrams",
        "week_number": 4,
        "category": "LLD",
        "milestone": "Model operational workflows and modular software architectures",
        "expected_outcomes": "Diagram complex decision branches and pluggable component dependency graphs.",
        "topics": [
            "Activity Diagram",
            "Decision Paths",
            "Component Diagram",
            "Component Dependencies"
        ]
    },
    {
        "day_number": 25,
        "title": "Parking Lot LLD",
        "week_number": 4,
        "category": "LLD",
        "milestone": "Production-grade Low-Level Design for a multi-floor Parking Lot",
        "expected_outcomes": "Complete requirement analysis, class design, spot allocation algorithms, and entry/exit ticketing.",
        "topics": [
            "Requirements",
            "Entity Identification",
            "Class Design",
            "Parking Allocation",
            "Vehicle Entry and Exit"
        ]
    },
    {
        "day_number": 26,
        "title": "Library Management LLD",
        "week_number": 4,
        "category": "LLD",
        "milestone": "Complete end-to-end design of a Library Management System",
        "expected_outcomes": "Design book cataloging, reservation queues, fine calculation, and checkout workflows.",
        "topics": [
            "Requirements",
            "Class Design",
            "Book Issue",
            "Book Return",
            "Book Availability"
        ]
    },
    {
        "day_number": 27,
        "title": "URL Shortener HLD",
        "week_number": 4,
        "category": "HLD",
        "milestone": "Architect a TinyURL-scale URL Shortener service",
        "expected_outcomes": "Design Base62 encoding, unique ID generation (Snowflake), Redis caching, and 10k QPS scaling.",
        "topics": [
            "Requirements",
            "API Design",
            "Database Design",
            "Caching",
            "Load Balancing",
            "Scaling"
        ]
    },
    {
        "day_number": 28,
        "title": "YouTube HLD",
        "week_number": 4,
        "category": "HLD",
        "milestone": "Architect a global video streaming platform like YouTube",
        "expected_outcomes": "Design video ingestion, chunking, transcoding pipelines, distributed storage (S3), and CDN delivery.",
        "topics": [
            "Requirements",
            "System Components",
            "Database and Storage",
            "CDN",
            "Load Balancing",
            "Messaging Queues",
            "Video Processing Workflow"
        ]
    },
    {
        "day_number": 29,
        "title": "Complete Revision",
        "week_number": 4,
        "category": "HLD",
        "milestone": "360-degree review of HLD, LLD, Patterns, and UML",
        "expected_outcomes": "Identify and eliminate weak areas across all four weeks of system design topics.",
        "topics": [
            "HLD Revision",
            "LLD Revision",
            "Design Pattern Revision",
            "UML Revision",
            "Identify Weak Topics"
        ]
    },
    {
        "day_number": 30,
        "title": "Final Assessment",
        "week_number": 4,
        "category": "LLD",
        "milestone": "Full System Design Mock Interview and Capstone Certification",
        "expected_outcomes": "Conduct HLD & LLD mock interview simulations, complete live architectural diagramming, and evaluate final readiness.",
        "topics": [
            "HLD Mock Interview",
            "LLD Mock Interview",
            "Coding Assessment",
            "Architecture Diagram Assessment",
            "Final Performance Report"
        ]
    }
]

SESSIONS_TEMPLATE = [
    {
        "session_number": 1,
        "title": "Concept Learning",
        "planned_minutes": 60,
        "activity_description": "Foundational reading, architectural definitions, and key theory concepts."
    },
    {
        "session_number": 2,
        "title": "Deep Dive",
        "planned_minutes": 60,
        "activity_description": "Detailed mechanics, trade-off analysis, edge cases, and failure modes."
    },
    {
        "session_number": 3,
        "title": "Practical Implementation",
        "planned_minutes": 60,
        "activity_description": "Hands-on diagramming, architectural blueprints, or code modeling."
    },
    {
        "session_number": 4,
        "title": "Revision and Assessment",
        "planned_minutes": 30,
        "activity_description": "Rapid recall, flashcards, answering sample interview questions, and self-evaluation."
    }
]

def seed_database(db: Session):
    """Seed all 30 days, their topics, sessions, progress tracking, and user settings."""
    # Seed admin user
    admin_user = db.query(User).filter(User.email == "admin@systemdesign.local").first()
    if not admin_user:
        admin_user = User(
            email="admin@systemdesign.local",
            full_name="Administrator",
            hashed_password=hash_password("Admin@2024!"),
            is_active=True,
            is_admin=True
        )
        db.add(admin_user)
        db.flush()
        logger.info("Admin user created: admin@systemdesign.local")

    demo_user = db.query(User).filter(User.email == "demo@example.com").first()
    if not demo_user:
        demo_user = User(
            email="demo@example.com",
            full_name="Demo Engineer",
            hashed_password=hash_password("demo12345"),
            is_active=True
        )
        db.add(demo_user)
        db.flush()

    # Ensure demo user has settings
    settings = db.query(UserSettings).filter(UserSettings.user_id == demo_user.id).first()
    if not settings:
        user_settings = UserSettings(
            user_id=demo_user.id,
            reminders_enabled=True,
            reminder_time="20:00",
            timezone="Asia/Kolkata",
            notify_incomplete=True,
            notify_missed=True,
            notify_weekly=True
        )
        db.add(user_settings)
        db.commit()

    existing_days = db.query(LearningDay).count()
    if existing_days > 0:
        logger.info(f"Database already seeded with {existing_days} days.")
        return

    logger.info("Starting database seeding for 30-Day System Design Tracker...")

    for day_data in DAYS_DATA:
        learning_day = LearningDay(
            day_number=day_data["day_number"],
            title=day_data["title"],
            week_number=day_data["week_number"],
            category=day_data["category"],
            milestone=day_data["milestone"],
            expected_outcomes=day_data["expected_outcomes"],
            planned_hours=3.5,
        )
        db.add(learning_day)
        db.flush()

        # Seed Daily Tasks (Sessions)
        for s in SESSIONS_TEMPLATE:
            related_str = ", ".join(day_data["topics"][:2]) if s["session_number"] == 1 else ", ".join(day_data["topics"])
            task = DailyTask(
                day_id=learning_day.id,
                session_number=s["session_number"],
                title=s["title"],
                activity_description=s["activity_description"],
                planned_minutes=s["planned_minutes"],
                related_topics=related_str
            )
            db.add(task)

        # Seed Topics and TopicProgress for Demo User
        for idx, topic_title in enumerate(day_data["topics"]):
            topic = Topic(
                day_id=learning_day.id,
                title=topic_title,
                category=day_data["category"],
                sort_order=idx + 1
            )
            db.add(topic)
            db.flush()

            # Empty initial progress for demo user
            progress = TopicProgress(
                user_id=demo_user.id,
                topic_id=topic.id,
                is_completed=False,
                completed_at=None
            )
            db.add(progress)

        # Seed initial empty DailyNotes for demo user
        notes = DailyNotes(
            user_id=demo_user.id,
            day_id=learning_day.id,
            notes="",
            actual_study_hours=0.0
        )
        db.add(notes)

    db.commit()
    logger.info("Database seeding successfully completed!")
