"""Study content for days 21-30 - advanced, project-style (see days_01_10.py for formats)."""

YT = "https://www.youtube.com/results?search_query="
SDP = "https://github.com/donnemartin/system-design-primer"

CONTENT = {
    # ----------------------------------------------------------------- DAY 21
    21: {
        "resources": [
            (1, 1, "OOP recap - Real Python", "https://realpython.com/python3-object-oriented-programming/", "article", 25),
            (1, 2, "SOLID recap", "https://www.digitalocean.com/community/conceptual-articles/s-o-l-i-d-the-first-five-principles-of-object-oriented-design", "article", 25),
            (1, 3, "Design patterns catalog (all)", "https://refactoring.guru/design-patterns/catalog", "article", 30),
            (2, 4, "Object-oriented design exercises (Primer)", SDP + "/tree/master/solutions/object_oriented_design", "repo", 30),
            (3, 4, "Awesome Low Level Design (problems)", "https://github.com/ashishps1/awesome-low-level-design", "repo", 30),
            (3, 4, "Parking lot design walkthrough", YT + "parking+lot+low+level+design+object+oriented", "video", 25),
            (4, 0, "Design Patterns Cheat Sheet", "https://refactoring.guru/design-patterns/book", "book", 15),
        ],
        "homework": [
            ("Design", "Parking Lot LLD (45 min)", "Without notes: list requirements, classes (ParkingLot, Level, Spot, Vehicle, Ticket, Payment), relationships and the allocation algorithm. Then compare with a reference.", 60),
            ("Coding", "Implement core flow", "Code park(vehicle) and unpark(ticket) with spot types and a pricing Strategy. Include 5 tests.", 60),
            ("Practice", "Pattern mapping", "Map all nine patterns learned to a one-line real example from your own experience.", 20),
        ],
        "quiz": [
            ("Which pattern suits swapping hourly vs flat-rate pricing in a parking lot?", ["Strategy", "Singleton", "Adapter", "Composite"], 0, "Pricing rules are interchangeable algorithms."),
            ("Which principle is violated if ParkingLot handles spots, payments and printing?", ["Single Responsibility", "Liskov Substitution", "Interface Segregation", "None"], 0, "One class has several reasons to change."),
            ("For a single global ParkingLot controller you might use:", ["Singleton (with care)", "Builder", "Decorator", "Command"], 0, "Singleton ensures a single coordinating instance, though DI is often preferred."),
            ("Adding a new vehicle type without editing existing code demonstrates:", ["Open-Closed Principle", "Dependency Inversion only", "Encapsulation only", "Normalisation"], 0, "Extend through new classes rather than modifying old ones."),
        ],
    },
    # ----------------------------------------------------------------- DAY 22
    22: {
        "resources": [
            (1, 1, "UML overview", "https://www.uml-diagrams.org/", "article", 15),
            (1, 6, "Class diagrams overview", "https://www.uml-diagrams.org/class-diagrams-overview.html", "article", 25),
            (1, 1, "Unified Modeling Language (Wikipedia)", "https://en.wikipedia.org/wiki/Unified_Modeling_Language", "article", 15),
            (2, 5, "UML relationships: association, aggregation, composition", "https://www.uml-diagrams.org/class-diagrams-overview.html#class-relationships", "article", 20),
            (2, 5, "Association vs aggregation vs composition", YT + "uml+association+aggregation+composition+explained", "video", 20),
            (3, 6, "Mermaid class diagram syntax", "https://mermaid.js.org/syntax/classDiagram.html", "docs", 20),
            (3, 6, "PlantUML class diagrams", "https://plantuml.com/class-diagram", "docs", 20),
            (3, 6, "Mermaid live editor", "https://mermaid.live/", "interactive", 20),
        ],
        "homework": [
            ("Design", "Class diagram of your Day-21 parking lot", "Draw it (Mermaid/PlantUML/draw.io) with visibility (+ - #), types, multiplicities, inheritance, composition and associations.", 45),
            ("Practice", "Reverse-engineer code", "Pick a small open-source module and produce its class diagram. List 3 relationship types you found.", 40),
            ("Reflection", "Aggregation vs composition", "Give two examples each and explain how lifetimes differ.", 15),
        ],
        "quiz": [
            ("In UML a filled diamond indicates:", ["Composition", "Inheritance", "Dependency", "Realisation"], 0, "Filled diamond = composition (strong ownership)."),
            ("An empty triangle arrow denotes:", ["Generalisation (inheritance)", "Association", "Aggregation", "Dependency"], 0, "A hollow triangle points to the superclass."),
            ("Visibility symbol '-' means:", ["Private", "Public", "Protected", "Package"], 0, "+ public, - private, # protected, ~ package."),
            ("Multiplicity '1..*' means:", ["One or more", "Zero or one", "Exactly zero", "Many to many"], 0, "At least one, no upper bound."),
        ],
    },
    # ----------------------------------------------------------------- DAY 23
    23: {
        "resources": [
            (1, 2, "Use case diagrams", "https://www.uml-diagrams.org/use-case-diagrams.html", "article", 20),
            (1, 1, "Actors in use cases", "https://www.uml-diagrams.org/use-case-actor.html", "article", 10),
            (1, 4, "Sequence diagrams", "https://www.uml-diagrams.org/sequence-diagrams.html", "article", 25),
            (2, 5, "Sequence diagram (Wikipedia)", "https://en.wikipedia.org/wiki/Sequence_diagram", "article", 15),
            (2, 3, "Include and extend relationships", "https://www.uml-diagrams.org/use-case-include.html", "article", 15),
            (3, 4, "Mermaid sequence diagrams", "https://mermaid.js.org/syntax/sequenceDiagram.html", "docs", 25),
            (3, 4, "PlantUML sequence diagrams", "https://plantuml.com/sequence-diagram", "docs", 25),
        ],
        "homework": [
            ("Design", "Use-case diagram: Library system", "Identify actors (Member, Librarian, Admin) and 8+ use cases with include/extend relationships.", 35),
            ("Design", "Sequence: Borrow a book", "Draw the sequence for 'borrow book' including alt/opt fragments for 'book unavailable' and 'member has overdue fines'.", 40),
            ("Reflection", "Use case vs sequence", "Explain in your words what each diagram answers and when you'd use which.", 10),
        ],
        "quiz": [
            ("An actor in a use-case diagram is:", ["An external entity interacting with the system", "A class", "A database", "A method"], 0, "Actors can be people or external systems."),
            ("'<<include>>' indicates:", ["A base use case always uses another use case", "Optional behaviour", "Inheritance", "A package"], 0, "Include = mandatory reused behaviour; extend = optional."),
            ("Sequence diagrams emphasise:", ["Time-ordered message exchange", "Class attributes", "Deployment nodes", "Data types"], 0, "They show how objects interact in order over time."),
            ("An 'alt' fragment represents:", ["Alternative branches (if/else)", "Loops", "Parallel flows", "Comments"], 0, "alt models conditional alternatives."),
        ],
    },
    # ----------------------------------------------------------------- DAY 24
    24: {
        "resources": [
            (1, 1, "Activity diagrams", "https://www.uml-diagrams.org/activity-diagrams.html", "article", 25),
            (1, 3, "Component diagrams", "https://www.uml-diagrams.org/component-diagrams.html", "article", 25),
            (2, 2, "Decision nodes, forks and joins", "https://www.uml-diagrams.org/activity-diagrams-controls.html", "article", 15),
            (2, 4, "Component dependencies - ports & interfaces", "https://www.uml-diagrams.org/component-diagrams.html#component-dependencies", "article", 15),
            (3, 1, "PlantUML activity diagram", "https://plantuml.com/activity-diagram-beta", "docs", 20),
            (3, 3, "C4 model - system context & containers", "https://c4model.com/", "article", 30),
        ],
        "homework": [
            ("Design", "Activity: online order checkout", "Model cart -> address -> payment -> success/failure with decision nodes, a fork/join (email + inventory update) and swimlanes.", 40),
            ("Design", "Component diagram for your capstone", "Draw components (web app, API gateway, auth, orders, DB, cache, queue) with provided/required interfaces.", 40),
            ("Practice", "C4 level 1 & 2", "Create the C4 System Context and Container diagrams for the same system.", 30),
        ],
        "quiz": [
            ("A decision node in an activity diagram is drawn as:", ["Diamond", "Rounded rectangle", "Circle", "Arrow only"], 0, "Diamonds branch flow based on guards."),
            ("Fork/join bars represent:", ["Parallel flows", "Loops", "Decisions", "Start nodes"], 0, "A fork splits into concurrent flows; a join synchronises them."),
            ("A component diagram shows:", ["Structural organisation and dependencies between components", "Time sequences", "User goals", "State changes"], 0, "It models modular parts and their interfaces."),
            ("Swimlanes assign:", ["Responsibility for actions to actors/components", "Memory", "Timeouts", "Indexes"], 0, "They show who does what."),
        ],
    },
    # ----------------------------------------------------------------- DAY 25
    25: {
        "resources": [
            (1, 1, "Parking Lot problem statement", "https://github.com/ashishps1/awesome-low-level-design", "repo", 15),
            (1, 2, "Identify entities from requirements (noun-verb)", YT + "low+level+design+identify+entities+classes+nouns+verbs", "video", 20),
            (2, 3, "Object-oriented design exercises (Primer)", SDP + "/tree/master/solutions/object_oriented_design", "repo", 30),
            (2, 4, "Strategy pattern for allocation", "https://refactoring.guru/design-patterns/strategy", "article", 15),
            (2, 5, "Concurrency basics - handling simultaneous entries", "https://docs.python.org/3/library/threading.html#lock-objects", "docs", 20),
            (3, 0, "Parking lot LLD walkthrough", YT + "parking+lot+design+low+level+design+interview", "video", 30),
            (3, 0, "Design Patterns for humans", "https://github.com/kamranahmedse/design-patterns-for-humans", "repo", 20),
        ],
        "homework": [
            ("Design", "Requirements + class diagram", "Write functional (multi-level, vehicle types, ticketing, payment) and non-functional requirements; produce the class diagram and a sequence diagram for entry.", 50),
            ("Coding", "Implement it end to end", "Code the full solution with allocation strategy (nearest, random), pricing strategy, and thread-safe spot assignment. Provide a CLI demo.", 90),
            ("Practice", "Extend it", "Add EV charging spots and monthly passes without modifying existing classes. Document which patterns/principles made it easy.", 40),
        ],
        "quiz": [
            ("When extracting classes from requirements, you usually derive them from:", ["Nouns", "Verbs only", "Adjectives", "Verbs and numbers"], 0, "Nouns -> classes/entities; verbs -> methods."),
            ("Two cars arriving simultaneously for the last spot require:", ["Synchronisation / atomic allocation", "More levels", "A bigger lot", "A singleton"], 0, "Allocation must be atomic to avoid double-booking."),
            ("Which pattern fits pluggable spot-allocation rules?", ["Strategy", "Decorator", "Adapter", "Facade"], 0, "Swap nearest/random/cheapest allocation."),
            ("A Ticket should typically store:", ["Vehicle, spot, entry time (and exit/fee at exit)", "Only price", "Only vehicle colour", "DB password"], 0, "It links vehicle, spot and time for fee calculation."),
        ],
    },
    # ----------------------------------------------------------------- DAY 26
    26: {
        "resources": [
            (1, 1, "Library management LLD problem", "https://github.com/ashishps1/awesome-low-level-design", "repo", 15),
            (1, 2, "Class design with relationships", "https://www.uml-diagrams.org/class-diagrams-overview.html", "article", 20),
            (2, 3, "State pattern for book status", "https://refactoring.guru/design-patterns/state", "article", 20),
            (2, 4, "Observer pattern for due-date notifications", "https://refactoring.guru/design-patterns/observer", "article", 20),
            (2, 5, "Repository pattern (Martin Fowler)", "https://martinfowler.com/eaaCatalog/repository.html", "article", 15),
            (3, 0, "Library management walkthrough", YT + "library+management+system+low+level+design", "video", 30),
            (3, 0, "Testing with pytest", "https://docs.pytest.org/en/stable/getting-started.html", "docs", 20),
        ],
        "homework": [
            ("Design", "Full LLD document", "Requirements, class diagram (Book, BookItem, Member, Librarian, Loan, Fine, Catalog), sequence diagrams for issue and return.", 60),
            ("Coding", "Implement with tests", "Code issue/return/reserve/search with rules (max 5 books, 14-day loan, fines). Write 10 pytest tests including edge cases.", 90),
            ("Practice", "Apply two patterns", "Use Observer to notify members when a reserved book becomes available and Strategy for fine calculation. Explain each choice.", 40),
        ],
        "quiz": [
            ("Why separate Book and BookItem?", ["A title can have many physical copies", "To save memory", "Only for UML", "To avoid inheritance"], 0, "Book = catalogue info; BookItem = individual copy with status."),
            ("Notifying members when a reserved book is returned is a natural fit for:", ["Observer", "Singleton", "Builder", "Composite"], 0, "Observers subscribe to state changes."),
            ("Returning a book late should:", ["Calculate and record a fine, then update availability", "Do nothing", "Delete the member", "Delete the book"], 0, "Business rules apply at return time."),
            ("Which is a good unit test for issue-book?", ["Reject when member has hit the max-loans limit", "Check font size", "Check DNS", "Ping the DB"], 0, "Business-rule edge cases make good unit tests."),
        ],
    },
    # ----------------------------------------------------------------- DAY 27
    27: {
        "resources": [
            (1, 1, "Designing a URL shortener (System Design Primer: Pastebin)", SDP + "/blob/master/solutions/system_design/pastebin/README.md", "repo", 40),
            (1, 2, "REST API design for resources", "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design", "docs", 25),
            (2, 3, "ID generation: Base62, hash, counters", YT + "url+shortener+system+design+base62+key+generation", "video", 25),
            (2, 4, "Cache-aside pattern", "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside", "docs", 15),
            (2, 5, "Load balancing algorithms", "https://www.cloudflare.com/learning/performance/types-of-load-balancing-algorithms/", "article", 15),
            (2, 6, "Consistent hashing", "https://www.toptal.com/big-data/consistent-hashing", "article", 20),
            (3, 0, "Rate limiters (Stripe)", "https://stripe.com/blog/rate-limiters", "article", 25),
            (3, 0, "System Design 101 - URL shortener & more", "https://github.com/ByteByteGoHq/system-design-101", "repo", 30),
        ],
        "homework": [
            ("Design", "Full HLD for a URL shortener", "Requirements (100M new URLs/month, 10:1 read:write), capacity estimates, API, DB schema, key generation, cache, LB, replication/sharding, analytics. One diagram + 1 page write-up.", 90),
            ("Practice", "Capacity math", "Compute QPS, storage for 5 years, bandwidth and cache size for the 80/20 rule. Show every step.", 30),
            ("Coding", "Prototype it", "Build a minimal shortener API (FastAPI/Express) with Base62 IDs and an in-memory/Redis cache; load test with `hey` or `wrk`.", 90),
        ],
        "quiz": [
            ("How many unique 7-character Base62 keys exist?", ["≈ 3.5 trillion (62^7)", "62*7", "≈ 1 million", "≈ 128"], 0, "62^7 ≈ 3.5×10^12."),
            ("A short URL redirect should usually return:", ["301/302 redirect with Location header", "200 with HTML", "404", "500"], 0, "301 (permanent) or 302 (temporary, allows analytics/changes)."),
            ("Read:write ratio of 10:1 suggests prioritising:", ["Caching and read replicas", "Write sharding only", "Removing indexes", "Using a queue for reads"], 0, "Reads dominate, so cache and replicate."),
            ("To avoid key collisions at scale you can:", ["Use a pre-generated key service/counter ranges", "Pick random numbers without checks", "Reuse keys", "Ignore duplicates"], 0, "A key-generation service or distributed counter ranges guarantee uniqueness."),
            ("Why add a rate limiter to a public shortener?", ["Prevent abuse and protect capacity", "Make links shorter", "Encrypt URLs", "Avoid DNS"], 0, "It throttles abusive clients."),
        ],
    },
    # ----------------------------------------------------------------- DAY 28
    28: {
        "resources": [
            (1, 1, "YouTube architecture (High Scalability)", "https://highscalability.com/youtube-architecture/", "article", 25),
            (1, 2, "Design YouTube/Netflix - overview", YT + "design+youtube+system+design+interview", "video", 35),
            (2, 3, "Object storage (Amazon S3 intro)", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html", "docs", 20),
            (2, 4, "CDN fundamentals", "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/", "article", 15),
            (2, 7, "Adaptive bitrate streaming (HLS)", "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/Live_streaming_web_audio_and_video", "docs", 25),
            (2, 6, "Kafka intro (event pipeline)", "https://kafka.apache.org/intro", "docs", 20),
            (3, 7, "FFmpeg documentation", "https://ffmpeg.org/documentation.html", "docs", 20),
            (3, 0, "Netflix Tech Blog", "https://netflixtechblog.com/", "article", 30),
        ],
        "homework": [
            ("Design", "End-to-end YouTube HLD", "Cover upload (resumable chunks), transcoding DAG (multiple resolutions), metadata DB, blob store, CDN, search, view-count counters, recommendations.", 90),
            ("Practice", "Estimate scale", "500 hours uploaded per minute: estimate storage/day with 3 renditions, egress bandwidth for 1B views/day.", 40),
            ("Reflection", "Failure modes", "List 5 failure modes (transcoder crash, CDN outage, hot video, DB shard down, queue backlog) and the mitigation for each.", 30),
        ],
        "quiz": [
            ("Large video files are best stored in:", ["Object/blob storage", "A relational table column", "Redis", "A message queue"], 0, "Blob stores such as S3 are built for large objects."),
            ("Adaptive bitrate streaming:", ["Switches quality based on the viewer's bandwidth", "Compresses DB rows", "Resolves DNS", "Replaces CDN"], 0, "The player picks segments/renditions dynamically."),
            ("Video transcoding should run:", ["Asynchronously via a queue and worker pool", "Inside the upload HTTP request", "In the browser only", "On the DB server"], 0, "It is CPU-heavy and long-running; decouple it."),
            ("A viral video (hot key) is best protected by:", ["CDN + caching and sharded counters", "Bigger DB row", "Disabling caches", "More indexes"], 0, "Serve from edge and avoid single-row write hotspots."),
            ("View counts at huge scale are often:", ["Aggregated asynchronously/approximately", "Updated synchronously on each view in the DB", "Not tracked", "Stored in CSS"], 0, "Batching/streaming aggregation avoids write hotspots."),
        ],
    },
    # ----------------------------------------------------------------- DAY 29
    29: {
        "resources": [
            (1, 1, "System Design Primer - full index", SDP + "#index-of-system-design-topics", "repo", 45),
            (1, 2, "Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design", "repo", 30),
            (2, 3, "All design patterns catalog", "https://refactoring.guru/design-patterns/catalog", "article", 30),
            (2, 4, "UML diagram types at a glance", "https://www.uml-diagrams.org/", "article", 20),
            (3, 5, "Self-assessment: Primer's Anki flashcards", SDP + "#anki-flashcards", "repo", 30),
            (3, 0, "AWS Builders' Library", "https://aws.amazon.com/builders-library/", "article", 30),
            (4, 0, "Designing Data-Intensive Applications", "https://dataintensive.net/", "book", 30),
        ],
        "homework": [
            ("Practice", "Weakness audit", "Go through every day's quiz topics, mark confidence 1-5, and list the 5 weakest concepts. Re-study each for 20 minutes and write a half-page summary.", 90),
            ("Design", "Timed mock: Design a rate limiter", "45-minute timed design: algorithms (token bucket, sliding window), distributed counters in Redis, API, failure handling.", 60),
            ("Coding", "Timed mock: Elevator LLD", "45 minutes: classes, state pattern for elevator, scheduling strategy, tests.", 60),
        ],
        "quiz": [
            ("Which concept best protects a service from a failing downstream dependency?", ["Circuit breaker with timeouts/retries", "Bigger JPEGs", "Vertical DB scaling only", "Disabling logs"], 0, "Fail fast and shed load to prevent cascading failures."),
            ("Which pattern is the best fit for undo/redo?", ["Command", "Adapter", "Composite", "Builder"], 0, "Commands can be stored and reversed."),
            ("To scale reads for a hot dataset you should first:", ["Add caching/read replicas", "Add more indexes only", "Increase connection limits only", "Shard writes by random"], 0, "Cache + replicas scale reads cheaply."),
            ("In UML, which diagram best shows messages over time between objects?", ["Sequence diagram", "Class diagram", "Component diagram", "Deployment diagram"], 0, "Sequence diagrams are time-ordered."),
            ("Which is a CAP-style trade-off example?", ["Serving stale data to stay available during a partition", "Using HTTPS", "Adding an index", "Compressing JSON"], 0, "AP systems choose availability and accept temporary inconsistency."),
        ],
    },
    # ----------------------------------------------------------------- DAY 30
    30: {
        "resources": [
            (1, 1, "System design interview approach (Primer)", SDP + "#how-to-approach-a-system-design-interview-question", "repo", 25),
            (1, 1, "Mock interview platform - Pramp", "https://www.pramp.com/", "interactive", 60),
            (2, 2, "LLD interview problems list", "https://github.com/ashishps1/awesome-low-level-design", "repo", 30),
            (2, 3, "LeetCode - design problems", "https://leetcode.com/tag/design/", "interactive", 60),
            (3, 4, "Excalidraw - diagram under time limit", "https://excalidraw.com/", "interactive", 30),
            (3, 4, "draw.io", "https://app.diagrams.net/", "interactive", 30),
            (4, 5, "Reflecting on a mock interview", YT + "system+design+mock+interview+feedback", "video", 25),
        ],
        "homework": [
            ("Design", "HLD mock: design Twitter/news feed", "45 minutes, record yourself. Requirements, estimates, APIs, data model, fan-out on write vs read, caching, scaling, trade-offs.", 60),
            ("Coding", "LLD mock: design a Splitwise / Chess game", "45 minutes: entities, class diagram, patterns, code the core flow with tests.", 60),
            ("Reflection", "Final performance report", "Summarise your 30-day journey: strongest/weakest areas, completion %, hours, top 5 lessons, and a 30-day continuation plan.", 40),
        ],
        "quiz": [
            ("In a system design interview, after clarifying requirements you should:", ["Estimate scale then outline a high-level design", "Write code immediately", "Choose a database brand only", "Wait silently"], 0, "Estimate, then sketch the high-level architecture before diving deep."),
            ("Why discuss trade-offs aloud?", ["It shows judgment: every choice has costs", "It wastes time", "It avoids diagrams", "It hides gaps"], 0, "Interviewers assess reasoning, not a single right answer."),
            ("A good LLD answer typically includes:", ["Entities, relationships, patterns, and clean code for the main flow", "Only a DB schema", "Only UI mockups", "Only cloud pricing"], 0, "Model, relationships, patterns, then the core flow."),
            ("The best way to reduce a bottleneck you identified is to:", ["Measure it and apply a targeted fix (cache, shard, queue)", "Add random servers", "Ignore it", "Rewrite everything"], 0, "Identify the bottleneck first, then choose the right scaling tactic."),
            ("After this course the best next step is:", ["Keep practising with timed mocks and real systems", "Stop studying", "Memorise answers only", "Avoid feedback"], 0, "Deliberate practice with feedback builds mastery."),
        ],
    },
}
