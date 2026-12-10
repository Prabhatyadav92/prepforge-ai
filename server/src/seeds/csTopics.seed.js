export const CS_SUBJECTS = [
  {
    name: 'DBMS',
    slug: 'dbms',
    category: 'CS Fundamentals',
    description:
      'Relational database design, keys, normalization (1NF–BCNF), ACID transactions, SQL joins, indexing, deadlocks, and optimization.',
    icon: 'HardDrive',
    order: 1,
  },
  {
    name: 'Operating Systems',
    slug: 'os',
    category: 'CS Fundamentals',
    description:
      'Processes vs threads, CPU scheduling, deadlocks, synchronization (mutex & semaphores), paging, segmentation, and virtual memory.',
    icon: 'Cpu',
    order: 2,
  },
  {
    name: 'Computer Networks',
    slug: 'cn',
    category: 'CS Fundamentals',
    description:
      'OSI & TCP/IP layers, TCP vs UDP, HTTP/HTTPS, DNS, IP addressing, REST, cookies/sessions, WebSockets, and SSL/TLS.',
    icon: 'Globe',
    order: 3,
  },
  {
    name: 'Object-Oriented Programming',
    slug: 'oop',
    category: 'CS Fundamentals',
    description:
      'Classes, constructors, encapsulation, abstraction, inheritance, polymorphism, overloading vs overriding, interfaces, and SOLID.',
    icon: 'Boxes',
    order: 4,
  },
];

