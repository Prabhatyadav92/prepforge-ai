import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import User from '../models/User.js';

/**
 * Comprehensive Interview Q&A + MCQ bank covering MERN Stack & CS Fundamentals.
 * Format: [topicSlug, type, difficulty, prompt, answerOrOptions, keyPointsOrExplanation, commonMistakes]
 */
const INTERVIEW_QA_SPECS = [
  // ================= JAVASCRIPT =================
  ['js-scope-hoisting', 'Interview', 'Easy', 'What is the Temporal Dead Zone (TDZ) in JavaScript and why does it exist?',
    'The TDZ is the period between entering a block scope and the execution of a `let` or `const` declaration. Although the binding is hoisted during creation, reading or assigning it before initialization throws a `ReferenceError`, catching bugs where variables are used prematurely.',
    ['Block-scoped hoisting without initialization', 'Throws ReferenceError instead of undefined', 'Catches use-before-declaration bugs'],
    ['Saying `let` and `const` are not hoisted']],
  ['js-scope-hoisting', 'Interview', 'Medium', 'Explain lexical scoping vs dynamic scoping. Which one does JavaScript use?',
    'JavaScript uses lexical (static) scoping: a function’s outer scope is determined by where it is physically written in source code, not where it is called from. Only `this` behaves dynamically (except in arrow functions, which are lexically bound).',
    ['Static author-time scope chain', 'Contrast with `this` call-site binding'],
    ['Confusing scope chain resolution with `this` resolution']],
  ['js-scope-hoisting', 'Interview', 'Medium', 'Why does `const arr = [1, 2]; arr.push(3);` work without throwing an error?',
    '`const` makes the variable binding immutable (you cannot reassign `arr = []`), not the underlying array or object contents. To prevent mutation of properties/elements, use `Object.freeze()` or immutable copies.',
    ['Immutable reference vs mutable heap value', 'Object.freeze() for shallow immutability'],
    ['Assuming `const` guarantees deep immutability']],
  ['js-closures-this', 'Interview', 'Medium', 'How do `call`, `apply`, and `bind` differ in JavaScript?',
    '`call` and `apply` invoke the function immediately with an explicit `this` context (`call` takes comma-separated args; `apply` takes an args array). `bind` returns a brand-new function permanently bound to the specified `this` (and optional preset args) without invoking it immediately.',
    ['Immediate invocation vs returning bound function', 'Comma args vs array args'],
    ['Forgetting `.bind()` cannot re-bind an arrow function']],
  ['js-closures-this', 'Interview', 'Hard', 'Can closures cause memory leaks? Give a real-world example.',
    'Yes. If a closure attached to a long-lived listener, timer, or DOM element references a large outer object, garbage collection cannot reclaim that object even if only one tiny property is needed. Cleaning up event listeners and nullifying large references prevents retention.',
    ['Lexical environment retention', 'Long-lived event listeners / timers', 'Cleanup on unmount'],
    ['Claiming JS garbage collector frees all outer variables immediately']],
  ['js-closures-this', 'Interview', 'Medium', 'What happens inside the `new` keyword when invoking a constructor function?',
    '1) Creates a new empty plain object. 2) Sets its `[[Prototype]]` to `Constructor.prototype`. 3) Calls `Constructor` with `this` bound to the new object. 4) Returns `this` unless the constructor explicitly returns another non-null object.',
    ['Object creation', 'Prototype linking', 'Constructor `this` binding', 'Return value rule'],
    ['Forgetting step 4 when a constructor returns a custom object']],
  ['js-async-event-loop', 'Interview', 'Medium', 'What is the difference between Microtasks and Macrotasks in the browser Event Loop?',
    'After each macrotask (script, `setTimeout`, `setInterval`, DOM event) finishes and the call stack empties, the Event Loop drains the entire Microtask Queue (`Promise.then/catch/finally`, `queueMicrotask`, `MutationObserver`) before moving to the next macrotask or browser repaint.',
    ['Drain-all microtasks vs one macrotask per tick', 'Starvation risk from recursive microtasks'],
    ['Thinking `setTimeout(fn, 0)` runs before resolved Promises']],
  ['js-async-event-loop', 'Interview', 'Medium', 'How do `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any` differ?',
    '`Promise.all` resolves when all fulfill (fails fast on first rejection). `Promise.allSettled` waits for every promise and reports `{status, value|reason}`. `Promise.race` settles with the very first promise to resolve or reject. `Promise.any` resolves with the first fulfillment and rejects with `AggregateError` only if all reject.',
    ['Fail-fast vs wait-all', 'First settled vs first fulfilled'],
    ['Confusing `Promise.race` with `Promise.any`']],
  ['js-async-event-loop', 'Interview', 'Easy', 'How do you handle errors cleanly in `async/await` vs Promise chains?',
    'Wrap `await` calls in `try { ... } catch (err) { ... } finally { ... }`, or attach `.catch()` on Promise chains. For parallel `Promise.all`, catching inside individual promises or using `Promise.allSettled` avoids losing partial results.',
    ['try/catch/finally', 'Unhandled rejection avoidance'],
    ['Using `try/catch` around non-awaited async calls']],
  ['js-prototypes-hof-es6', 'Interview', 'Medium', 'What is the difference between shallow copy and deep copy in JavaScript?',
    'A shallow copy (`{ ...obj }`, `Object.assign`, `arr.slice()`) duplicates only top-level properties, so nested objects remain shared references. A deep copy (`structuredClone(obj)`) recursively duplicates nested structures so mutations never leak back.',
    ['Nested reference sharing vs full isolation', 'structuredClone() modern native API'],
    ['Using `JSON.parse(JSON.stringify())` without noting it drops `Date`, `Map`, `Set`, and `undefined`']],
  ['js-prototypes-hof-es6', 'Interview', 'Easy', 'Compare `map`, `filter`, `reduce`, and `forEach`.',
    '`map` transforms each item into a new same-length array; `filter` keeps items passing a predicate in a new array; `reduce` folds an array into a single accumulated value; `forEach` returns `undefined` and is purely for side effects.',
    ['Return values & immutability', 'Side effects vs pure transformations'],
    ['Expecting `forEach` to break early on `return` or support `await` sequentially']],
  ['js-prototypes-hof-es6', 'Interview', 'Medium', 'What is Currying in JavaScript and where is it useful?',
    'Currying transforms a function `f(a, b, c)` into chained unary calls `f(a)(b)(c)` using closures. It enables partial application, reusable middleware/validator factories, and clean functional composition.',
    ['Closure-based partial application', 'Reusable parameterized handlers'],
    ['Confusing currying with basic higher-order callbacks']],
  ['js-debounce-throttle', 'Interview', 'Medium', 'What are real-world use cases for Debouncing vs Throttling?',
    'Debounce search-box API autocomplete, window-resize recalculations, and auto-save drafts (wait until user stops). Throttle scroll-progress tracking, mousemove telemetry, and button double-submit protection (enforce steady max cadence).',
    ['Trailing inactivity wait vs fixed rate cap'],
    ['Using debounce on infinite scroll when progress should fire periodically while scrolling']],

  // ================= REACT.JS =================
  ['react-components-hooks', 'Interview', 'Easy', 'Compare Controlled vs Uncontrolled components in React.',
    'Controlled components store form input value in React state (`value` + `onChange`), giving instant validation and single-source-of-truth control. Uncontrolled components let the DOM hold the value and read it via `useRef` on submit.',
    ['React state vs DOM ref source of truth', 'Instant validation trade-off'],
    ['Mixing `value` and `defaultValue` on the same `<input>`']],
  ['react-components-hooks', 'Interview', 'Medium', 'Why does React batch state updates and why is `setCount(prev => prev + 1)` safer?',
    'React 18 automatically batches multiple state updates across events, promises, and timers into one re-render. Functional updates `prev => prev + 1` always read the latest queued state instead of a stale render closure value.',
    ['Automatic batching in React 18', 'Stale closure prevention'],
    ['Reading `count` immediately on the line after `setCount(count + 1)`']],
  ['react-components-hooks', 'Interview', 'Medium', 'Explain the Rules of Hooks and why hooks cannot be called conditionally.',
    'Hooks must only be called at the top level of React function components or custom hooks—never inside loops, conditions, or nested functions—because React identifies each hook’s state slot by its deterministic call order across renders.',
    ['Call-order linked-list slots', 'Top-level deterministic execution'],
    ['Saying hooks fail conditionally because of ES6 syntax instead of call-order indexing']],
  ['react-reconciliation-optimization', 'Interview', 'Medium', 'What is React Fiber and how does Reconciliation work?',
    'Fiber is React’s incremental reconciliation architecture that breaks rendering work into interruptible units, prioritizing urgent user interactions over background updates. During reconciliation, React diffs Virtual DOM trees by element type and list `key`s to compute minimal DOM mutations.',
    ['Interruptible rendering units', 'Element type & `key` heuristics'],
    ['Thinking Virtual DOM is faster than raw DOM (it trades raw speed for declarative correctness & minimal diffs)']],
  ['react-reconciliation-optimization', 'Interview', 'Medium', 'How do `React.memo`, `useMemo`, and `useCallback` work together?',
    '`React.memo` prevents a child component from re-rendering if its props stay shallowly equal. Passing inline objects or callbacks breaks `React.memo` because new references are created every parent render—`useMemo` stabilizes object/array props and `useCallback` stabilizes function props.',
    ['Referential equality preservation', 'Parent-child re-render optimization'],
    ['Using `useCallback` without memoizing the receiving child component']],
  ['react-reconciliation-optimization', 'Interview', 'Easy', 'How do Code Splitting and `React.lazy` improve React performance?',
    '`React.lazy(() => import("./Page"))` paired with `<Suspense>` splits large feature bundles (like Monaco Editor or Admin charts) into separate chunks loaded on demand, shrinking initial bundle size and speeding up First Contentful Paint.',
    ['Dynamic `import()` chunks', 'Suspense fallback', 'Reduced initial JS parse time'],
    ['Forgetting `<Suspense>` boundary around lazy routes']],
  ['react-router-redux-api', 'Interview', 'Medium', 'Explain how Redux Toolkit data flow works from UI click to state update.',
    'A component dispatches an action or `createAsyncThunk` -> middleware handles async API calls and dispatches `pending`/`fulfilled`/`rejected` -> pure reducer slices update immutable state via Immer -> subscribed `useSelector` components re-render.',
    ['Unidirectional dispatch -> middleware -> reducer -> selector'],
    ['Mutating state outside `createSlice` reducers']],
  ['react-router-redux-api', 'Interview', 'Easy', 'What are Error Boundaries in React and what errors do they NOT catch?',
    'Error Boundaries are class components implementing `getDerivedStateFromError` / `componentDidCatch` to render fallback UI on render/lifecycle crashes. They do NOT catch errors inside event handlers, async `setTimeout`/Promises, or server-side rendering.',
    ['Catches render/lifecycle tree crashes', 'Does not catch event handlers or async callbacks'],
    ['Assuming Error Boundaries catch `onClick` promise rejections']],

  // ================= NODE.JS =================
  ['node-architecture-event-loop', 'Interview', 'Medium', 'Compare `process.nextTick()` vs `setImmediate()` vs `setTimeout(..., 0)` in Node.js.',
    '`process.nextTick()` runs immediately after the current JS operation before the event loop continues (even before Promises). `setImmediate()` runs in the Check phase right after I/O Poll. `setTimeout(fn, 0)` runs in the Timers phase after >=1ms; inside an I/O callback `setImmediate` reliably runs before `setTimeout(..., 0)`.',
    ['nextTick microtask priority', 'Check phase vs Timers phase', 'I/O Poll ordering'],
    ['Calling `process.nextTick` recursively and starving I/O']],
  ['node-architecture-event-loop', 'Interview', 'Medium', 'Compare `cluster` module vs `worker_threads` in Node.js.',
    '`cluster` forks multiple independent Node OS processes sharing a server port to scale HTTP handling across CPU cores (isolated memory). `worker_threads` spawns lightweight threads within one process that can share `SharedArrayBuffer` memory—ideal for CPU-intensive computations.',
    ['Multi-process scaling vs multi-thread CPU offloading', 'Isolated heaps vs SharedArrayBuffer'],
    ['Using `cluster` to speed up a single blocking synchronous request']],
  ['node-streams-esm-performance', 'Interview', 'Easy', 'What is a Buffer in Node.js and why does it live outside V8 heap?',
    'A `Buffer` is a fixed-size chunk of raw binary memory allocated outside V8’s garbage-collected JS heap, enabling fast zero-copy TCP socket, file stream, and cryptographic operations without UTF-16 string conversion overhead.',
    ['Raw binary memory outside V8 heap', 'Streams & TCP I/O efficiency'],
    ['Calling `.toString()` on partial multi-byte UTF-8 chunks without a `StringDecoder`']],
  ['node-streams-esm-performance', 'Interview', 'Medium', 'How do you handle `unhandledRejection` and `uncaughtException` gracefully in Node.js?',
    'Log the error with structured telemetry, stop accepting new HTTP connections (`server.close()`), drain in-flight requests cleanly within a timeout, close DB connections, and exit (`process.exit(1)`) so the process manager (Docker/PM2/K8s) restarts a clean process.',
    ['Graceful shutdown drain', 'Never continue running blindly after uncaughtException'],
    ['Ignoring `unhandledRejection` or catching `uncaughtException` without restarting']],

  // ================= EXPRESS.JS =================
  ['express-routing-middleware', 'Interview', 'Easy', 'Explain the difference between `app.use()` and `app.get()`/`router.get()` in Express.',
    '`app.use(path, mw)` matches any HTTP method whose URL begins with the prefix `path` (great for mounting routers and global middleware). `app.get(path, handler)` matches only `GET` requests matching the exact route pattern.',
    ['Prefix + all methods vs exact route + HTTP method'],
    ['Assuming `app.use("/users", fn)` only matches `/users` and not `/users/123`']],
  ['express-routing-middleware', 'Interview', 'Medium', 'What happens if you call `next("route")` vs `next(err)` in Express?',
    'Calling `next()` advances to the next middleware in the stack; `next("route")` skips remaining middleware callbacks on the current route; `next(err)` jumps directly to the 4-argument `(err, req, res, next)` error-handling middleware.',
    ['Normal stack vs skip-route vs error-jump'],
    ['Passing a string like `next("error")` by mistake and triggering error middleware']],
  ['express-jwt-security-validation', 'Interview', 'Medium', 'How do Access Tokens and Refresh Tokens work together in production JWT auth?',
    'Issue a short-lived Access Token (e.g., 15 min) for stateless API authorization and a long-lived Refresh Token (stored hashed in DB/Redis inside an `HttpOnly`, `Secure`, `SameSite` cookie) to mint new access tokens and enable instant session revocation on logout or compromise.',
    ['Short TTL access token + revocable HttpOnly refresh token', 'Rotation & reuse detection'],
    ['Giving access tokens a 30-day expiry with no revocation mechanism']],
  ['express-jwt-security-validation', 'Interview', 'Medium', 'What is CORS and why does a browser send a Preflight `OPTIONS` request?',
    'CORS is a browser security policy restricting cross-origin scripts unless the server returns `Access-Control-Allow-Origin`. For non-simple requests (e.g., `Content-Type: application/json` or `Authorization` headers), the browser sends an `OPTIONS` preflight check first to verify allowed methods and headers.',
    ['Browser-enforced Same-Origin relaxation', 'Preflight OPTIONS on custom headers/methods'],
    ['Thinking Postman or curl enforces CORS (only browsers enforce it)']],

  // ================= MONGODB =================
  ['mongodb-schema-mongoose', 'Interview', 'Medium', 'Compare SQL (Relational) vs NoSQL (MongoDB) and when to pick each.',
    'SQL databases (PostgreSQL/MySQL) enforce rigid schemas, normalized joins, and strong multi-table ACID transactions—ideal for ledgers, ERP, and heavily relational data. MongoDB stores flexible JSON-like BSON documents, scales horizontally via sharding, and excels when hierarchical data is read together.',
    ['Schema rigidity vs flexibility', 'Joins vs document locality', 'Horizontal sharding'],
    ['Saying MongoDB has no transactions (it supports multi-doc ACID on replica sets since v4.0)']],
  ['mongodb-schema-mongoose', 'Interview', 'Medium', 'What is the difference between Mongoose `.populate()` and MongoDB `$lookup`?',
    '`.populate()` is a Mongoose application-level convenience that executes separate `find({ _id: { $in: ids } })` queries and stitches results in Node memory. `$lookup` performs a left outer join inside the MongoDB server aggregation pipeline in one round trip.',
    ['Multiple client queries vs single server-side aggregation join'],
    ['Thinking `.populate()` executes a single database JOIN']],
  ['mongodb-indexing-aggregation-transactions', 'Interview', 'Medium', 'What is a TTL Index and a Covered Query in MongoDB?',
    'A TTL (Time-To-Live) index automatically deletes documents after a specified number of seconds (great for OTPs, sessions, or temp logs). A Covered Query is satisfied completely from an index without fetching underlying documents (`totalDocsExamined === 0`).',
    ['Automatic background expiry', 'Zero-document-fetch index satisfaction'],
    ['Forgetting to exclude `_id` in projection when trying to achieve a covered query']],
  ['mongodb-indexing-aggregation-transactions', 'Interview', 'Hard', 'How do `$unwind`, `$group`, and `$facet` work in MongoDB Aggregation?',
    '`$unwind` deconstructs an array field into one document per array element. `$group` aggregates documents by `_id` using accumulators (`$sum`, `$avg`, `$push`). `$facet` runs multiple parallel sub-pipelines on the same input stage (e.g., fetching paginated items AND total count in one DB call).',
    ['Array flattening', 'Grouping accumulators', 'Multi-branch `$facet`'],
    ['Running `$unwind` before `$match` and exploding document count unnecessarily']],

  // ================= DBMS =================
  ['dbms-keys-normalization', 'Interview', 'Easy', 'Compare Primary Key, Candidate Key, Super Key, Foreign Key, and Surrogate Key.',
    'A Super Key uniquely identifies a row; a Candidate Key is a minimal Super Key; one Candidate Key is chosen as the Primary Key (`NOT NULL`, unique). A Foreign Key references another table’s Primary/Unique key. A Surrogate Key is an artificial ID (like UUID or auto-increment) with no business meaning.',
    ['Minimality of Candidate Key', 'Referential integrity via Foreign Key'],
    ['Allowing `NULL` in a Primary Key']],
  ['dbms-keys-normalization', 'Interview', 'Medium', 'What are Insertion, Update, and Deletion Anomalies? How does normalization solve them?',
    'In unnormalized tables (e.g., mixing Student + Department data in one row): Insertion anomaly prevents adding a department without a student; Update anomaly forces updating department head across 100 rows; Deletion anomaly loses department info when its last student graduates. Decomposing into 3NF/BCNF eliminates these.',
    ['Insert / Update / Delete anomalies', 'Functional dependency decomposition'],
    ['Defining normalization without explaining the anomalies it prevents']],
  ['dbms-acid-joins-indexing', 'Interview', 'Medium', 'Compare B-Tree vs B+ Tree indexes in DBMS.',
    'In a B-Tree, data pointers are stored in both internal and leaf nodes. In a B+ Tree, all data/record pointers reside exclusively in leaf nodes, which are linked sequentially—giving higher internal node fan-out (shallower tree height) and super-fast range scans (`BETWEEN`, `ORDER BY`).',
    ['Leaf-only data pointers', 'Linked leaf sequential scan', 'Higher branching factor'],
    ['Claiming B-Trees are faster than B+ Trees for SQL range queries']],
  ['dbms-acid-joins-indexing', 'Interview', 'Medium', 'Compare Clustered vs Non-Clustered Indexes.',
    'A Clustered Index dictates the physical storage order of table rows on disk (so a table can have at most ONE clustered index, typically the Primary Key). A Non-Clustered Index is a separate sorted structure holding key values + pointers/PKs back to the table rows (a table can have many).',
    ['Physical row ordering (max 1) vs separate pointer lookup (many)'],
    ['Thinking a table can have multiple clustered indexes']],
  ['dbms-acid-joins-indexing', 'Interview', 'Medium', 'Compare `DELETE`, `TRUNCATE`, and `DROP` in SQL.',
    '`DELETE` is DML: removes filtered rows row-by-row with `WHERE`, logs each deletion, fires triggers, and can be rolled back. `TRUNCATE` is DDL: deallocates all table pages fast while keeping table schema. `DROP` is DDL: destroys both data and table definition.',
    ['DML vs DDL', 'WHERE clause & trigger support', 'Speed & rollback behavior'],
    ['Using `DELETE FROM table` without `WHERE` on massive tables instead of `TRUNCATE`']],
  ['dbms-acid-joins-indexing', 'Interview', 'Hard', 'Compare `RANK()`, `DENSE_RANK()`, and `ROW_NUMBER()` SQL window functions.',
    'On tied values `[100, 100, 90]`: `ROW_NUMBER()` assigns `[1, 2, 3]`; `RANK()` assigns `[1, 1, 3]` (leaves gap); `DENSE_RANK()` assigns `[1, 1, 2]` (no gap). `DENSE_RANK()` is the cleanest way to find the Nth highest salary.',
    ['Tie handling with/without gaps', 'Top-N / Nth highest queries'],
    ['Confusing `RANK` and `DENSE_RANK` on ties']],

  // ================= OPERATING SYSTEMS =================
  ['os-processes-scheduling-sync', 'Interview', 'Easy', 'What happens during a Context Switch and why is switching threads cheaper than processes?',
    'During a context switch, the OS saves the current CPU registers, program counter, and stack pointer into the PCB/TCB and loads the next one. Switching threads within the same process keeps the same virtual memory page tables and TLB entries intact, avoiding expensive TLB flushes.',
    ['PCB/TCB register state save/restore', 'Shared address space preserves TLB'],
    ['Ignoring TLB flush cost in process switching']],
  ['os-processes-scheduling-sync', 'Interview', 'Medium', 'Explain Starvation vs Deadlock and how Aging solves starvation.',
    'In a Deadlock, processes block forever waiting on cyclic resources and make zero progress. In Starvation, a low-priority process is indefinitely postponed because higher-priority jobs keep arriving (e.g., SJF/Priority scheduling). Aging gradually increases a waiting process’s priority over time.',
    ['Cyclic block vs indefinite priority postponement', 'Aging counter'],
    ['Using Starvation and Deadlock interchangeably']],
  ['os-processes-scheduling-sync', 'Interview', 'Hard', 'What is Priority Inversion and how do Mutexes solve it?',
    'Priority Inversion occurs when a high-priority thread waits on a mutex held by a low-priority thread, while medium-priority threads keep preempting the low-priority thread. Priority Inheritance temporarily boosts the mutex holder’s priority to the highest waiting thread.',
    ['Low-priority lock holder preempted by medium thread', 'Priority inheritance'],
    ['Assuming semaphores automatically support priority inheritance']],
  ['os-memory-paging-virtual', 'Interview', 'Medium', 'What is Belady’s Anomaly and which page replacement algorithms are immune to it?',
    'Belady’s Anomaly is the counterintuitive case where allocating MORE physical RAM frames causes MORE page faults—it occurs in FIFO replacement. Stack-based algorithms like **LRU** and **Optimal** satisfy the inclusion property and are completely immune to Belady’s Anomaly.',
    ['More frames -> more faults in FIFO', 'LRU & Optimal immunity'],
    ['Saying LRU suffers from Belady’s Anomaly']],
  ['os-memory-paging-virtual', 'Interview', 'Easy', 'Compare Internal Fragmentation vs External Fragmentation.',
    'Internal fragmentation is wasted space *inside* an allocated fixed block/page (e.g., allocating 4KB page for 2.1KB needs). External fragmentation is wasted free memory scattered *between* variable-sized allocations so total free RAM is sufficient yet non-contiguous.',
    ['Inside fixed block vs between variable blocks', 'Paging vs Contiguous/Segmentation'],
    ['Swapping internal and external fragmentation definitions']],

  // ================= COMPUTER NETWORKS =================
  ['cn-osi-tcp-udp-dns', 'Interview', 'Medium', 'Explain TCP Flow Control vs Congestion Control.',
    'Flow Control prevents a fast sender from overwhelming a slow *receiver* using the receiver’s advertised window (`rwnd`). Congestion Control prevents overwhelming the *network routers* using `cwnd` (Slow Start, Congestion Avoidance, Fast Retransmit/Recovery). Effective send window is `min(rwnd, cwnd)`.',
    ['Receiver protection (rwnd) vs network protection (cwnd)'],
    ['Treating flow control and congestion control as the same mechanism']],
  ['cn-osi-tcp-udp-dns', 'Interview', 'Medium', 'Why does TCP use a 4-way termination handshake (`FIN-ACK`) and what is `TIME_WAIT`?',
    'TCP is full-duplex, so each side closes its write half independently (`FIN` -> `ACK`, then other side `FIN` -> `ACK`). The initiator enters `TIME_WAIT` (2×MSL) so delayed duplicate packets expire from the network and its final `ACK` can be retransmitted if lost.',
    ['Independent full-duplex close', 'TIME_WAIT 2*MSL purpose'],
    ['Thinking 3-way teardown works cleanly for full-duplex streams']],
  ['cn-osi-tcp-udp-dns', 'Interview', 'Easy', 'What is Subnetting / CIDR notation (e.g., `192.168.1.0/24`)?',
    'CIDR `/24` means the top 24 bits identify the network prefix and the remaining `32 - 24 = 8` bits identify hosts, yielding `2^8 - 2 = 254` usable host IPs (excluding network and broadcast addresses).',
    ['Network bits vs host bits', '`2^h - 2` usable hosts'],
    ['Forgetting to subtract network and broadcast addresses']],
  ['cn-http-tls-websockets', 'Interview', 'Medium', 'Compare HTTP/1.1, HTTP/2, and HTTP/3 (QUIC).',
    'HTTP/1.1 uses text headers and suffers head-of-line blocking per TCP connection. HTTP/2 adds binary framing, HPACK header compression, and stream multiplexing over one TCP connection (still suffers TCP-level HOL blocking on packet loss). HTTP/3 runs over **QUIC (UDP)** with independent streams and built-in TLS 1.3.',
    ['Multiplexing & HPACK in HTTP/2', 'QUIC over UDP eliminates TCP HOL blocking in HTTP/3'],
    ['Thinking HTTP/2 completely eliminates TCP packet-loss head-of-line blocking']],
  ['cn-http-tls-websockets', 'Interview', 'Easy', 'List the most common HTTP Status Codes (`2xx`, `3xx`, `4xx`, `5xx`) used in REST APIs.',
    '`200 OK`, `201 Created`, `204 No Content`; `301 Moved Permanently`, `304 Not Modified`; `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests`; `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`.',
    ['Accurate semantic mapping for client vs server errors'],
    ['Returning 200 OK with `{ error: ... }` or 500 on invalid client input']],

  // ================= OOP =================
  ['oop-pillars-polymorphism', 'Interview', 'Medium', 'What is the Diamond Problem in Multiple Inheritance and how do Java/C++ solve it?',
    'When classes B and C both inherit from A, and D inherits from both B and C, calling an inherited method on D becomes ambiguous. Java avoids it for classes (single class inheritance + default-method conflict rules on interfaces); C++ solves it using `virtual` base-class inheritance.',
    ['Ambiguity in shared grandparent state/methods', 'Interfaces / virtual inheritance'],
    ['Confusing multi-level inheritance (A->B->C) with multiple inheritance']],
  ['oop-pillars-polymorphism', 'Interview', 'Easy', 'Compare an Abstract Class vs an Interface.',
    'An Interface defines a pure behavioral contract (a class can implement many interfaces—ideal for capabilities like `Serializable`). An Abstract Class can share state (fields), constructors, and partial concrete implementations among tightly related subclasses (single inheritance).',
    ['Contract capability vs shared base state/partial implementation'],
    ['Saying interfaces can never have default methods (modern Java/C# allow default methods)']],
  ['oop-solid-principles', 'Interview', 'Medium', 'Explain all 5 SOLID principles in 1 sentence each.',
    'S: One class/module should have one reason to change. O: Open for extension, closed for modification. L: Subtypes must honor base type contracts without surprises. I: Prefer small focused interfaces over bloated ones. D: High-level modules should depend on abstractions, not concrete implementations.',
    ['Concise, accurate definitions of S-O-L-I-D'],
    ['Confusing Interface Segregation (ISP) with Single Responsibility (SRP)']],
];

