"""Study content for days 11-20 (see days_01_10.py for tuple formats)."""

YT = "https://www.youtube.com/results?search_query="
RG = "https://refactoring.guru/design-patterns/"

CONTENT = {
    # ----------------------------------------------------------------- DAY 11
    11: {
        "resources": [
            (1, 1, "What is a CDN? (Cloudflare)", "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/", "article", 15),
            (1, 1, "CDN (MDN glossary)", "https://developer.mozilla.org/en-US/docs/Glossary/CDN", "docs", 5),
            (1, 2, "Edge computing basics", YT + "cdn+edge+servers+origin+explained", "video", 15),
            (2, 4, "Cloudflare cache docs", "https://developers.cloudflare.com/cache/", "docs", 25),
            (2, 4, "Cache-Control header (MDN)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control", "docs", 15),
            (2, 3, "Amazon CloudFront - how it works", "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html", "docs", 20),
            (3, 5, "Cache hit ratio and how to improve it", "https://www.cloudflare.com/learning/cdn/what-is-a-cache-hit-ratio/", "article", 10),
            (3, 0, "Test your site headers with curl -I", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching", "docs", 20),
        ],
        "homework": [
            ("Practice", "Inspect CDN headers", "Run `curl -I` against a site served via a CDN (e.g. a popular static asset). Find headers like cache-control, age, x-cache / cf-cache-status and explain a HIT vs MISS.", 25),
            ("Design", "CDN for a media site", "Design the CDN setup for a news site: what is static vs dynamic, cache TTLs, how you purge a wrong image, and origin shielding.", 30),
            ("Reflection", "Latency math", "A user in Mumbai hits an origin in Virginia (~200ms RTT) vs an edge in Mumbai (~20ms). Estimate savings for a page with 30 assets.", 15),
        ],
        "quiz": [
            ("The main benefit of a CDN is:", ["Lower latency by serving content from nearby edge servers", "Stronger database consistency", "Free hosting of databases", "Replacing DNS"], 0, "Edge servers geographically close to users reduce latency and offload the origin."),
            ("The 'origin server' is:", ["The edge node closest to the user", "The source of truth where content is originally hosted", "A DNS root server", "A load balancer"], 1, "On a miss the CDN fetches from the origin."),
            ("Which content is the best CDN candidate?", ["Personalised bank balances", "Images, JS, CSS and videos", "Password resets", "Real-time stock orders"], 1, "Static, cacheable assets benefit the most."),
            ("A CDN cache miss results in:", ["Fetch from origin, then cache at the edge", "A 500 error always", "Deleting the origin copy", "Nothing, requests are dropped"], 0, "The edge pulls from the origin and stores the object for later requests."),
        ],
    },
    # ----------------------------------------------------------------- DAY 12
    12: {
        "resources": [
            (1, 1, "Message queue (Wikipedia)", "https://en.wikipedia.org/wiki/Message_queue", "article", 10),
            (1, 4, "Publish-subscribe pattern (Wikipedia)", "https://en.wikipedia.org/wiki/Publish%E2%80%93subscribe_pattern", "article", 10),
            (1, 5, "Apache Kafka introduction", "https://kafka.apache.org/intro", "docs", 30),
            (1, 6, "RabbitMQ tutorials", "https://www.rabbitmq.com/tutorials", "docs", 30),
            (2, 5, "Kafka: topics, partitions, consumer groups", "https://kafka.apache.org/documentation/#intro_concepts_and_terms", "docs", 25),
            (2, 6, "RabbitMQ exchanges & queues (hello world)", "https://www.rabbitmq.com/tutorials/tutorial-one-python", "docs", 25),
            (2, 3, "Competing consumers pattern (Microsoft)", "https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers", "docs", 15),
            (3, 0, "Amazon SQS developer guide", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html", "docs", 20),
            (3, 0, "Dead letter queues & idempotency", YT + "dead+letter+queue+idempotent+consumer", "video", 15),
        ],
        "homework": [
            ("Coding", "Producer & consumer", "Run RabbitMQ (Docker) and write a Python producer sending 20 messages and 2 consumers sharing the work. Show that each message is processed once.", 50),
            ("Design", "Decouple order processing", "Redraw an order flow so that payment -> queue -> {inventory, email, analytics} consumers. Explain failure handling and retries.", 30),
            ("Practice", "Kafka vs RabbitMQ", "Make a table comparing Kafka and RabbitMQ: model, ordering, retention, throughput, typical use cases.", 20),
        ],
        "quiz": [
            ("A message broker's role is to:", ["Store messages and route them between producers and consumers", "Render HTML", "Encrypt disks", "Resolve DNS"], 0, "Brokers decouple producers from consumers by buffering and routing messages."),
            ("Why add a queue between services?", ["Decoupling and absorbing traffic spikes", "To avoid using networks", "To remove the need for retries", "To increase coupling"], 0, "Queues let producers and consumers scale and fail independently and smooth bursts."),
            ("In Kafka, ordering is guaranteed:", ["Across the whole topic", "Within a partition", "Never", "Only for one consumer"], 1, "Kafka guarantees order only inside a partition."),
            ("A dead-letter queue is used to:", ["Hold messages that repeatedly fail processing", "Speed up consumers", "Encrypt messages", "Delete old topics"], 0, "Poison messages are moved aside for inspection instead of blocking the queue."),
        ],
    },
    # ----------------------------------------------------------------- DAY 13
    13: {
        "resources": [
            (1, 1, "CAP theorem (Wikipedia)", "https://en.wikipedia.org/wiki/CAP_theorem", "article", 15),
            (1, 2, "Fault tolerance (Wikipedia)", "https://en.wikipedia.org/wiki/Fault_tolerance", "article", 10),
            (1, 3, "High availability (Wikipedia)", "https://en.wikipedia.org/wiki/High_availability", "article", 10),
            (2, 1, "Brewer's CAP Theorem - 12 years later", "https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/", "article", 25),
            (2, 3, "Google SRE book - Service Level Objectives", "https://sre.google/sre-book/service-level-objectives/", "book", 30),
            (2, 4, "Circuit Breaker - Martin Fowler", "https://martinfowler.com/bliki/CircuitBreaker.html", "article", 10),
            (2, 4, "Timeouts, retries and backoff with jitter (AWS)", "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/", "article", 25),
            (3, 3, "Reliability pillar (AWS Well-Architected)", "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html", "docs", 25),
            (3, 0, "Availability nines calculator", "https://uptime.is/", "interactive", 5),
        ],
        "homework": [
            ("Practice", "Classify real systems", "Classify these as CP or AP and justify: a banking ledger, a shopping-cart service, a DNS system, a social media like-counter.", 25),
            ("Practice", "Calculate downtime", "Compute allowed downtime per year for 99%, 99.9%, 99.99%, 99.999%. Then compute combined availability of two 99.9% components in series and in parallel.", 20),
            ("Design", "Remove single points of failure", "Take your Day-7 EMS diagram and mark every single point of failure. Redesign it with redundancy and a failover plan.", 35),
        ],
        "quiz": [
            ("According to CAP, during a network partition a system must choose between:", ["Consistency and Availability", "Speed and Cost", "Latency and Throughput", "Security and Privacy"], 0, "When partitions happen (P), you trade off C against A."),
            ("99.9% availability allows about how much downtime per year?", ["~8.8 hours", "~52 minutes", "~5 minutes", "~3.6 days"], 0, "0.1% of 8760 hours ≈ 8.76 hours."),
            ("Two components each 99.9% available placed in series give:", ["Higher than 99.9%", "Lower than 99.9%", "Exactly 99.9%", "100%"], 1, "In series, availabilities multiply: 0.999*0.999 ≈ 99.8%."),
            ("A circuit breaker helps by:", ["Stopping calls to a failing dependency so it can recover", "Encrypting traffic", "Adding replicas", "Compressing responses"], 0, "It fails fast instead of piling retries onto an unhealthy service, preventing cascading failure."),
        ],
    },
    # ----------------------------------------------------------------- DAY 14
    14: {
        "resources": [
            (1, 1, "Review: Cache, LB, CDN (Primer)", "https://github.com/donnemartin/system-design-primer#cache", "repo", 30),
            (1, 2, "Review: Queues & reliability", "https://github.com/donnemartin/system-design-primer#asynchronism", "repo", 30),
            (2, 3, "YouTube architecture (High Scalability)", "https://highscalability.com/youtube-architecture/", "article", 25),
            (2, 3, "System design interview approach", "https://github.com/donnemartin/system-design-primer#how-to-approach-a-system-design-interview-question", "repo", 20),
            (3, 3, "ByteByteGo blog - system design", "https://blog.bytebytego.com/", "article", 30),
            (3, 3, "Excalidraw - draw your design", "https://excalidraw.com/", "interactive", 30),
            (4, 4, "AWS Builders' Library", "https://aws.amazon.com/builders-library/", "article", 20),
        ],
        "homework": [
            ("Design", "YouTube-like architecture", "In 45 minutes design a video platform: upload, transcode, storage, CDN, metadata DB, search, recommendations. Show diagram, data flow, and 3 bottlenecks.", 60),
            ("Practice", "Back-of-envelope estimation", "Assume 50M DAU, 2 videos uploaded per 1000 users/day, avg 100MB. Estimate daily storage, bandwidth and QPS for reads.", 30),
            ("Reflection", "Self-grade the week", "Score yourself 1-5 on caching, LB, CDN, queues and reliability and write one action for the lowest two.", 10),
        ],
        "quiz": [
            ("Which component offloads static video chunks from your origin?", ["CDN", "Message queue", "Primary DB", "Cron job"], 0, "CDNs serve heavy static content from the edge."),
            ("For a video upload, asynchronous transcoding is typically done through:", ["A queue with worker consumers", "The user's HTTP request thread", "A DNS record", "A CSS file"], 0, "A queue lets workers process long jobs without blocking the upload request."),
            ("Which technique best protects the DB from repeated identical reads?", ["Caching", "Sharding keys", "Larger text fields", "Cron jobs"], 0, "A cache serves hot reads without touching the DB."),
            ("To avoid a single point of failure for the load balancer you would:", ["Run multiple LBs (active-passive or active-active)", "Remove it", "Use sticky sessions", "Use bigger servers"], 0, "Redundant LBs with failover remove the SPOF."),
            ("The first step of a system design interview is usually:", ["Clarify requirements and scope", "Draw the DB schema", "Pick the programming language", "Write code"], 0, "Clarify functional and non-functional requirements before designing."),
        ],
    },
    # ----------------------------------------------------------------- DAY 15
    15: {
        "resources": [
            (1, 1, "OOP introduction (Python docs: classes)", "https://docs.python.org/3/tutorial/classes.html", "docs", 30),
            (1, 2, "Object-oriented programming (Wikipedia)", "https://en.wikipedia.org/wiki/Object-oriented_programming", "article", 15),
            (1, 3, "Attributes and methods explained", YT + "python+classes+objects+attributes+methods+beginners", "video", 25),
            (2, 4, "Java OOP concepts (Oracle tutorial)", "https://docs.oracle.com/javase/tutorial/java/concepts/index.html", "docs", 25),
            (2, 4, "Real Python - OOP in Python 3", "https://realpython.com/python3-object-oriented-programming/", "article", 40),
            (3, 0, "Low Level Design primer (repo)", "https://github.com/prasadgujar/low-level-design-primer", "repo", 20),
            (3, 0, "Exercism - practise OOP", "https://exercism.org/tracks/python", "interactive", 30),
        ],
        "homework": [
            ("Coding", "Model a BankAccount", "Create a BankAccount class with owner, balance, deposit(), withdraw() (reject overdraft) and a __str__. Write 5 tests.", 30),
            ("Coding", "Class vs instance attributes", "Add a class attribute `interest_rate` and an instance counter `total_accounts`. Show how changing it via the class vs instance behaves.", 20),
            ("Reflection", "Nouns and verbs", "Pick a Library domain. List nouns (classes/attributes) and verbs (methods). Create 4 classes from it.", 20),
        ],
        "quiz": [
            ("A class is:", ["A runtime instance", "A blueprint for creating objects", "A database table only", "A function"], 1, "Class = blueprint; object = instance of that blueprint."),
            ("Which is an 'attribute'?", ["balance", "deposit()", "import", "return"], 0, "Attributes hold state (data); methods define behaviour."),
            ("Calling `Car()` produces:", ["A new object (instance) of Car", "A new class", "A module", "A syntax error"], 0, "Instantiating a class creates an object."),
            ("Methods are best described as:", ["Variables of a class", "Functions defined inside a class", "Packages", "Comments"], 1, "Methods operate on the object's data."),
        ],
    },
    # ----------------------------------------------------------------- DAY 16
    16: {
        "resources": [
            (1, 1, "Encapsulation (Wikipedia)", "https://en.wikipedia.org/wiki/Encapsulation_(computer_programming)", "article", 10),
            (1, 2, "Inheritance (Wikipedia)", "https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming)", "article", 10),
            (1, 3, "Polymorphism (Wikipedia)", "https://en.wikipedia.org/wiki/Polymorphism_(computer_science)", "article", 10),
            (1, 4, "Abstraction (Wikipedia)", "https://en.wikipedia.org/wiki/Abstraction_(computer_science)", "article", 10),
            (2, 0, "Four pillars of OOP - Real Python", "https://realpython.com/inheritance-composition-python/", "article", 40),
            (2, 4, "Python abc - abstract base classes", "https://docs.python.org/3/library/abc.html", "docs", 20),
            (2, 2, "Composition over inheritance", "https://en.wikipedia.org/wiki/Composition_over_inheritance", "article", 10),
            (3, 0, "Design patterns for humans (OOP examples)", "https://github.com/kamranahmedse/design-patterns-for-humans", "repo", 30),
        ],
        "homework": [
            ("Coding", "Shape hierarchy", "Create an abstract Shape with area(); implement Circle, Rectangle, Triangle. Write a function that sums areas of a list of mixed shapes (polymorphism).", 40),
            ("Coding", "Encapsulate a Wallet", "Make balance private and expose it only via validated methods. Show that direct modification isn't possible/appropriate.", 25),
            ("Reflection", "Inheritance vs composition", "Give a case where inheritance is wrong ('is-a' breaks) and fix it with composition.", 20),
        ],
        "quiz": [
            ("Encapsulation primarily:", ["Bundles data and behaviour and restricts direct access", "Allows many inheritance parents", "Converts types", "Makes code faster"], 0, "It hides internal state behind a controlled interface."),
            ("Polymorphism lets you:", ["Treat different subclasses through a common interface", "Make fields public", "Skip constructors", "Write static files"], 0, "Same call, different behaviour depending on the concrete type."),
            ("An abstract class:", ["Cannot be instantiated and may define abstract methods", "Is always final", "Has no methods", "Must contain only data"], 0, "It defines a contract for subclasses to implement."),
            ("'Prefer composition over inheritance' suggests:", ["Build behaviour by combining objects rather than deep hierarchies", "Never use classes", "Use inheritance everywhere", "Avoid interfaces"], 0, "Composition is more flexible and less tightly coupled."),
        ],
    },
    # ----------------------------------------------------------------- DAY 17
    17: {
        "resources": [
            (1, 0, "SOLID - the first five principles (DigitalOcean)", "https://www.digitalocean.com/community/conceptual-articles/s-o-l-i-d-the-first-five-principles-of-object-oriented-design", "article", 30),
            (1, 0, "SOLID (Wikipedia)", "https://en.wikipedia.org/wiki/SOLID", "article", 10),
            (1, 1, "Single Responsibility Principle - Uncle Bob", "https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html", "article", 10),
            (2, 3, "Liskov Substitution Principle", "https://en.wikipedia.org/wiki/Liskov_substitution_principle", "article", 15),
            (2, 5, "Dependency Inversion Principle", "https://en.wikipedia.org/wiki/Dependency_inversion_principle", "article", 15),
            (2, 4, "Interface Segregation Principle", "https://en.wikipedia.org/wiki/Interface_segregation_principle", "article", 10),
            (2, 0, "SOLID relevance - Uncle Bob", "https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html", "article", 10),
            (3, 0, "Refactoring.guru - code smells", "https://refactoring.guru/refactoring/smells", "article", 30),
            (3, 0, "SOLID principles in Python", "https://realpython.com/solid-principles-python/", "article", 35),
        ],
        "homework": [
            ("Coding", "Refactor a God class", "Take an `OrderService` that validates, prices, saves and emails. Split it by SRP into 4 classes and wire them via constructor injection.", 45),
            ("Coding", "Fix an LSP violation", "A Square extends Rectangle breaks expectations. Show the failing test and redesign so substitutability holds.", 30),
            ("Practice", "Spot the violation", "For 5 code snippets (provided by you from any codebase), label which SOLID principle each violates and propose the fix.", 25),
        ],
        "quiz": [
            ("The Single Responsibility Principle says a class should have:", ["One reason to change", "One method", "One field", "No dependencies"], 0, "Each class should encapsulate one responsibility."),
            ("Open-Closed means software entities should be:", ["Open for extension, closed for modification", "Open source and closed source", "Always public", "Final"], 0, "Add behaviour by extension, not by editing tested code."),
            ("Dependency Inversion suggests high-level modules should depend on:", ["Abstractions, not concrete implementations", "Databases", "Global variables", "Concrete low-level classes"], 0, "Depend on interfaces; inject implementations."),
            ("Which design breaks Liskov Substitution?", ["A subclass that throws for a method the parent supports", "A subclass with extra methods", "A class implementing an interface", "Using composition"], 0, "Subclasses must honour the parent's contract."),
            ("Interface Segregation prefers:", ["Many small client-specific interfaces", "One large interface", "No interfaces", "Only abstract classes"], 0, "Clients shouldn't depend on methods they don't use."),
        ],
    },
    # ----------------------------------------------------------------- DAY 18
    18: {
        "resources": [
            (1, 0, "Creational patterns overview", "https://refactoring.guru/design-patterns/creational-patterns", "article", 10),
            (1, 1, "Singleton", RG + "singleton", "article", 15),
            (1, 2, "Factory Method", RG + "factory-method", "article", 20),
            (1, 3, "Builder", RG + "builder", "article", 20),
            (2, 1, "Singleton pitfalls & thread safety", RG + "singleton", "article", 10),
            (2, 0, "Python patterns guide", "https://python-patterns.guide/", "book", 30),
            (3, 0, "Python design patterns examples (GitHub)", "https://github.com/faif/python-patterns", "repo", 30),
        ],
        "homework": [
            ("Coding", "Logger singleton", "Implement a thread-safe Logger singleton. Write a test proving two lookups return the same instance.", 25),
            ("Coding", "Notification factory", "Build a NotificationFactory.create('email'|'sms'|'push') returning the right Notifier. Add a new type without editing existing code (OCP).", 35),
            ("Coding", "Builder for a Pizza/HTTP request", "Implement a fluent Builder for an HttpRequest (url, method, headers, body, timeout) with validation in build().", 35),
        ],
        "quiz": [
            ("Singleton guarantees:", ["Only one instance with a global access point", "Many instances", "Thread isolation", "Lazy SQL"], 0, "A class has exactly one instance, accessible globally."),
            ("The Factory Method pattern:", ["Defers object creation to subclasses/factories", "Copies objects", "Adds responsibilities dynamically", "Defines algorithms"], 0, "Creation logic is encapsulated so clients depend on abstractions."),
            ("Builder is most useful when:", ["Objects have many optional parameters / complex construction", "Only two fields exist", "You need one instance", "You need adapters"], 0, "Builder separates construction from representation and avoids telescoping constructors."),
            ("A known criticism of Singleton is:", ["Hidden global state makes testing harder", "It is too fast", "It needs inheritance", "It breaks encapsulation of DB"], 0, "Global state couples code and complicates tests."),
        ],
    },
    # ----------------------------------------------------------------- DAY 19
    19: {
        "resources": [
            (1, 0, "Structural patterns overview", "https://refactoring.guru/design-patterns/structural-patterns", "article", 10),
            (1, 1, "Adapter", RG + "adapter", "article", 20),
            (1, 2, "Composite", RG + "composite", "article", 20),
            (1, 3, "Decorator", RG + "decorator", "article", 20),
            (2, 3, "Decorators in Python", "https://realpython.com/primer-on-python-decorators/", "article", 40),
            (2, 0, "Facade & Proxy (compare)", RG + "facade", "article", 15),
            (3, 0, "Design patterns for humans - structural", "https://github.com/kamranahmedse/design-patterns-for-humans#-structural", "repo", 20),
        ],
        "homework": [
            ("Coding", "Payment adapter", "Wrap two incompatible payment SDKs (fake classes) behind a single PaymentGateway interface using Adapter.", 35),
            ("Coding", "File system composite", "Model File and Folder with a common `size()`; Folder composes children. Print total size of a tree.", 35),
            ("Coding", "Coffee decorators", "Build a Beverage with Milk, Sugar and Caramel decorators and compute cost/description dynamically.", 30),
        ],
        "quiz": [
            ("Adapter is used to:", ["Convert one interface into another clients expect", "Create objects", "Add state", "Observe events"], 0, "It lets incompatible interfaces work together."),
            ("Composite lets clients treat:", ["Individual objects and groups uniformly", "Only leaves", "Only roots", "Nothing"], 0, "Tree structures with a common component interface."),
            ("Decorator adds behaviour by:", ["Wrapping an object with the same interface", "Subclassing every combination", "Changing the DB", "Using globals"], 0, "Decorators stack responsibilities at runtime without class explosion."),
            ("Which pattern fits 'a folder containing files and folders'?", ["Composite", "Singleton", "Strategy", "Command"], 0, "Recursive part-whole hierarchy = Composite."),
        ],
    },
    # ----------------------------------------------------------------- DAY 20
    20: {
        "resources": [
            (1, 0, "Behavioral patterns overview", "https://refactoring.guru/design-patterns/behavioral-patterns", "article", 10),
            (1, 1, "Strategy", RG + "strategy", "article", 20),
            (1, 2, "Command", RG + "command", "article", 20),
            (1, 3, "State", RG + "state", "article", 20),
            (2, 0, "Strategy vs State vs Command - comparison", YT + "strategy+vs+state+vs+command+pattern", "video", 20),
            (2, 0, "Design patterns for humans - behavioral", "https://github.com/kamranahmedse/design-patterns-for-humans#-behavioral", "repo", 25),
            (3, 0, "Python design patterns (examples)", "https://github.com/faif/python-patterns", "repo", 30),
        ],
        "homework": [
            ("Coding", "Pricing strategies", "Implement Strategy for shipping cost (Standard, Express, FreeOver50). Swap strategies at runtime and test each.", 30),
            ("Coding", "Undo/redo with Command", "Build a text editor with Command objects (Insert, Delete) supporting undo and redo stacks.", 40),
            ("Coding", "Order state machine", "Model Order states (New -> Paid -> Shipped -> Delivered / Cancelled) with the State pattern; illegal transitions must raise errors.", 40),
        ],
        "quiz": [
            ("Strategy pattern lets you:", ["Swap algorithms at runtime via a common interface", "Copy objects", "Create families of objects", "Provide a global instance"], 0, "Encapsulate interchangeable algorithms."),
            ("Command pattern is ideal for:", ["Undo/redo and queuing requests", "Connecting incompatible APIs", "Tree structures", "Single instance"], 0, "Requests become objects, enabling queueing, logging and undo."),
            ("State pattern changes an object's behaviour when:", ["Its internal state changes", "A DB migrates", "A class is imported", "A thread starts"], 0, "Behaviour delegates to the current state object."),
            ("Which replaces large if/else on a type with polymorphism?", ["Strategy (or State)", "Singleton", "Builder", "Facade"], 0, "Strategy/State move conditional branches into classes."),
        ],
    },
}