export const CS_TOPICS = [
  // ==================== DBMS ====================
  {
    subjectSlug: 'dbms',
    title: 'DBMS Keys & Normalization (1NF, 2NF, 3NF, BCNF)',
    slug: 'dbms-keys-normalization',
    order: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    summary:
      'Eliminate redundancy and update anomalies using Super/Candidate/Primary/Foreign keys and normal forms up to BCNF.',
    tags: ['dbms', 'keys', 'normalization', '1NF', '2NF', '3NF', 'BCNF'],
    content: {
      explanation: `**Keys:**
- **Super Key:** Any attribute set uniquely identifying a tuple.
- **Candidate Key:** Minimal super key (no redundant attributes).
- **Primary Key:** Chosen candidate key (\`NOT NULL\`, unique).
- **Foreign Key:** References a primary/unique key in another table to enforce referential integrity.

**Normal Forms:**
- **1NF:** Atomic column values (no repeating groups/nested lists).
- **2NF:** In 1NF + no **partial dependency** (non-prime attribute depending on only part of a composite candidate key).
- **3NF:** In 2NF + no **transitive dependency** (non-prime → non-prime).
- **BCNF:** For every non-trivial dependency \`X -> Y\`, \`X\` must be a **super key**.`,
      realWorldExamples: [
        {
          title: 'Fixing Student-Course Enrollment Anomalies',
          scenario:
            'Storing `collegeName` inside every `Enrollment` row causes update anomalies if a college renames. Splitting into `Students` and `Enrollments` achieves 3NF.',
          takeaway: 'Normalize to eliminate insert, update, and delete anomalies; denormalize selectively for read-heavy analytics.',
        },
      ],
      codeSnippets: [
        {
          title: '3NF Normalized Tables in SQL',
          language: 'sql',
          code: `CREATE TABLE students (
  student_id INT PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL,
  college_id INT REFERENCES colleges(college_id)
);

CREATE TABLE enrollments (
  student_id INT REFERENCES students(student_id),
  course_id INT REFERENCES courses(course_id),
  PRIMARY KEY (student_id, course_id)
);`,
          explanation: 'Composite primary key + foreign keys avoid duplicate student metadata.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'If table `R(A, B, C)` has candidate key `(A, B)` and dependency `B -> C`, which normal form does it violate?',
          hint: '`C` depends on a proper subset of the candidate key.',
          solution: 'It violates **2NF** (partial dependency `B -> C`). Split into `R1(B, C)` and `R2(A, B)`.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Thinking 3NF and BCNF are identical.',
          reason: '3NF permits `X -> Y` if `Y` is a prime attribute even when `X` is not a super key; BCNF forbids that.',
          fix: 'Remember BCNF is strictly stronger than 3NF.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Which normal form specifically eliminates transitive dependencies between non-prime attributes?',
        options: [
          { key: 'A', text: '1NF' },
          { key: 'B', text: '2NF' },
          { key: 'C', text: '3NF' },
          { key: 'D', text: 'Unnormalized Form' },
        ],
        correctAnswers: ['C'],
        explanation: '2NF removes partial dependencies; 3NF removes transitive dependencies (`Non-Prime -> Non-Prime`).',
        commonMistakes: ['Mixing up partial (2NF) and transitive (3NF) dependencies.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Explain the difference between 2NF, 3NF, and BCNF with an example of when denormalization makes sense.',
        sampleAnswer:
          '2NF requires no partial dependencies on composite keys; 3NF eliminates transitive dependencies among non-prime attributes; BCNF requires every determinant in a non-trivial functional dependency to be a super key. While normalization prevents update anomalies, read-heavy dashboards sometimes denormalize summary counters to avoid expensive multi-table joins.',
        keyPoints: ['Partial vs transitive vs super-key determinant', 'Anomalies vs join cost trade-off'],
        commonMistakes: ['Assuming higher normal forms always yield faster read queries.'],
      },
    ],
  },
  {
    subjectSlug: 'dbms',
    title: 'Transactions, ACID, SQL Joins, Indexing & Deadlocks',
    slug: 'dbms-acid-joins-indexing',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 25,
    summary:
      'Guarantee consistency with ACID properties, write accurate SQL joins & aggregations, understand B+ Tree indexes, and prevent DB deadlocks.',
    tags: ['ACID', 'transactions', 'joins', 'SQL', 'indexing', 'deadlocks'],
    content: {
      explanation: `**ACID Properties:**
- **Atomicity:** All operations succeed or all roll back.
- **Consistency:** Valid state to valid state (constraints preserved).
- **Isolation:** Concurrent transactions don't corrupt each other (Read Uncommitted → Read Committed → Repeatable Read → Serializable).
- **Durability:** Committed data survives crashes (Write-Ahead Logging).

**SQL Joins:** \`INNER JOIN\` (matching rows), \`LEFT JOIN\` (all left + matching right), \`RIGHT JOIN\`, \`FULL OUTER JOIN\`.
**Indexing:** B+ Trees keep sorted keys at leaf nodes linked sequentially for fast \`=\` and \`BETWEEN\` range scans.
**Deadlocks:** Two transactions hold locks the other waits on; DBs detect wait-for cycles and abort the younger victim transaction.`,
      realWorldExamples: [
        {
          title: 'Preventing Double-Booking in Placement Slot Allocation',
          scenario:
            'Wrapping slot count decrement + student booking inside a transaction with `SELECT ... FOR UPDATE` prevents two concurrent students from claiming the last slot.',
          takeaway: 'Use transactions and proper isolation levels for shared mutable counters.',
        },
      ],
      codeSnippets: [
        {
          title: 'SQL Join + Aggregation Query',
          language: 'sql',
          code: `SELECT s.full_name, COUNT(q.id) AS attempts, AVG(q.accuracy) AS avg_acc
FROM students s
LEFT JOIN quiz_attempts q ON s.id = q.student_id
GROUP BY s.id, s.full_name
HAVING AVG(q.accuracy) >= 75
ORDER BY avg_acc DESC;`,
          explanation: '`WHERE` filters rows before grouping; `HAVING` filters groups after `GROUP BY`.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Write an SQL query to find the second highest score from a `submissions` table without using `LIMIT/OFFSET`.',
          hint: 'Use `MAX(score)` with a subquery.',
          solution: `SELECT MAX(score) AS second_highest
FROM submissions
WHERE score < (SELECT MAX(score) FROM submissions);`,
        },
      ],
      commonMistakes: [
        {
          mistake: 'Using `WHERE` instead of `HAVING` to filter on `COUNT(*)` or `AVG()`.',
          reason: '`WHERE` executes before `GROUP BY`, so aggregate functions are not yet computed.',
          fix: 'Put aggregate conditions in `HAVING`.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Which ACID property ensures that once a transaction commits, its changes survive a power failure?',
        options: [
          { key: 'A', text: 'Atomicity' },
          { key: 'B', text: 'Consistency' },
          { key: 'C', text: 'Isolation' },
          { key: 'D', text: 'Durability' },
        ],
        correctAnswers: ['D'],
        explanation: 'Durability guarantees committed transactions persist via WAL/redo logs even across crashes.',
        commonMistakes: ['Confusing Atomicity (all-or-nothing) with Durability (crash persistence).'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Explain the 4 SQL transaction anomalies (Dirty Read, Non-Repeatable Read, Phantom Read) and isolation levels.',
        sampleAnswer:
          'Dirty Read reads uncommitted data from another transaction (fixed by Read Committed). Non-Repeatable Read sees different values when re-reading the same row (fixed by Repeatable Read). Phantom Read sees newly inserted/deleted rows matching a range predicate (fixed by Serializable or MVCC gap/range locks).',
        keyPoints: ['Dirty vs Non-Repeatable vs Phantom', 'Isolation levels mapping'],
        commonMistakes: ['Confusing Non-Repeatable Read (row updated) with Phantom Read (new rows inserted).'],
      },
    ],
  },

  // ==================== OPERATING SYSTEMS ====================
  {
    subjectSlug: 'os',
    title: 'Processes, Threads, CPU Scheduling & Synchronization',
    slug: 'os-processes-scheduling-sync',
    order: 1,
    difficulty: 'Intermediate',
    estimatedMinutes: 22,
    summary:
      'Compare processes vs threads, analyze FCFS/SJF/Round Robin scheduling, and prevent race conditions with Mutexes and Semaphores.',
    tags: ['process', 'thread', 'scheduling', 'mutex', 'semaphore', 'synchronization'],
    content: {
      explanation: `**Process vs Thread:**
- A **Process** has isolated virtual address space, PCB, and open file descriptors (heavyweight context switch).
- A **Thread** is a lightweight execution unit sharing code, heap, and files with sibling threads while keeping its own stack, registers, and program counter.

**CPU Scheduling:**
- **FCFS:** Non-preemptive; suffers from convoy effect.
- **SJF / SRTF:** Minimizes average waiting time; can starve long jobs.
- **Round Robin:** Preemptive time-quantum scheduling; fair for interactive systems.

**Synchronization:**
- **Mutex:** Binary lock with **ownership** (only the thread that acquired it can release it).
- **Semaphore:** Signaling integer counter (\`wait/P\`, \`signal/V\`) allowing N concurrent threads or producer-consumer signaling.`,
      realWorldExamples: [
        {
          title: 'Producer-Consumer Log Queue',
          scenario:
            'Using a counting semaphore for available slots + a mutex for buffer access coordinates worker threads safely without busy waiting.',
          takeaway: 'Use mutexes for mutual exclusion and semaphores for resource counting/signaling.',
        },
      ],
      codeSnippets: [
        {
          title: 'Deadlock & Coffman Conditions Summary (Pseudo-code)',
          language: 'text',
          code: `Thread 1: lock(MutexA) -> wait(MutexB)
Thread 2: lock(MutexB) -> wait(MutexA)
// Fix: Enforce global lock ordering (always lock MutexA before MutexB).`,
          explanation: 'Consistent lock ordering breaks Circular Wait, preventing deadlock.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'List the 4 Coffman conditions required for a deadlock and explain how breaking one prevents deadlocks.',
          hint: 'Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.',
          solution:
            'All 4 must hold simultaneously: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait. Numbering locks globally and acquiring in ascending order breaks Circular Wait.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Claiming a binary semaphore and a mutex are identical.',
          reason: 'A mutex has strict thread ownership; any thread can call `signal()` on a semaphore.',
          fix: 'Highlight ownership and priority inheritance support in mutexes.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Which resource is NOT shared among threads of the same process?',
        options: [
          { key: 'A', text: 'Heap memory' },
          { key: 'B', text: 'Global variables' },
          { key: 'C', text: 'Call stack and CPU registers' },
          { key: 'D', text: 'Open file descriptors' },
        ],
        correctAnswers: ['C'],
        explanation: 'Each thread maintains its own stack, register state, and program counter, while sharing heap/code/files.',
        commonMistakes: ['Thinking each thread has its own heap.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Explain the difference between a Mutex and a Semaphore, and how deadlocks occur.',
        sampleAnswer:
          'A mutex is a locking mechanism with ownership—only the locking thread can unlock it—used for mutual exclusion around critical sections. A semaphore is a signaling counter (`wait`/`signal`) without ownership, used to limit access to N identical resources or coordinate producers/consumers. Deadlocks arise when all 4 Coffman conditions hold: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait.',
        keyPoints: ['Mutex ownership vs Semaphore signaling', '4 Coffman conditions'],
        commonMistakes: ['Forgetting any of the 4 deadlock conditions.'],
      },
    ],
  },
  {
    subjectSlug: 'os',
    title: 'Memory Management: Paging, Segmentation & Virtual Memory',
    slug: 'os-memory-paging-virtual',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Understand logical-to-physical address translation, TLB caching, page faults, LRU replacement, and thrashing.',
    tags: ['paging', 'segmentation', 'virtual memory', 'TLB', 'page fault', 'thrashing'],
    content: {
      explanation: `**Virtual Memory** gives each process the illusion of a large contiguous address space larger than physical RAM, backed by disk swap space.
- **Paging:** Divides logical memory into fixed-size **pages** and physical RAM into equal **frames**, avoiding external fragmentation. The **MMU** translates virtual pages via the **Page Table**, accelerated by the hardware **TLB** cache.
- **Segmentation:** Divides memory by logical units (code, stack, heap) of variable sizes; avoids internal fragmentation but can cause external fragmentation.
- **Page Fault & Thrashing:** Accessing a page not in RAM triggers a page fault. If RAM is overcommitted, the OS spends more time swapping pages than executing instructions (**thrashing**).`,
      realWorldExamples: [
        {
          title: 'Why Adding RAM Eliminates Thrashing',
          scenario:
            'When running Docker + IDE + browser exceeds physical RAM, constant disk paging stalls the CPU. Keeping the active working set in RAM restores CPU utilization.',
          takeaway: 'Working-set size must fit in physical frames to avoid thrashing.',
        },
      ],
      codeSnippets: [
        {
          title: 'Effective Access Time with TLB',
          language: 'text',
          code: `EAT = hit_rate * (TLB_time + RAM_time) + (1 - hit_rate) * (TLB_time + 2 * RAM_time)
// Example: 98% hit rate keeps average lookup near 1 RAM access!`,
          explanation: 'A TLB miss requires reading the page table in RAM plus the actual target byte in RAM.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Compare internal vs external fragmentation in Paging vs Segmentation.',
          hint: 'Fixed-size blocks vs variable-size blocks.',
          solution: 'Paging eliminates external fragmentation (any free frame fits any page) but can leave small unused bytes in the last page (internal fragmentation). Segmentation avoids internal fragmentation but leaves non-contiguous holes (external fragmentation).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Confusing a Page Fault with a Segmentation Fault (SIGSEGV).',
          reason: 'A page fault is a normal OS trap to load a valid unmapped page from disk; a segfault is an illegal memory access.',
          fix: 'Distinguish valid demand-paging faults from invalid address violations.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Which hardware component caches recent virtual-to-physical page translations to speed up memory access?',
        options: [
          { key: 'A', text: 'DMA Controller' },
          { key: 'B', text: 'Translation Lookaside Buffer (TLB)' },
          { key: 'C', text: 'Arithmetic Logic Unit (ALU)' },
          { key: 'D', text: 'Interrupt Vector Table' },
        ],
        correctAnswers: ['B'],
        explanation: 'The TLB is a fast associative hardware cache inside the MMU storing recent page-table entries.',
        commonMistakes: ['Confusing TLB with L1 data cache.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'What is Virtual Memory, how does Paging work, and what causes Thrashing?',
        sampleAnswer:
          'Virtual memory decouples a process’s logical address space from physical RAM via demand paging. Fixed-size pages map to RAM frames through a Page Table cached by the TLB. When a required page isn’t in RAM, a page fault loads it from disk (evicting another via LRU/Clock). Thrashing happens when active processes’ combined working sets exceed physical frames, causing continuous page swapping and collapsing CPU throughput.',
        keyPoints: ['Logical vs physical isolation', 'MMU + Page Table + TLB', 'Working set overflow causes thrashing'],
        commonMistakes: ['Saying virtual memory makes disk as fast as RAM.'],
      },
    ],
  },

  // ==================== COMPUTER NETWORKS ====================
  {
    subjectSlug: 'cn',
    title: 'OSI vs TCP/IP, TCP vs UDP, DNS & IP Addressing',
    slug: 'cn-osi-tcp-udp-dns',
    order: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    summary:
      'Trace packet flow across OSI/TCP-IP layers, compare TCP 3-way handshake vs UDP, and follow DNS + IP routing.',
    tags: ['OSI', 'TCP/IP', 'TCP', 'UDP', 'DNS', 'IP'],
    content: {
      explanation: `**OSI (7 layers) vs TCP/IP (4 layers):**
Application (HTTP/DNS), Transport (TCP/UDP), Network/Internet (IP, ICMP), Link/Physical (Ethernet, MAC).

**TCP vs UDP:**
- **TCP:** Connection-oriented (3-way handshake: \`SYN -> SYN-ACK -> ACK\`), reliable ordered delivery, congestion & flow control. Used by HTTP, PostgreSQL, SSH.
- **UDP:** Connectionless, minimal header, no retransmission/ordering guarantees—low latency. Used by DNS queries, video calls, gaming.

**DNS Resolution:** Browser checks local cache → OS hosts → Recursive Resolver → Root (\`.\`) → TLD (\`.com\`) → Authoritative Nameserver → returns IPv4/IPv6 record.`,
      realWorldExamples: [
        {
          title: 'Why Video Calls Prefer UDP While APIs Use TCP',
          scenario:
            'In a live interview video stream, waiting for a retransmitted frame from 2 seconds ago causes stutter; dropping one frame on UDP keeps latency low.',
          takeaway: 'Choose TCP for correctness/order, UDP for real-time low latency.',
        },
      ],
      codeSnippets: [
        {
          title: 'TCP 3-Way Handshake Sequence',
          language: 'text',
          code: `Client --[SYN, seq=x]----------> Server
Client <-[SYN-ACK, seq=y, ack=x+1]-- Server
Client --[ACK, ack=y+1]--------> Server
// Connection ESTABLISHED`,
          explanation: 'Synchronizes initial sequence numbers in both directions before sending application bytes.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'What happens when you type `https://prepforge.ai` in your browser and hit Enter?',
          hint: 'Walk from DNS -> TCP -> TLS -> HTTP -> DOM rendering.',
          solution:
            '1) DNS lookup resolves domain to IP; 2) TCP 3-way handshake connects on port 443; 3) TLS handshake negotiates session keys; 4) Browser sends HTTP GET request; 5) Server responds with HTML/JS/CSS; 6) Browser parses and renders DOM.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Saying DNS uses TCP exclusively.',
          reason: 'Standard DNS queries use UDP port 53 for speed, falling back to TCP for large responses or zone transfers.',
          fix: 'Mention UDP port 53 primary, TCP port 53 fallback/DoH.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Which layer of the OSI model handles logical IP addressing and packet routing between networks?',
        options: [
          { key: 'A', text: 'Data Link Layer (Layer 2)' },
          { key: 'B', text: 'Network Layer (Layer 3)' },
          { key: 'C', text: 'Transport Layer (Layer 4)' },
          { key: 'D', text: 'Session Layer (Layer 5)' },
        ],
        correctAnswers: ['B'],
        explanation: 'Layer 3 (Network) handles IP addresses and routing, while Layer 2 handles MAC frames and Layer 4 handles TCP/UDP ports.',
        commonMistakes: ['Confusing MAC addressing (Layer 2) with IP addressing (Layer 3).'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Easy',
        prompt: 'Compare TCP and UDP, and explain the TCP 3-way handshake.',
        sampleAnswer:
          'TCP is connection-oriented and guarantees reliable, ordered byte delivery with flow/congestion control via sequence numbers and ACKs. UDP is connectionless and lightweight, prioritizing low latency over reliability. TCP establishes connections via a 3-way handshake: Client sends `SYN`, Server replies `SYN-ACK`, and Client confirms with `ACK`.',
        keyPoints: ['Connection vs connectionless', 'Reliability vs latency', 'SYN -> SYN-ACK -> ACK'],
        commonMistakes: ['Saying UDP has a 2-way handshake (it has no handshake).'],
      },
    ],
  },
  {
    subjectSlug: 'cn',
    title: 'HTTP/HTTPS, SSL/TLS, REST, Cookies/Sessions & WebSockets',
    slug: 'cn-http-tls-websockets',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Master HTTP methods & status codes, HTTPS TLS handshakes, stateless REST vs WebSockets, and cookie security flags.',
    tags: ['HTTP', 'HTTPS', 'TLS', 'REST', 'cookies', 'WebSockets', 'status codes'],
    content: {
      explanation: `**HTTP & REST:** Stateless request-response protocol.
- Methods: \`GET\` (safe, idempotent), \`POST\` (non-idempotent), \`PUT\` (idempotent replace), \`PATCH\` (partial update), \`DELETE\` (idempotent).
- Status Codes: \`2xx\` (200 OK, 201 Created), \`3xx\` (301/304), \`4xx\` (400 Bad Request, 401 Unauth, 403 Forbidden, 404, 429 Too Many Requests), \`5xx\` (500/502/503).

**HTTPS & SSL/TLS:** Asymmetric cryptography (RSA/ECDHE + CA certificate verification) exchanges a shared **symmetric session key** (AES-GCM) because symmetric encryption is vastly faster for bulk traffic.

**WebSockets:** Upgrades an HTTP/1.1 connection (\`101 Switching Protocols\`) into a full-duplex persistent TCP channel—ideal for live AI mock interviews and chat.`,
      realWorldExamples: [
        {
          title: 'Securing Auth Cookies Against XSS & CSRF',
          scenario:
            'Setting `HttpOnly` blocks `document.cookie` JS access (XSS defense), `Secure` requires HTTPS, and `SameSite=Lax` mitigates CSRF.',
          takeaway: 'Always configure `HttpOnly`, `Secure`, and `SameSite` on session cookies.',
        },
      ],
      codeSnippets: [
        {
          title: 'HTTP Upgrade to WebSocket Handshake',
          language: 'http',
          code: `GET /socket.io/ HTTP/1.1
Upgrade: websocket
Connection: Upgrade

HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade`,
          explanation: 'Starts as HTTP, then upgrades to bidirectional WebSocket framing on the same TCP socket.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Why does HTTPS use asymmetric encryption during the handshake and symmetric encryption afterward?',
          hint: 'Compare key exchange safety vs CPU cost per megabyte.',
          solution: 'Asymmetric crypto solves safe key exchange over untrusted networks without a pre-shared secret, while symmetric AES is orders of magnitude faster for encrypting page payloads.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Confusing `401 Unauthorized` with `403 Forbidden`, or `PUT` with `PATCH`.',
          reason: '`PUT` replaces the full resource idempotently; `PATCH` applies partial modifications.',
          fix: 'Use precise status codes and HTTP verb semantics in REST APIs.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Which cookie attribute prevents client-side JavaScript (`document.cookie`) from reading an authentication cookie?',
        options: [
          { key: 'A', text: 'Secure' },
          { key: 'B', text: 'HttpOnly' },
          { key: 'C', text: 'SameSite=None' },
          { key: 'D', text: 'Max-Age' },
        ],
        correctAnswers: ['B'],
        explanation: '`HttpOnly` restricts the cookie to HTTP requests only, protecting against XSS token theft.',
        commonMistakes: ['Assuming `Secure` blocks JavaScript access (`Secure` only enforces HTTPS transport).'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Compare HTTP polling, Server-Sent Events (SSE), and WebSockets.',
        sampleAnswer:
          'HTTP polling repeatedly sends new requests on an interval (high overhead). SSE keeps a single HTTP connection open for unidirectional server-to-client streaming (great for AI token streaming). WebSockets upgrade the connection to full-duplex bidirectional TCP framing, ideal when both client and server send low-latency messages concurrently.',
        keyPoints: ['Polling overhead', 'SSE one-way HTTP stream', 'WebSocket full-duplex persistent channel'],
        commonMistakes: ['Using WebSockets for simple one-off REST CRUD endpoints.'],
      },
    ],
  },

  // ==================== OOP ====================
  {
    subjectSlug: 'oop',
    title: 'Four Pillars of OOP, Constructors & Overloading vs Overriding',
    slug: 'oop-pillars-polymorphism',
    order: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 18,
    summary:
      'Master Encapsulation, Abstraction, Inheritance, Polymorphism, interfaces, and compile-time vs runtime dispatch.',
    tags: ['OOP', 'encapsulation', 'abstraction', 'inheritance', 'polymorphism', 'interfaces'],
    content: {
      explanation: `**The 4 Pillars of Object-Oriented Programming:**
1. **Encapsulation:** Bundling data and methods together while hiding internal state behind controlled accessors (e.g. private \`#balance\` in JS classes).
2. **Abstraction:** Exposing *what* an object does via clean contracts/interfaces while hiding *how* it works internally.
3. **Inheritance:** Deriving specialized classes from base classes (\`extends\`) to share behavior—use cautiously and prefer composition when hierarchies deepen.
4. **Polymorphism:** One interface, multiple implementations:
   - **Compile-time (Overloading):** Same method name, different parameter signatures (Java/C++).
   - **Runtime (Overriding):** Subclass redefines a parent method via dynamic dispatch.`,
      realWorldExamples: [
        {
          title: 'Pluggable AI & Sandbox Providers via Abstraction',
          scenario:
            'In PrepForge AI, `executionService` exposes a single `runCode(language, code, tests)` contract so switching from Piston to Judge0 requires zero controller edits.',
          takeaway: 'Program to an interface/abstraction rather than a concrete vendor implementation.',
        },
      ],
      codeSnippets: [
        {
          title: 'Encapsulation & Runtime Polymorphism in ES6+',
          language: 'javascript',
          code: `class Evaluator {
  evaluate() {
    throw new Error('Must be implemented by subclass');
  }
}

class McqEvaluator extends Evaluator {
  #strictMode = true; // private encapsulated field
  evaluate(ans, expected) {
    return this.#strictMode ? ans === expected : true;
  }
}`,
          explanation: '`#strictMode` enforces true private encapsulation in modern ES6+ JavaScript.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Why is "Composition over Inheritance" a classic OOP rule of thumb?',
          hint: 'Think about fragile base classes and rigid multiple-inheritance hierarchies.',
          solution: 'Deep inheritance tightly couples subclasses to parent implementation details. Composing small focused helper objects makes behavior swappable at runtime.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Giving identical definitions for Encapsulation and Abstraction.',
          reason: 'Encapsulation is data hiding/bundling implementation; Abstraction is hiding complexity via high-level interfaces.',
          fix: 'Contrast "protecting internal state" (Encapsulation) with "exposing essential contract" (Abstraction).',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Method overriding in a subclass is an example of which type of polymorphism?',
        options: [
          { key: 'A', text: 'Compile-time polymorphism' },
          { key: 'B', text: 'Runtime (dynamic) polymorphism' },
          { key: 'C', text: 'Static binding' },
          { key: 'D', text: 'Operator overloading' },
        ],
        correctAnswers: ['B'],
        explanation: 'Method overriding resolves which class implementation runs based on the actual object type at runtime.',
        commonMistakes: ['Confusing method overloading (compile-time) with overriding (runtime).'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Easy',
        prompt: 'Explain the difference between Abstraction and Encapsulation, and Overloading vs Overriding.',
        sampleAnswer:
          'Encapsulation bundles state and methods and restricts direct access to internal fields (via private modifiers), whereas Abstraction hides implementation details behind a simplified interface. Overloading defines multiple methods with the same name and different parameter lists (compile-time); Overriding redefines an inherited parent method in a subclass with the same signature (runtime dynamic dispatch).',
        keyPoints: ['Encapsulation = data protection', 'Abstraction = interface design', 'Overloading vs Overriding binding time'],
        commonMistakes: ['Saying JavaScript supports traditional signature-based overloading directly.'],
      },
    ],
  },
  {
    subjectSlug: 'oop',
    title: 'SOLID Design Principles',
    slug: 'oop-solid-principles',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Write maintainable, testable backend and frontend modules using SRP, OCP, LSP, ISP, and Dependency Inversion.',
    tags: ['SOLID', 'SRP', 'OCP', 'LSP', 'ISP', 'DIP', 'clean architecture'],
    content: {
      explanation: `**SOLID** keeps growing codebases modular:
- **S — Single Responsibility Principle (SRP):** A class/module should have one reason to change (e.g., separate Express controllers, services, and email utilities).
- **O — Open/Closed Principle (OCP):** Open for extension, closed for modification (add new interview categories or payment adapters without rewriting core switch statements).
- **L — Liskov Substitution Principle (LSP):** Subtypes must be substitutable for their base types without breaking expectations.
- **I — Interface Segregation Principle (ISP):** Prefer small, focused interfaces over one bloated "god" interface.
- **D — Dependency Inversion Principle (DIP):** High-level business logic should depend on abstractions, not concrete low-level drivers.`,
      realWorldExamples: [
        {
          title: 'Applying SRP & DIP in Backend Services',
          scenario:
            'Instead of mixing HTTP parsing, Mongoose queries, and SMTP calls inside one controller, `authController` delegates mail to `emailService` and DB logic cleanly.',
          takeaway: 'SOLID principles apply directly to modular Express + React JavaScript architectures.',
        },
      ],
      codeSnippets: [
        {
          title: 'Open/Closed Strategy Map vs Giant If/Else',
          language: 'javascript',
          code: `const scorers = {
  single: (sel, ans) => sel[0] === ans[0],
  multiple: (sel, ans) =>
    sel.length === ans.length && [...sel].sort().every((v, i) => v === [...ans].sort()[i]),
};

export function gradeQuestion(format, selected, correct) {
  const fn = scorers[format];
  if (!fn) throw new Error(\`Unsupported format: \${format}\`);
  return fn(selected, correct);
}`,
          explanation: 'Adding a new question format only registers a new scorer entry without modifying `gradeQuestion`.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'How does the classic `Square extends Rectangle` example violate Liskov Substitution Principle (LSP)?',
          hint: 'Consider calling `rect.setWidth(5); rect.setHeight(4)` and asserting `area === 20`.',
          solution: 'If `Square` overrides `setWidth` to also set height, setting width=5 then height=4 yields area 16 instead of 20, violating caller expectations for `Rectangle`.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Interpreting SRP as "a file can only contain one function".',
          reason: 'SRP means one cohesive actor/responsibility—not splitting tiny related helpers unnecessarily.',
          fix: 'Group functions that change for the same business reason together.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Which SOLID principle states that high-level business modules should depend on abstractions rather than concrete low-level implementations?',
        options: [
          { key: 'A', text: 'Single Responsibility Principle' },
          { key: 'B', text: 'Open/Closed Principle' },
          { key: 'C', text: 'Interface Segregation Principle' },
          { key: 'D', text: 'Dependency Inversion Principle' },
        ],
        correctAnswers: ['D'],
        explanation: 'Dependency Inversion (DIP) decouples business logic from concrete infrastructure like specific databases or LLM vendors.',
        commonMistakes: ['Confusing Dependency Inversion with Dependency Injection (the pattern used to achieve DIP).'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Give a concrete full-stack example of Single Responsibility Principle and Dependency Inversion Principle.',
        sampleAnswer:
          'Under SRP, an Express route controller only handles HTTP request/response mapping while a service module handles business rules and a model handles persistence. Under DIP, an `InterviewService` calls an abstract `aiProvider.generateQuestion()` interface rather than hardcoding OpenAI SDK calls inside business logic, making it trivial to swap LLM providers or inject a mock in unit tests.',
        keyPoints: ['Controller vs Service separation (SRP)', 'Abstract provider interface (DIP)'],
        commonMistakes: ['Confusing DIP with simply importing modules cleanly.'],
      },
    ],
  },
];
