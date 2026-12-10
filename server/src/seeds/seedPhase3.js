import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import User from '../models/User.js';

const EXTRA_MCQS = [
  // JS
  {
    topicSlug: 'js-scope-hoisting',
    difficulty: 'Easy',
    questionFormat: 'multiple',
    prompt: 'Which statements are TRUE about `let` and `const` in JavaScript? (Select all that apply)',
    options: [
      { key: 'A', text: 'Both are block-scoped' },
      { key: 'B', text: 'Both allow redeclaration in the same scope' },
      { key: 'C', text: 'Both remain in the Temporal Dead Zone until initialized' },
      { key: 'D', text: 'Both attach properties to the global `window` object when declared at top level' },
    ],
    correctAnswers: ['A', 'C'],
    explanation: '`let` and `const` are block-scoped, sit in the TDZ before initialization, disallow same-scope redeclaration, and do not create properties on `window`.',
    commonMistakes: ['Thinking `let` creates properties on `window` like `var`.'],
  },
  {
    topicSlug: 'js-scope-hoisting',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'What is logged by the following snippet?',
    codeSnippet: `console.log(typeof undeclaredVar);\nconsole.log(typeof tdVar);\nlet tdVar = 10;`,
    options: [
      { key: 'A', text: '`undefined` then `undefined`' },
      { key: 'B', text: '`undefined` then `ReferenceError`' },
      { key: 'C', text: '`ReferenceError` on the first line' },
      { key: 'D', text: '`null` then `number`' },
    ],
    correctAnswers: ['B'],
    explanation: '`typeof` is safe on truly undeclared identifiers (returns `"undefined"`), but throws a `ReferenceError` on a `let` variable inside its Temporal Dead Zone.',
    commonMistakes: ['Assuming `typeof` is always safe against `ReferenceError`.'],
  },
  {
    topicSlug: 'js-closures-this',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'What will `fn()` log when invoked as a standalone function in ES6 strict mode?',
    codeSnippet: `const user = {\n  name: 'PrepForge',\n  greet() { return this?.name; }\n};\nconst fn = user.greet;\nconsole.log(fn());`,
    options: [
      { key: 'A', text: `'PrepForge'` },
      { key: 'B', text: '`undefined`' },
      { key: 'C', text: `'window'` },
      { key: 'D', text: 'Throws SyntaxError' },
    ],
    correctAnswers: ['B'],
    explanation: 'Extracting `user.greet` loses its receiver binding, so calling `fn()` in strict mode sets `this` to `undefined`.',
    commonMistakes: ['Assuming `this` is permanently bound to `user` when assigning the method reference.'],
  },
  {
    topicSlug: 'js-closures-this',
    difficulty: 'Hard',
    questionFormat: 'multiple',
    prompt: 'Which methods invoke the function IMMEDIATELY while setting `this`? (Select all that apply)',
    options: [
      { key: 'A', text: 'Function.prototype.call' },
      { key: 'B', text: 'Function.prototype.apply' },
      { key: 'C', text: 'Function.prototype.bind' },
      { key: 'D', text: 'new Fn()' },
    ],
    correctAnswers: ['A', 'B', 'D'],
    explanation: '`.call()` and `.apply()` invoke immediately; `new` constructs immediately; `.bind()` returns a new bound function for later invocation.',
    commonMistakes: ['Thinking `.bind()` executes the function immediately.'],
  },
  {
    topicSlug: 'js-async-event-loop',
    difficulty: 'Hard',
    questionFormat: 'single',
    prompt: 'What is the output order of this async snippet?',
    codeSnippet: `async function run() {\n  console.log('A');\n  await Promise.resolve();\n  console.log('B');\n}\nconsole.log('C');\nrun();\nconsole.log('D');`,
    options: [
      { key: 'A', text: 'C, A, B, D' },
      { key: 'B', text: 'C, A, D, B' },
      { key: 'C', text: 'A, B, C, D' },
      { key: 'D', text: 'C, D, A, B' },
    ],
    correctAnswers: ['B'],
    explanation: 'Synchronous lines print `C`, then `run()` starts synchronously (`A`), suspends at `await` scheduling `B` as a microtask, synchronous `D` prints, then microtask `B` runs.',
    commonMistakes: ['Thinking `async` functions defer even their code *before* the first `await`.'],
  },
  {
    topicSlug: 'js-async-event-loop',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'Which Promise static method resolves with the FIRST fulfilled promise and only rejects if ALL input promises reject?',
    options: [
      { key: 'A', text: 'Promise.race()' },
      { key: 'B', text: 'Promise.all()' },
      { key: 'C', text: 'Promise.any()' },
      { key: 'D', text: 'Promise.allSettled()' },
    ],
    correctAnswers: ['C'],
    explanation: '`Promise.any()` ignores rejections until at least one promise fulfills; `Promise.race()` settles on the very first settlement (even rejection).',
    commonMistakes: ['Confusing `Promise.race` with `Promise.any`.'],
  },
  {
    topicSlug: 'js-prototypes-hof-es6',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'Which array method returns a NEW array containing only elements that pass a predicate callback?',
    options: [
      { key: 'A', text: 'Array.prototype.forEach' },
      { key: 'B', text: 'Array.prototype.filter' },
      { key: 'C', text: 'Array.prototype.splice' },
      { key: 'D', text: 'Array.prototype.find' },
    ],
    correctAnswers: ['B'],
    explanation: '`filter` returns a new array of matching elements; `find` returns only the first matching item; `splice` mutates in place.',
    commonMistakes: ['Confusing `find` (single element) with `filter` (array).'],
  },
  {
    topicSlug: 'js-debounce-throttle',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'In a React search bar with `debounce(fetchResults, 300)`, what happens if the user types 5 characters spaced 100ms apart?',
    options: [
      { key: 'A', text: 'fetchResults fires 5 times' },
      { key: 'B', text: 'fetchResults fires once, 300ms after the 5th character' },
      { key: 'C', text: 'fetchResults fires immediately on character 1 and again on character 5' },
      { key: 'D', text: 'fetchResults never fires' },
    ],
    correctAnswers: ['B'],
    explanation: 'Each keystroke clears the previous 300ms timer, so execution happens once 300ms after typing stops.',
    commonMistakes: ['Expecting leading-edge execution by default in basic debounce.'],
  },

  // React
  {
    topicSlug: 'react-components-hooks',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'Why should you pass an updater function `setCount(c => c + 1)` when incrementing state twice in the same event handler?',
    options: [
      { key: 'A', text: 'It bypasses Virtual DOM diffing' },
      { key: 'B', text: 'State updates are batched and `count` stays stale inside the same render closure' },
      { key: 'C', text: 'React forbids calling `setCount(count + 1)` more than once' },
      { key: 'D', text: 'It mutates `count` synchronously' },
    ],
    correctAnswers: ['B'],
    explanation: 'Functional updates queue against the latest pending state rather than reading the stale `count` snapshot.',
    commonMistakes: ['Assuming `setCount(count + 1)` immediately mutates `count` on the next line.'],
  },
  {
    topicSlug: 'react-components-hooks',
    difficulty: 'Easy',
    questionFormat: 'multiple',
    prompt: 'Which statements about `useEffect` cleanup functions are TRUE? (Select all that apply)',
    options: [
      { key: 'A', text: 'Cleanup runs before the component unmounts' },
      { key: 'B', text: 'Cleanup runs before re-running the effect when dependencies change' },
      { key: 'C', text: 'Cleanup must return a Promise' },
      { key: 'D', text: 'Cleanup is useful for clearing intervals and AbortControllers' },
    ],
    correctAnswers: ['A', 'B', 'D'],
    explanation: 'The `useEffect` callback must return either `undefined` or a synchronous cleanup function (not a Promise).',
    commonMistakes: ['Making the `useEffect` callback itself `async`, which returns a Promise instead of a cleanup function.'],
  },
  {
    topicSlug: 'react-reconciliation-optimization',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'What is the primary difference between `useMemo` and `useCallback`?',
    options: [
      { key: 'A', text: '`useMemo` runs only on mount; `useCallback` runs on every render' },
      { key: 'B', text: '`useMemo` memoizes a computed value; `useCallback` memoizes a function reference' },
      { key: 'C', text: '`useCallback` prevents state updates inside children' },
      { key: 'D', text: 'They are completely unrelated APIs' },
    ],
    correctAnswers: ['B'],
    explanation: '`useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`.',
    commonMistakes: ['Thinking `useCallback` automatically executes `fn` and caches its return value.'],
  },
  {
    topicSlug: 'react-router-redux-api',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'In Redux Toolkit, which helper simplifies writing async API calls with pending, fulfilled, and rejected lifecycle actions?',
    options: [
      { key: 'A', text: 'createSelector' },
      { key: 'B', text: 'createAsyncThunk' },
      { key: 'C', text: 'combineReducers' },
      { key: 'D', text: 'useReducer' },
    ],
    correctAnswers: ['B'],
    explanation: '`createAsyncThunk` automatically dispatches `pending`, `fulfilled`, and `rejected` actions handled in `extraReducers`.',
    commonMistakes: ['Handling async `fetch` inside a synchronous reducer function.'],
  },

  // Node.js
  {
    topicSlug: 'node-architecture-event-loop',
    difficulty: 'Medium',
    questionFormat: 'multiple',
    prompt: 'Which operations in Node.js use the libuv thread pool by default? (Select all that apply)',
    options: [
      { key: 'A', text: 'fs.readFile()' },
      { key: 'B', text: 'crypto.pbkdf2()' },
      { key: 'C', text: 'Incoming HTTP TCP sockets' },
      { key: 'D', text: 'zlib compression' },
    ],
    correctAnswers: ['A', 'B', 'D'],
    explanation: 'Network I/O uses OS kernel async primitives (epoll/kqueue/IOCP), whereas file I/O, heavy `crypto`, `zlib`, and `dns.lookup` use libuv’s thread pool.',
    commonMistakes: ['Assuming HTTP server connections consume one libuv thread per socket.'],
  },
  {
    topicSlug: 'node-architecture-event-loop',
    difficulty: 'Hard',
    questionFormat: 'single',
    prompt: 'In Node.js, what happens if an `EventEmitter` emits an `"error"` event and no listener is attached for `"error"`?',
    options: [
      { key: 'A', text: 'It is silently ignored' },
      { key: 'B', text: 'Node throws the error and crashes the process if uncaught' },
      { key: 'C', text: 'It converts to a resolved Promise' },
      { key: 'D', text: 'It retries emitting 3 times' },
    ],
    correctAnswers: ['B'],
    explanation: 'The `"error"` event is treated specially by `EventEmitter`: emitting it with zero listeners throws an uncaught exception.',
    commonMistakes: ['Forgetting `.on("error", ...)` on custom emitters and streams.'],
  },
  {
    topicSlug: 'node-streams-esm-performance',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'Which statement accurately compares CommonJS (`require`) and ES Modules (`import`) in Node.js?',
    options: [
      { key: 'A', text: 'CommonJS loads synchronously; ESM supports static analysis and top-level `await`' },
      { key: 'B', text: 'ESM cannot import JSON or built-in `fs` modules' },
      { key: 'C', text: 'CommonJS supports tree-shaking better than ESM' },
      { key: 'D', text: 'ESM requires Babel in Node 20+' },
    ],
    correctAnswers: ['A'],
    explanation: 'ESM uses static `import`/`export` bindings enabling tree-shaking and top-level `await`, and is natively supported in modern Node.',
    commonMistakes: ['Thinking `require()` supports static compile-time tree-shaking.'],
  },

  // Express.js
  {
    topicSlug: 'express-routing-middleware',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'What happens in Express if a middleware neither sends a response (`res.json`/`res.send`) nor calls `next()`?',
    options: [
      { key: 'A', text: 'Express automatically returns 200 OK' },
      { key: 'B', text: 'The HTTP request hangs until the client/server times out' },
      { key: 'C', text: 'Express skips to the next route automatically' },
      { key: 'D', text: 'Express returns 204 No Content' },
    ],
    correctAnswers: ['B'],
    explanation: 'Every middleware must terminate the request-response cycle or delegate control via `next()`.',
    commonMistakes: ['Forgetting `return next()` inside conditional auth checks.'],
  },
  {
    topicSlug: 'express-jwt-security-validation',
    difficulty: 'Medium',
    questionFormat: 'multiple',
    prompt: 'Which practices harden an Express REST API against common attacks? (Select all that apply)',
    options: [
      { key: 'A', text: 'Adding security headers with `helmet()`' },
      { key: 'B', text: 'Applying `express-rate-limit` on auth endpoints' },
      { key: 'C', text: 'Passing `req.body` directly into `User.create(req.body)`' },
      { key: 'D', text: 'Validating payloads with `express-validator` or `Joi`' },
    ],
    correctAnswers: ['A', 'B', 'D'],
    explanation: 'Passing raw `req.body` into `User.create` enables mass-assignment/privilege escalation (e.g., setting `role: "admin"`).',
    commonMistakes: ['Skipping field whitelisting in controllers.'],
  },
  {
    topicSlug: 'express-jwt-security-validation',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'What are the 3 dot-separated parts of a standard JWT (`xxxxx.yyyyy.zzzzz`)?',
    options: [
      { key: 'A', text: 'Header, Payload, Signature' },
      { key: 'B', text: 'Algorithm, PasswordHash, Salt' },
      { key: 'C', text: 'UserId, Role, PublicKey' },
      { key: 'D', text: 'Cookie, Session, Checksum' },
    ],
    correctAnswers: ['A'],
    explanation: 'A JWT consists of Base64Url-encoded Header, Payload (claims), and cryptographic Signature.',
    commonMistakes: ['Assuming the payload is encrypted instead of Base64Url-encoded.'],
  },

  // MongoDB
  {
    topicSlug: 'mongodb-schema-mongoose',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'What is the maximum size of a single BSON document in MongoDB?',
    options: [
      { key: 'A', text: '1 MB' },
      { key: 'B', text: '4 MB' },
      { key: 'C', text: '16 MB' },
      { key: 'D', text: '128 MB' },
    ],
    correctAnswers: ['C'],
    explanation: 'MongoDB caps individual BSON documents at 16 MB; larger binaries use GridFS or object storage.',
    commonMistakes: ['Embedding unbounded arrays like logs or activity streams inside a User document.'],
  },
  {
    topicSlug: 'mongodb-schema-mongoose',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'In Mongoose, which schema option ensures `passwordHash` is excluded from query results unless explicitly requested with `.select("+passwordHash")`?',
    options: [
      { key: 'A', text: 'hidden: true' },
      { key: 'B', text: 'select: false' },
      { key: 'C', text: 'private: true' },
      { key: 'D', text: 'immutable: true' },
    ],
    correctAnswers: ['B'],
    explanation: 'Setting `select: false` excludes the field from default projections.',
    commonMistakes: ['Returning `passwordHash` in login or profile responses.'],
  },
  {
    topicSlug: 'mongodb-indexing-aggregation-transactions',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'In a MongoDB aggregation pipeline, which stage performs a left outer join with another collection in the same database?',
    options: [
      { key: 'A', text: '$unwind' },
      { key: 'B', text: '$project' },
      { key: 'C', text: '$lookup' },
      { key: 'D', text: '$facet' },
    ],
    correctAnswers: ['C'],
    explanation: '`$lookup` joins documents from another collection; `$unwind` deconstructs arrays.',
    commonMistakes: ['Confusing `$lookup` with Mongoose `.populate()` (which runs separate queries in application code).'],
  },
  {
    topicSlug: 'mongodb-indexing-aggregation-transactions',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'When viewing `.explain("executionStats")` in MongoDB, which stage name indicates a full collection scan without using an index?',
    options: [
      { key: 'A', text: 'IXSCAN' },
      { key: 'B', text: 'COLLSCAN' },
      { key: 'C', text: 'FETCH_ONLY' },
      { key: 'D', text: 'HASH_JOIN' },
    ],
    correctAnswers: ['B'],
    explanation: '`COLLSCAN` means MongoDB scanned every document in the collection; `IXSCAN` means an index was used.',
    commonMistakes: ['Assuming an index is used even when `COLLSCAN` appears in the winningPlan.'],
  },

  // DBMS
  {
    topicSlug: 'dbms-keys-normalization',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'Which key is a minimal Super Key (containing no redundant attributes)?',
    options: [
      { key: 'A', text: 'Foreign Key' },
      { key: 'B', text: 'Candidate Key' },
      { key: 'C', text: 'Composite Key' },
      { key: 'D', text: 'Surrogate Key' },
    ],
    correctAnswers: ['B'],
    explanation: 'A Candidate Key is a minimal Super Key; removing any attribute from it breaks uniqueness.',
    commonMistakes: ['Thinking a table can have multiple Primary Keys (it can have multiple Candidate Keys, one chosen as Primary).'],
  },
  {
    topicSlug: 'dbms-keys-normalization',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'A relation is in BCNF if and only if for every non-trivial functional dependency `X -> Y`:',
    options: [
      { key: 'A', text: '`Y` is a prime attribute' },
      { key: 'B', text: '`X` is a super key' },
      { key: 'C', text: '`X` is a foreign key' },
      { key: 'D', text: '`Y` is atomic' },
    ],
    correctAnswers: ['B'],
    explanation: 'BCNF strictly requires every determinant `X` to be a super key.',
    commonMistakes: ['Allowing `X -> Y` in BCNF just because `Y` is a prime attribute (that relaxation applies to 3NF, not BCNF).'],
  },
  {
    topicSlug: 'dbms-acid-joins-indexing',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'Which SQL join returns all rows from the LEFT table and matching rows from the RIGHT table (with NULLs when no match exists)?',
    options: [
      { key: 'A', text: 'INNER JOIN' },
      { key: 'B', text: 'LEFT OUTER JOIN' },
      { key: 'C', text: 'CROSS JOIN' },
      { key: 'D', text: 'NATURAL JOIN' },
    ],
    correctAnswers: ['B'],
    explanation: '`LEFT JOIN` preserves every left-table row even if there is no corresponding match on the right.',
    commonMistakes: ['Filtering right-table columns in `WHERE` after a `LEFT JOIN`, accidentally turning it into an `INNER JOIN`.'],
  },
  {
    topicSlug: 'dbms-acid-joins-indexing',
    difficulty: 'Hard',
    questionFormat: 'single',
    prompt: 'Which SQL isolation level is the lowest level that prevents Dirty Reads while still allowing Non-Repeatable Reads?',
    options: [
      { key: 'A', text: 'Read Uncommitted' },
      { key: 'B', text: 'Read Committed' },
      { key: 'C', text: 'Repeatable Read' },
      { key: 'D', text: 'Serializable' },
    ],
    correctAnswers: ['B'],
    explanation: 'Read Committed ensures transactions only see committed data (no dirty reads), though subsequent reads in the same transaction may see newly committed changes.',
    commonMistakes: ['Thinking Read Committed also prevents Phantom Reads.'],
  },

  // Operating Systems
  {
    topicSlug: 'os-processes-scheduling-sync',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'Which CPU scheduling algorithm can suffer from the "convoy effect" where short processes wait behind one long CPU-bound process?',
    options: [
      { key: 'A', text: 'Round Robin' },
      { key: 'B', text: 'First-Come, First-Served (FCFS)' },
      { key: 'C', text: 'Shortest Remaining Time First (SRTF)' },
      { key: 'D', text: 'Multilevel Feedback Queue' },
    ],
    correctAnswers: ['B'],
    explanation: 'In non-preemptive FCFS, short jobs queued behind a long job stall, hurting average waiting time.',
    commonMistakes: ['Associating convoy effect with Round Robin.'],
  },
  {
    topicSlug: 'os-processes-scheduling-sync',
    difficulty: 'Medium',
    questionFormat: 'multiple',
    prompt: 'Which of the following are Coffman conditions required for a deadlock to occur? (Select all that apply)',
    options: [
      { key: 'A', text: 'Mutual Exclusion' },
      { key: 'B', text: 'Hold and Wait' },
      { key: 'C', text: 'Preemptive Scheduling' },
      { key: 'D', text: 'Circular Wait' },
    ],
    correctAnswers: ['A', 'B', 'D'],
    explanation: 'The 4 Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
    commonMistakes: ['Selecting "Preemptive Scheduling" instead of "No Preemption".'],
  },
  {
    topicSlug: 'os-memory-paging-virtual',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'What causes "Thrashing" in an Operating System?',
    options: [
      { key: 'A', text: 'CPU clock speed overheating' },
      { key: 'B', text: 'Excessive page faults because active working sets exceed physical RAM frames' },
      { key: 'C', text: 'Too many static constants in the code segment' },
      { key: 'D', text: 'A single process executing a `while(true)` loop' },
    ],
    correctAnswers: ['B'],
    explanation: 'When physical memory cannot hold active working sets, the OS spends almost all its time paging to/from disk.',
    commonMistakes: ['Confusing thrashing with high CPU utilization from a compute loop.'],
  },
  {
    topicSlug: 'os-memory-paging-virtual',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'Which memory management scheme eliminates external fragmentation by dividing physical memory into fixed-size frames?',
    options: [
      { key: 'A', text: 'Paging' },
      { key: 'B', text: 'Variable-partition contiguous allocation' },
      { key: 'C', text: 'Pure Segmentation' },
      { key: 'D', text: 'Overlays' },
    ],
    correctAnswers: ['A'],
    explanation: 'Because every page and frame have identical fixed size, any free frame can satisfy any page request with zero external fragmentation.',
    commonMistakes: ['Saying Paging eliminates *internal* fragmentation (it only eliminates *external* fragmentation).'],
  },

  // Computer Networks
  {
    topicSlug: 'cn-osi-tcp-udp-dns',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'Which protocol resolves human-readable domain names (like `api.prepforge.ai`) into IP addresses?',
    options: [
      { key: 'A', text: 'ARP' },
      { key: 'B', text: 'DHCP' },
      { key: 'C', text: 'DNS' },
      { key: 'D', text: 'ICMP' },
    ],
    correctAnswers: ['C'],
    explanation: 'DNS maps domain names to IP addresses; ARP resolves IP to MAC on a LAN.',
    commonMistakes: ['Confusing DNS with ARP or DHCP.'],
  },
  {
    topicSlug: 'cn-osi-tcp-udp-dns',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'What is the correct sequence of flags in a TCP 3-way handshake?',
    options: [
      { key: 'A', text: 'SYN -> ACK -> FIN' },
      { key: 'B', text: 'SYN -> SYN-ACK -> ACK' },
      { key: 'C', text: 'ACK -> SYN -> SYN-ACK' },
      { key: 'D', text: 'HELLO -> SYN -> ACK' },
    ],
    correctAnswers: ['B'],
    explanation: 'Client initiates with `SYN`, Server replies `SYN-ACK`, Client confirms with `ACK`.',
    commonMistakes: ['Including `FIN` (used in connection teardown, not setup).'],
  },
  {
    topicSlug: 'cn-http-tls-websockets',
    difficulty: 'Easy',
    questionFormat: 'multiple',
    prompt: 'Which HTTP methods are considered IDEMPOTENT according to HTTP specifications? (Select all that apply)',
    options: [
      { key: 'A', text: 'GET' },
      { key: 'B', text: 'POST' },
      { key: 'C', text: 'PUT' },
      { key: 'D', text: 'DELETE' },
    ],
    correctAnswers: ['A', 'C', 'D'],
    explanation: 'Repeating `GET`, `PUT`, or `DELETE` produces the same server state as a single request, whereas repeating `POST` can create duplicate resources.',
    commonMistakes: ['Thinking `POST` is idempotent.'],
  },
  {
    topicSlug: 'cn-http-tls-websockets',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'Which HTTP status code is returned when the server upgrades an HTTP request to a persistent WebSocket connection?',
    options: [
      { key: 'A', text: '101 Switching Protocols' },
      { key: 'B', text: '204 No Content' },
      { key: 'C', text: '301 Moved Permanently' },
      { key: 'D', text: '426 Upgrade Required' },
    ],
    correctAnswers: ['A'],
    explanation: 'A successful WebSocket handshake responds with `101 Switching Protocols`.',
    commonMistakes: ['Expecting `200 OK` for a WebSocket upgrade handshake.'],
  },

  // OOP
  {
    topicSlug: 'oop-pillars-polymorphism',
    difficulty: 'Easy',
    questionFormat: 'single',
    prompt: 'Which OOP pillar focuses on hiding internal state and exposing controlled access through public methods or getters/setters?',
    options: [
      { key: 'A', text: 'Inheritance' },
      { key: 'B', text: 'Encapsulation' },
      { key: 'C', text: 'Polymorphism' },
      { key: 'D', text: 'Method Overloading' },
    ],
    correctAnswers: ['B'],
    explanation: 'Encapsulation protects internal object invariants by restricting direct mutation of internal fields.',
    commonMistakes: ['Confusing Encapsulation with Inheritance.'],
  },
  {
    topicSlug: 'oop-solid-principles',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'Breaking a massive `UserInterface` contract with 20 methods into smaller role-specific interfaces (`Readable`, `Writable`) follows which SOLID principle?',
    options: [
      { key: 'A', text: 'Single Responsibility Principle' },
      { key: 'B', text: 'Liskov Substitution Principle' },
      { key: 'C', text: 'Interface Segregation Principle' },
      { key: 'D', text: 'Dependency Inversion Principle' },
    ],
    correctAnswers: ['C'],
    explanation: 'Interface Segregation Principle (ISP) ensures clients are not forced to depend on methods they do not use.',
    commonMistakes: ['Confusing ISP with SRP when the question specifically addresses bloated interfaces.'],
  },
  {
    topicSlug: 'oop-solid-principles',
    difficulty: 'Medium',
    questionFormat: 'single',
    prompt: 'Which SOLID principle states that software entities should be open for extension, but closed for modification?',
    options: [
      { key: 'A', text: 'Open/Closed Principle (OCP)' },
      { key: 'B', text: 'Single Responsibility Principle (SRP)' },
      { key: 'C', text: 'Liskov Substitution Principle (LSP)' },
      { key: 'D', text: 'Interface Segregation Principle (ISP)' },
    ],
    correctAnswers: ['A'],
    explanation: 'OCP lets you add new behaviors (e.g., new evaluation strategies) via new implementations without editing tested core logic.',
    commonMistakes: ['Assuming OCP forbids bug fixes to existing code.'],
  },
];