const EXTRA_MCQS = [
  ['js-scope-hoisting', 'MCQ', 'Medium', 'What will `console.log(a); var a = 5;` output?',
    [{ key: 'A', text: '5' }, { key: 'B', text: 'undefined' }, { key: 'C', text: 'ReferenceError' }, { key: 'D', text: 'null' }],
    ['B'], '`var` declarations are hoisted and initialized to `undefined` before execution reaches assignment.'],
  ['js-closures-this', 'MCQ', 'Medium', 'Which call returns a NEW function without invoking it right away?',
    [{ key: 'A', text: 'fn.call(obj)' }, { key: 'B', text: 'fn.apply(obj, args)' }, { key: 'C', text: 'fn.bind(obj)' }, { key: 'D', text: 'new fn()' }],
    ['C'], '`.bind()` returns a bound function wrapper for later execution.'],
  ['react-reconciliation-optimization', 'MCQ', 'Medium', 'Which React lifecycle/hook mechanism catches rendering crashes in descendant components?',
    [{ key: 'A', text: 'useEffect cleanup' }, { key: 'B', text: 'Error Boundary (getDerivedStateFromError / componentDidCatch)' }, { key: 'C', text: 'useRef' }, { key: 'D', text: 'React.memo' }],
    ['B'], 'Error Boundaries catch synchronous render and lifecycle errors in child component trees.'],
  ['node-architecture-event-loop', 'MCQ', 'Medium', 'Which Node.js module lets you offload CPU-heavy computation onto threads sharing memory inside the same process?',
    [{ key: 'A', text: 'cluster' }, { key: 'B', text: 'worker_threads' }, { key: 'C', text: 'events' }, { key: 'D', text: 'stream' }],
    ['B'], '`worker_threads` run JS in parallel threads within one process and support `SharedArrayBuffer`.'],
  ['mongodb-indexing-aggregation-transactions', 'MCQ', 'Medium', 'Which MongoDB aggregation stage runs multiple sub-pipelines in parallel on the same input documents?',
    [{ key: 'A', text: '$unwind' }, { key: 'B', text: '$facet' }, { key: 'C', text: '$replaceRoot' }, { key: 'D', text: '$out' }],
    ['B'], '`$facet` enables multi-faceted aggregations (e.g., paginated data + total count in one query).'],
  ['dbms-acid-joins-indexing', 'MCQ', 'Medium', 'Which SQL command removes all rows quickly by deallocating pages while keeping the table schema?',
    [{ key: 'A', text: 'DELETE' }, { key: 'B', text: 'TRUNCATE' }, { key: 'C', text: 'DROP' }, { key: 'D', text: 'ALTER' }],
    ['B'], '`TRUNCATE` removes all rows via DDL page deallocation without firing row-level delete triggers.'],
  ['os-memory-paging-virtual', 'MCQ', 'Medium', 'Which page replacement algorithm can suffer from Belady’s Anomaly?',
    [{ key: 'A', text: 'LRU' }, { key: 'B', text: 'Optimal' }, { key: 'C', text: 'FIFO' }, { key: 'D', text: 'MRU stack' }],
    ['C'], 'FIFO does not satisfy the stack inclusion property and can incur more page faults when frames increase.'],
  ['cn-http-tls-websockets', 'MCQ', 'Medium', 'HTTP/3 uses which underlying transport protocol to eliminate TCP head-of-line blocking?',
    [{ key: 'A', text: 'QUIC (over UDP)' }, { key: 'B', text: 'SCTP' }, { key: 'C', text: 'ICMP' }, { key: 'D', text: 'ARP' }],
    ['A'], 'HTTP/3 runs over QUIC on top of UDP with independent multiplexed streams and built-in TLS 1.3.'],
  ['oop-pillars-polymorphism', 'MCQ', 'Easy', 'Multiple classes implementing a shared behavioral contract without inheriting state best demonstrates:',
    [{ key: 'A', text: 'Interface / Abstraction' }, { key: 'B', text: 'Diamond Inheritance' }, { key: 'C', text: 'Operator Overloading' }, { key: 'D', text: 'Destructor chaining' }],
    ['A'], 'Interfaces decouple behavioral contracts from concrete class hierarchies.'],
];

