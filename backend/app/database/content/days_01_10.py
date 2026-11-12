"""Study content for days 1-10.

Resource tuple : (session_no, topic_no or 0, title, url, kind, est_minutes)
                 session 1=Concept Learning, 2=Deep Dive, 3=Practical, 4=Revision
                 topic_no is the 1-based position of the topic inside that day (0 = whole day)
Homework tuple : (task_type, title, description, est_minutes)
Quiz tuple     : (question, [options...], correct_index, explanation)
"""

YT = "https://www.youtube.com/results?search_query="

CONTENT = {
    # ------------------------------------------------------------------ DAY 1
    1: {
        "resources": [
            (1, 1, "System Design Primer - Overview", "https://github.com/donnemartin/system-design-primer#system-design-primer", "repo", 20),
            (1, 2, "System Design Tutorial (GeeksforGeeks)", "https://www.geeksforgeeks.org/system-design-tutorial/", "article", 20),
            (1, 3, "HLD vs LLD explained", YT + "high+level+design+vs+low+level+design+explained", "video", 15),
            (1, 5, "Client-server model (Wikipedia)", "https://en.wikipedia.org/wiki/Client%E2%80%93server_model", "article", 10),
            (1, 6, "An overview of HTTP request/response (MDN)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", "docs", 15),
            (2, 4, "Scalability section - System Design Primer", "https://github.com/donnemartin/system-design-primer#performance-vs-scalability", "repo", 25),
            (2, 4, "Scalability (Wikipedia)", "https://en.wikipedia.org/wiki/Scalability", "article", 10),
            (3, 0, "System Design 101 (ByteByteGo) - diagrams", "https://github.com/ByteByteGoHq/system-design-101", "repo", 30),
            (4, 0, "Designing Data-Intensive Applications - Ch.1 reference", "https://dataintensive.net/", "book", 20),
        ],
        "homework": [
            ("Practice", "Trace a web request", "Open your browser DevTools > Network tab, load any website and write down: the first request, its status code, and 3 response headers. Mark which side is the client and which is the server.", 20),
            ("Design", "Sketch a 3-box architecture", "Draw (paper or draw.io) a Client -> Server -> Database diagram for a simple To-Do app. Label every arrow with the request/response it carries.", 25),
            ("Reflection", "Explain scalability to a friend", "In 5 sentences, explain what happens to your To-Do app when 10 users become 10 million users. Name 2 things that would break first.", 15),
        ],
        "quiz": [
            ("Which statement best describes High-Level Design (HLD)?", ["Writing the classes and methods of a module", "Defining major components, data flow and how they interact", "Optimising a single SQL query", "Choosing variable names"], 1, "HLD is the architectural view: services, databases, caches and how data flows between them. Class/method-level work is LLD."),
            ("In the client-server model, who initiates the communication?", ["The server", "The client", "The database", "Either, at random"], 1, "The client sends a request; the server listens and responds."),
            ("A system that can handle growth in users by adding more capacity is called:", ["Fault tolerant", "Scalable", "Consistent", "Idempotent"], 1, "Scalability is the ability to handle increased load by adding resources."),
            ("Which is part of the request-response cycle?", ["Client sends request, server processes, server returns response", "Server pushes data to the client without any request", "Database talks directly to the browser", "Client stores the response on the server"], 0, "The classic cycle: request -> processing -> response."),
        ],
    },
    # ------------------------------------------------------------------ DAY 2
    2: {
        "resources": [
            (1, 1, "How HTTPS works (comic)", "https://howhttps.works/", "interactive", 10),
            (1, 1, "What is HTTPS? (Cloudflare)", "https://www.cloudflare.com/learning/ssl/what-is-https/", "article", 10),
            (1, 2, "What is DNS? (Cloudflare)", "https://www.cloudflare.com/learning/dns/what-is-dns/", "article", 15),
            (1, 3, "What is TCP/IP? (Cloudflare)", "https://www.cloudflare.com/learning/ddos/glossary/tcp-ip/", "article", 10),
            (1, 4, "What is an IP address? (Cloudflare)", "https://www.cloudflare.com/learning/dns/glossary/what-is-my-ip-address/", "article", 10),
            (2, 1, "HTTP methods and status codes (MDN)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status", "docs", 20),
            (2, 3, "Transmission Control Protocol (Wikipedia)", "https://en.wikipedia.org/wiki/Transmission_Control_Protocol", "article", 20),
            (2, 2, "DNS record types explained", YT + "dns+records+explained+A+CNAME+MX", "video", 15),
            (3, 6, "Try it: trace a request with curl -v and nslookup", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Messages", "docs", 25),
            (3, 5, "Well-known port numbers (Wikipedia)", "https://en.wikipedia.org/wiki/List_of_TCP_and_UDP_port_numbers", "article", 10),
        ],
        "homework": [
            ("Practice", "Run DNS and HTTP experiments", "In a terminal run: `nslookup google.com`, `ping google.com`, and `curl -I https://example.com`. Record the IP, the status code and the server header, and explain each in one line.", 25),
            ("Design", "Draw the 'type a URL' flow", "Draw the full journey from typing https://example.com to seeing the page: DNS lookup -> TCP handshake -> TLS handshake -> HTTP request -> response. Number each step.", 30),
            ("Reflection", "Port quiz yourself", "List the default ports for HTTP, HTTPS, SSH, FTP, PostgreSQL, MySQL, Redis from memory, then check yourself against the port list.", 10),
        ],
        "quiz": [
            ("What does DNS do?", ["Encrypts HTTP traffic", "Maps domain names to IP addresses", "Balances load between servers", "Stores web pages"], 1, "DNS is the internet's phonebook: it resolves a domain like example.com to an IP address."),
            ("Which protocol guarantees ordered, reliable delivery of data?", ["UDP", "TCP", "ICMP", "ARP"], 1, "TCP uses acknowledgements and retransmissions to give reliable, in-order delivery. UDP does not."),
            ("What is the default port for HTTPS?", ["80", "22", "443", "8080"], 2, "HTTPS uses 443; HTTP uses 80."),
            ("HTTP status code 404 means:", ["Server error", "Resource not found", "Unauthorized", "Redirect"], 1, "404 Not Found: the server could not find the requested resource."),
            ("What does TLS (used by HTTPS) provide?", ["Faster DNS lookups", "Encryption and server authentication", "Load balancing", "Data compression only"], 1, "TLS encrypts traffic and lets the client verify the server's identity via certificates."),
        ],
    },
    # ------------------------------------------------------------------ DAY 3
    3: {
        "resources": [
            (1, 1, "REST API tutorial", "https://restfulapi.net/", "article", 25),
            (1, 2, "WebSockets API (MDN)", "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API", "docs", 15),
            (1, 3, "Monolithic application (Wikipedia)", "https://en.wikipedia.org/wiki/Monolithic_application", "article", 10),
            (1, 4, "Microservices - Martin Fowler", "https://martinfowler.com/articles/microservices.html", "article", 35),
            (2, 1, "Richardson Maturity Model", "https://martinfowler.com/articles/richardsonMaturityModel.html", "article", 20),
            (2, 1, "Web API design best practices (Microsoft)", "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design", "docs", 30),
            (2, 5, "Monolith First - Martin Fowler", "https://martinfowler.com/bliki/MonolithFirst.html", "article", 10),
            (2, 5, "Architecture styles (Microsoft)", "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/", "docs", 25),
            (3, 1, "OpenAPI specification - design a contract", "https://swagger.io/specification/", "docs", 20),
            (3, 2, "Socket.IO docs - build a tiny chat", "https://socket.io/docs/v4/tutorial/introduction", "docs", 30),
        ],
        "homework": [
            ("Design", "Design a REST API for a Library", "Write the endpoints (method + path + status codes) for books and members: list, get, create, update, delete, borrow. Follow REST naming (nouns, plural).", 30),
            ("Practice", "Polling vs WebSockets", "For a live-score app, write a comparison table: HTTP polling, long polling, WebSockets - latency, server load, complexity. Pick one and justify.", 20),
            ("Reflection", "Monolith or microservices?", "You're a 3-person startup building an e-commerce MVP. Argue in 6 lines why you'd start with a monolith and when you'd split it.", 20),
        ],
        "quiz": [
            ("Which HTTP method is idempotent and typically used to replace a resource?", ["POST", "PUT", "PATCH always", "CONNECT"], 1, "PUT replaces a resource; repeating it yields the same state (idempotent)."),
            ("Why choose WebSockets over HTTP polling for a chat app?", ["Simpler caching", "Full-duplex, low-latency, server can push", "Works only over HTTP/1.0", "It is stateless"], 1, "WebSockets keep a persistent two-way connection so the server can push messages instantly."),
            ("A key drawback of a monolith as it grows is:", ["It cannot use a database", "Whole app must be redeployed/scaled together", "It cannot expose APIs", "It is always slower"], 1, "In a monolith, one change means redeploying everything and scaling components independently is hard."),
            ("Which is a typical challenge of microservices?", ["Single deployment unit", "Distributed complexity: network calls, data consistency, observability", "No team autonomy", "Cannot use different languages"], 1, "Microservices trade simplicity for independent deployability, at the cost of distributed-systems complexity."),
        ],
    },
    # ------------------------------------------------------------------ DAY 4
    4: {
        "resources": [
            (1, 1, "Synchronous vs asynchronous communication", YT + "synchronous+vs+asynchronous+communication+system+design", "video", 15),
            (1, 2, "Asynchronism - System Design Primer", "https://github.com/donnemartin/system-design-primer#asynchronism", "repo", 15),
            (1, 3, "Scalability - vertical vs horizontal (Primer)", "https://github.com/donnemartin/system-design-primer#scalability", "repo", 15),
            (2, 4, "Horizontal vs vertical scaling (AWS well-architected)", "https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/welcome.html", "docs", 20),
            (2, 2, "Timeouts, retries and backoff with jitter (AWS)", "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/", "article", 25),
            (2, 4, "Stateless services & horizontal scaling (12-factor)", "https://12factor.net/processes", "article", 10),
            (3, 0, "Retry pattern (Microsoft)", "https://learn.microsoft.com/en-us/azure/architecture/patterns/retry", "docs", 15),
            (3, 0, "Auto Scaling concepts (AWS)", "https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html", "docs", 20),
        ],
        "homework": [
            ("Practice", "Sync vs async order flow", "Take 'place an order' (charge card, update stock, send email). Mark which steps must be synchronous and which can be async, and why.", 25),
            ("Design", "Scale a single server", "Your single web server hits 90% CPU. Write the step-by-step plan: first vertical, then horizontal. What must be made stateless first?", 25),
            ("Coding", "Simulate sync vs async", "Write a small script (Python asyncio or JS promises) that fetches 5 URLs sequentially, then concurrently, and compare timings.", 30),
        ],
        "quiz": [
            ("In synchronous communication the caller:", ["Continues without waiting", "Blocks until it receives a response", "Never gets a response", "Uses a message queue"], 1, "Synchronous = the caller waits for the callee's response."),
            ("Which task is best handled asynchronously?", ["Validating a login password", "Sending a confirmation email after signup", "Reading a user's balance before a purchase", "Checking inventory before payment"], 1, "Emails don't need to block the user's request, so they fit async processing."),
            ("Vertical scaling means:", ["Adding more machines", "Adding more CPU/RAM to an existing machine", "Splitting the database", "Adding a CDN"], 1, "Scaling up = bigger machine. Scaling out = more machines."),
            ("What must usually be true of servers to scale horizontally with ease?", ["They must be stateful", "They should be stateless (or externalise state)", "They must share one disk", "They must run the same OS only"], 1, "Stateless servers can be added/removed behind a load balancer freely."),
        ],
    },
    # ------------------------------------------------------------------ DAY 5
    5: {
        "resources": [
            (1, 1, "Database section - System Design Primer", "https://github.com/donnemartin/system-design-primer#database", "repo", 25),
            (1, 2, "SQLBolt - interactive SQL lessons", "https://sqlbolt.com/", "interactive", 40),
            (1, 3, "What is NoSQL? (MongoDB)", "https://www.mongodb.com/resources/basics/databases/nosql-explained", "article", 15),
            (2, 5, "PostgreSQL tutorial (official)", "https://www.postgresql.org/docs/current/tutorial.html", "docs", 30),
            (2, 4, "MySQL reference manual", "https://dev.mysql.com/doc/refman/8.0/en/tutorial.html", "docs", 20),
            (2, 6, "MongoDB data modeling intro", "https://www.mongodb.com/docs/manual/data-modeling/", "docs", 20),
            (2, 7, "Redis data types", "https://redis.io/docs/latest/develop/data-types/", "docs", 20),
            (2, 8, "ACID (Wikipedia)", "https://en.wikipedia.org/wiki/ACID", "article", 15),
            (3, 2, "SQLZoo practice", "https://www.sqlzoo.net/", "interactive", 30),
            (3, 8, "Use The Index, Luke - indexing basics", "https://use-the-index-luke.com/", "book", 25),
        ],
        "homework": [
            ("Coding", "Model a schema and query it", "Create tables users, orders, products in SQLite/Postgres. Insert 5+ rows each and write 3 queries: a JOIN, a GROUP BY with COUNT, and a query using an index you added.", 45),
            ("Design", "Same data in MongoDB", "Redesign the order data as one MongoDB document with embedded items. Note one advantage and one disadvantage vs SQL.", 25),
            ("Reflection", "Choose the database", "For each: bank ledger, social feed, session store, product catalogue - choose SQL / document / key-value and justify in one line.", 15),
        ],
        "quiz": [
            ("ACID's 'I' stands for:", ["Integrity", "Isolation", "Indexing", "Idempotence"], 1, "Isolation: concurrent transactions don't interfere with each other."),
            ("Which database is most suitable for a flexible schema with nested JSON documents?", ["PostgreSQL only", "MongoDB", "Redis", "SQLite"], 1, "MongoDB is a document store designed for flexible, nested documents."),
            ("Redis is primarily:", ["A relational DB", "An in-memory key-value store", "A columnar warehouse", "A message broker only"], 1, "Redis keeps data in memory and is widely used for caching, counters and sessions."),
            ("When are relational databases the better choice?", ["Strong consistency & complex relationships/transactions", "Unstructured blobs only", "Huge write-only logs only", "When no schema exists"], 0, "SQL shines for structured data, joins and ACID transactions."),
            ("What does an index in a database do?", ["Encrypts data", "Speeds up reads by avoiding full scans", "Replicates data", "Deletes duplicates"], 1, "An index is a lookup structure (often a B-tree) that makes queries faster at the cost of extra writes/storage."),
        ],
    },
    # ------------------------------------------------------------------ DAY 6
    6: {
        "resources": [
            (1, 1, "Scaling databases - System Design Primer", "https://github.com/donnemartin/system-design-primer#database", "repo", 20),
            (1, 3, "Replication (Wikipedia)", "https://en.wikipedia.org/wiki/Replication_(computing)", "article", 10),
            (1, 4, "Database sharding (Wikipedia)", "https://en.wikipedia.org/wiki/Shard_(database_architecture)", "article", 10),
            (2, 3, "PostgreSQL high availability & replication", "https://www.postgresql.org/docs/current/high-availability.html", "docs", 25),
            (2, 4, "MongoDB sharding", "https://www.mongodb.com/docs/manual/sharding/", "docs", 25),
            (2, 4, "Sharding pattern (Microsoft)", "https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding", "docs", 20),
            (2, 3, "Eventual consistency (Wikipedia)", "https://en.wikipedia.org/wiki/Eventual_consistency", "article", 10),
            (3, 0, "Consistent hashing explained", "https://www.toptal.com/big-data/consistent-hashing", "article", 20),
            (3, 0, "High Scalability blog", "https://highscalability.com/", "article", 20),
        ],
        "homework": [
            ("Design", "Primary-replica topology", "Draw a primary + 2 read replicas setup. Show where writes go, where reads go, and what happens if the primary crashes.", 25),
            ("Practice", "Pick a shard key", "For a 'users' table with 500M rows, compare shard keys: user_id (hash), country, signup_date. Explain hotspots and rebalancing for each.", 30),
            ("Reflection", "Replication lag scenario", "A user updates their profile and immediately sees old data. Explain why (replication lag) and give 2 fixes.", 15),
        ],
        "quiz": [
            ("Replication is mainly used to:", ["Split data across servers by key", "Copy data to improve availability and read throughput", "Compress data", "Encrypt backups"], 1, "Replication copies data to multiple nodes for redundancy and read scaling."),
            ("Sharding means:", ["Storing identical copies of data", "Partitioning data across multiple databases", "Caching queries", "Adding indexes"], 1, "Sharding splits a dataset horizontally across nodes, each holding a subset."),
            ("A poor shard key typically causes:", ["Hot spots / uneven load", "Faster joins", "Automatic backups", "Less storage"], 0, "Skewed keys (e.g. a single popular country) overload one shard."),
            ("Replication lag can lead to:", ["Stale reads from replicas", "Data loss on the primary always", "Faster writes", "Smaller indexes"], 0, "Replicas may be slightly behind the primary, so reads can return stale data."),
        ],
    },
    # ------------------------------------------------------------------ DAY 7
    7: {
        "resources": [
            (1, 1, "System Design Primer - index (review Days 1-3)", "https://github.com/donnemartin/system-design-primer#index-of-system-design-topics", "repo", 30),
            (1, 2, "Review Days 4-6: scaling & DB notes", "https://github.com/donnemartin/system-design-primer#scalability", "repo", 30),
            (2, 3, "Architecture styles (Microsoft)", "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/", "docs", 20),
            (3, 3, "Draw.io - diagramming tool", "https://app.diagrams.net/", "interactive", 40),
            (3, 3, "Excalidraw - whiteboard diagrams", "https://excalidraw.com/", "interactive", 20),
            (4, 4, "System Design Interview checklist (Primer)", "https://github.com/donnemartin/system-design-primer#how-to-approach-a-system-design-interview-question", "repo", 15),
        ],
        "homework": [
            ("Design", "Employee Management System architecture", "Design an EMS for 10,000 employees: clients, API server, database (with replica), auth, and a reporting module. Produce a diagram and a 10-line justification.", 60),
            ("Practice", "Flashcards from Days 1-6", "Create 15 flashcards (term -> one-line definition) covering HTTP, DNS, TCP, REST, scaling, SQL/NoSQL, replication, sharding. Quiz yourself twice.", 30),
            ("Reflection", "Weak spot log", "List the 3 concepts from this week you're least sure about and one resource to re-read for each.", 10),
        ],
        "quiz": [
            ("Which sequence correctly describes loading https://site.com?", ["TCP -> DNS -> HTTP", "DNS -> TCP -> TLS -> HTTP", "HTTP -> DNS -> TLS", "TLS -> DNS -> TCP"], 1, "Resolve the name first, open a TCP connection, negotiate TLS, then send the HTTP request."),
            ("To remove a single-server bottleneck for read-heavy traffic you would first consider:", ["Read replicas / caching", "Rewriting in another language", "Switching to UDP", "Removing indexes"], 0, "Read replicas and caches scale reads cheaply."),
            ("Which statement about microservices vs monolith is true?", ["Microservices are always simpler", "Monoliths are easier to start; microservices ease independent scaling/deploys", "Monoliths cannot be scaled", "Microservices need no network"], 1, "It's a trade-off: simplicity vs independent scalability and deployability."),
            ("Sharding differs from replication because sharding:", ["Duplicates all data", "Splits data so each node holds a subset", "Only improves availability", "Needs no key"], 1, "Replication copies; sharding partitions."),
        ],
    },
    # ------------------------------------------------------------------ DAY 8
    8: {
        "resources": [
            (1, 1, "Cache - System Design Primer", "https://github.com/donnemartin/system-design-primer#cache", "repo", 25),
            (1, 1, "What is caching? (AWS)", "https://aws.amazon.com/caching/", "article", 10),
            (1, 2, "Cache hit ratio (Cloudflare)", "https://www.cloudflare.com/learning/cdn/what-is-a-cache-hit-ratio/", "article", 10),
            (2, 3, "Cache-Aside pattern (Microsoft)", "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside", "docs", 20),
            (2, 0, "Write-through / write-back / write-around", "https://github.com/donnemartin/system-design-primer#when-to-update-the-cache", "repo", 20),
            (2, 0, "HTTP caching (MDN)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching", "docs", 25),
            (3, 0, "Redis quick start", "https://redis.io/docs/latest/develop/get-started/", "docs", 30),
            (3, 0, "Redis caching patterns", "https://redis.io/solutions/caching/", "docs", 15),
        ],
        "homework": [
            ("Coding", "Build a cache-aside layer", "Using Redis (or a Python dict with TTL), wrap a slow function (sleep 1s) with cache-aside. Print hit/miss and measure latency before/after.", 40),
            ("Practice", "Compute the hit ratio", "Given 1000 requests with 820 hits, compute the hit ratio and miss ratio. If a hit costs 2ms and a miss 100ms, compute average latency.", 15),
            ("Design", "What should be cached?", "For an e-commerce site list 5 things to cache, a TTL for each, and how you'd invalidate each when data changes.", 20),
        ],
        "quiz": [
            ("A cache hit means:", ["Requested data was found in the cache", "Data had to be fetched from the DB", "The cache crashed", "The cache was cleared"], 0, "Hit = served from the cache; miss = must go to the origin."),
            ("In the cache-aside pattern the application:", ["Reads the cache first and loads from DB on a miss", "Writes only to the cache", "Never touches the DB", "Uses the DB only for writes through a proxy"], 0, "The app checks the cache, falls back to the DB, then populates the cache."),
            ("Average latency with 80% hits at 2ms and 20% misses at 100ms is:", ["21.6 ms", "52 ms", "2 ms", "100 ms"], 0, "0.8*2 + 0.2*100 = 21.6 ms."),
            ("The hardest problem in caching is commonly said to be:", ["Cache invalidation", "Naming caches", "Opening ports", "Compression"], 0, "Keeping cached data consistent with the source of truth is hard."),
        ],
    },
    # ------------------------------------------------------------------ DAY 9
    9: {
        "resources": [
            (1, 1, "Cache replacement policies (Wikipedia)", "https://en.wikipedia.org/wiki/Cache_replacement_policies", "article", 20),
            (1, 3, "What is load balancing? (Cloudflare)", "https://www.cloudflare.com/learning/performance/what-is-load-balancing/", "article", 15),
            (1, 4, "Load balancing algorithms (Cloudflare)", "https://www.cloudflare.com/learning/performance/types-of-load-balancing-algorithms/", "article", 15),
            (2, 1, "Redis key eviction", "https://redis.io/docs/latest/develop/reference/eviction/", "docs", 20),
            (2, 3, "NGINX HTTP load balancing", "https://nginx.org/en/docs/http/load_balancing.html", "docs", 20),
            (2, 5, "AWS Elastic Load Balancing overview", "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html", "docs", 20),
            (3, 1, "LeetCode 146 - LRU Cache", "https://leetcode.com/problems/lru-cache/", "interactive", 40),
            (3, 2, "LeetCode 460 - LFU Cache", "https://leetcode.com/problems/lfu-cache/", "interactive", 45),
        ],
        "homework": [
            ("Coding", "Implement an LRU cache", "Implement an LRU cache with O(1) get/put using a hash map + doubly linked list (or OrderedDict). Add 5 unit tests including eviction order.", 45),
            ("Practice", "Simulate load balancing", "Given 3 servers and 9 requests with varying durations, simulate Round Robin vs Least Connections on paper. Which spreads load better and why?", 25),
            ("Design", "Eviction policy choice", "For (a) news homepage, (b) user session store, (c) trending hashtags - choose LRU, LFU or TTL and justify.", 15),
        ],
        "quiz": [
            ("LRU evicts:", ["The most recently used item", "The least recently used item", "The least frequently used item", "A random item always"], 1, "LRU removes the item not used for the longest time."),
            ("LFU differs from LRU because it evicts based on:", ["Recency", "Access frequency", "Item size", "Insertion order"], 1, "LFU counts accesses and evicts the least frequently used."),
            ("Least Connections is better than Round Robin when:", ["Requests have very different durations", "All requests are identical", "There is one server", "Servers are stateless"], 0, "It sends traffic to the server with the fewest active connections, helping with uneven request costs."),
            ("A load balancer's main purpose is to:", ["Store data", "Distribute traffic across servers and avoid single points of overload", "Encrypt the database", "Compile code"], 1, "It spreads requests across a pool and can health-check backends."),
        ],
    },
    # ------------------------------------------------------------------ DAY 10
    10: {
        "resources": [
            (1, 1, "What is a reverse proxy? (Cloudflare)", "https://www.cloudflare.com/learning/cdn/glossary/reverse-proxy/", "article", 10),
            (1, 3, "Session management cheat sheet (OWASP)", "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html", "article", 25),
            (1, 2, "Sticky sessions explained", YT + "sticky+sessions+load+balancer+session+persistence", "video", 15),
            (2, 1, "NGINX reverse proxy guide", "https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/", "docs", 25),
            (2, 3, "HTTP cookies (MDN)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies", "docs", 20),
            (2, 3, "JWT introduction", "https://jwt.io/introduction", "docs", 15),
            (3, 1, "Try it: NGINX in Docker as a reverse proxy", "https://hub.docker.com/_/nginx", "docs", 40),
            (3, 3, "Redis as a session store", "https://redis.io/solutions/session-management/", "docs", 15),
        ],
        "homework": [
            ("Coding", "Run a reverse proxy", "With Docker, run two copies of a tiny web app and put NGINX in front as a reverse proxy/load balancer. Confirm requests alternate between instances.", 45),
            ("Design", "Sessions on 3 servers", "Users keep getting logged out behind a load balancer. Describe 3 solutions (sticky sessions, shared session store, JWT) with trade-offs.", 25),
            ("Reflection", "Reverse proxy vs forward proxy", "Write a short explanation with one real example of each.", 10),
        ],
        "quiz": [
            ("A reverse proxy sits:", ["In front of clients", "In front of backend servers", "Inside the database", "Only inside browsers"], 1, "A reverse proxy represents the servers to clients, handling routing, TLS, caching and more."),
            ("Session persistence (sticky sessions) ensures:", ["A user's requests go to the same backend", "Sessions never expire", "All data is cached", "Servers are stateless"], 0, "The balancer pins a client to one server, typically by cookie or IP hash."),
            ("Which approach removes the need for sticky sessions?", ["Storing sessions in local memory", "Storing sessions in a shared store such as Redis", "Disabling cookies", "Using one huge server"], 1, "A shared session store lets any server handle any request."),
            ("A downside of sticky sessions is:", ["Uneven load and lost sessions if a server dies", "Slower DNS", "No TLS support", "It requires NoSQL"], 0, "Load can skew, and sessions are lost when the pinned server fails."),
        ],
    },
}