async function seedPhase3() {
  await connectDB();

  const admin = await User.findOne({ role: 'admin' }).select('_id').lean();
  const topics = await Topic.find({ isPublished: true }).lean();
  const topicMap = new Map(topics.map((t) => [t.slug, t]));

  let upserted = 0;
  for (const item of EXTRA_MCQS) {
    const topic = topicMap.get(item.topicSlug);
    if (!topic) continue;

    await Question.findOneAndUpdate(
      { topic: topic._id, prompt: item.prompt },
      {
        $set: {
          type: 'MCQ',
          subject: topic.subject,
          topic: topic._id,
          difficulty: item.difficulty,
          questionFormat: item.questionFormat,
          prompt: item.prompt,
          codeSnippet: item.codeSnippet || '',
          options: item.options,
          correctAnswers: item.correctAnswers,
          explanation: item.explanation,
          commonMistakes: item.commonMistakes || [],
          tags: topic.tags || [],
          isPublished: true,
          createdBy: admin?._id,
        },
      },
      { upsert: true, new: true }
    );
    upserted += 1;
  }

  const totalMcqs = await Question.countDocuments({ type: 'MCQ', isPublished: true });
  console.log(`Phase 3 seed completed: ${upserted} extra MCQs upserted. Total published MCQs: ${totalMcqs}`);
  await mongoose.disconnect();
}

seedPhase3().catch(async (err) => {
  console.error('Phase 3 seed error:', err);
  await mongoose.disconnect();
  process.exit(1);
});