async function seedComprehensiveQA() {
  await connectDB();

  const admin = await User.findOne({ role: 'admin' }).select('_id').lean();
  const topics = await Topic.find({ isPublished: true }).lean();
  const topicMap = new Map(topics.map((t) => [t.slug, t]));

  let upserted = 0;

  for (const [topicSlug, type, difficulty, prompt, sampleAnswer, keyPoints, commonMistakes] of INTERVIEW_QA_SPECS) {
    const topic = topicMap.get(topicSlug);
    if (!topic) continue;

    await Question.findOneAndUpdate(
      { topic: topic._id, prompt },
      {
        $set: {
          type,
          subject: topic.subject,
          topic: topic._id,
          difficulty,
          questionFormat: 'open',
          prompt,
          sampleAnswer,
          keyPoints: keyPoints || [],
          commonMistakes: commonMistakes || [],
          tags: topic.tags || [],
          isPublished: true,
          createdBy: admin?._id,
        },
      },
      { upsert: true, new: true }
    );
    upserted += 1;
  }

  for (const [topicSlug, type, difficulty, prompt, options, correctAnswers, explanation] of EXTRA_MCQS) {
    const topic = topicMap.get(topicSlug);
    if (!topic) continue;

    await Question.findOneAndUpdate(
      { topic: topic._id, prompt },
      {
        $set: {
          type,
          subject: topic.subject,
          topic: topic._id,
          difficulty,
          questionFormat: 'single',
          prompt,
          options,
          correctAnswers,
          explanation,
          tags: topic.tags || [],
          isPublished: true,
          createdBy: admin?._id,
        },
      },
      { upsert: true, new: true }
    );
    upserted += 1;
  }

  const [mcqCount, interviewCount] = await Promise.all([
    Question.countDocuments({ type: 'MCQ', isPublished: true }),
    Question.countDocuments({ type: 'Interview', isPublished: true }),
  ]);

  console.log(
    `Comprehensive Q&A seed complete: upserted ${upserted} questions. Totals -> MCQs: ${mcqCount}, Interview Q&As: ${interviewCount}, Combined: ${mcqCount + interviewCount}`
  );
  await mongoose.disconnect();
}

seedComprehensiveQA().catch(async (err) => {
  console.error('Comprehensive Q&A seed error:', err);
  await mongoose.disconnect();
  process.exit(1);
});
