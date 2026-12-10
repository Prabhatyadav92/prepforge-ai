export const MERN_SUBJECTS = [
  {
    name: 'JavaScript',
    slug: 'javascript',
    category: 'MERN Stack',
    description:
      'Core language mechanics: scope, hoisting, closures, asynchronous event loop, prototypes, ES6+, and performance patterns.',
    icon: 'FileCode2',
    order: 1,
  },
  {
    name: 'React.js',
    slug: 'react',
    category: 'MERN Stack',
    description:
      'Component architecture, hooks, custom hooks, Virtual DOM reconciliation, routing, Context, Redux Toolkit, and optimization.',
    icon: 'Atom',
    order: 2,
  },
  {
    name: 'Node.js',
    slug: 'node',
    category: 'MERN Stack',
    description:
      'V8 runtime architecture, libuv event loop, EventEmitter, streams, buffers, CommonJS vs ESM, and backend performance.',
    icon: 'Server',
    order: 3,
  },
  {
    name: 'Express.js',
    slug: 'express',
    category: 'MERN Stack',
    description:
      'REST routing, middleware chains, req/res lifecycle, JWT auth, validation, rate limiting, and centralized error handling.',
    icon: 'Route',
    order: 4,
  },
  {
    name: 'MongoDB',
    slug: 'mongodb',
    category: 'MERN Stack',
    description:
      'Document modeling, Mongoose schemas, indexing, aggregation pipelines, population, transactions, and SQL vs NoSQL trade-offs.',
    icon: 'Database',
    order: 5,
  },
];

export const MERN_TOPICS = [
  // ==================== JAVASCRIPT ====================
  {
    subjectSlug: 'javascript',
    title: 'Variables (var, let, const), Scope & Hoisting',
    slug: 'js-scope-hoisting',
    order: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 15,
    summary:
      'Understand lexical scoping, block vs function scope, Temporal Dead Zone (TDZ), and how JavaScript hoists declarations.',
    tags: ['var', 'let', 'const', 'scope', 'hoisting', 'TDZ'],
    content: {
      explanation: `In JavaScript, **scope** determines where a variable is accessible. \`var\` is function-scoped (or globally scoped if declared outside a function), whereas \`let\` and \`const\` are block-scoped (confined to \`{ ... }\`).

**Hoisting** is JavaScript's compile-phase behavior where variable and function declarations are allocated in memory before code executes line by line.
- \`var\` declarations are hoisted and initialized with \`undefined\`.
- \`let\` and \`const\` declarations are hoisted too, **but remain uninitialized** inside the **Temporal Dead Zone (TDZ)** from the start of the block until the declaration line executes. Accessing them early throws a \`ReferenceError\`.
- Function declarations (\`function foo() {}\`) are hoisted with their body, while function expressions (\`const foo = () => {}\`) follow variable rules.`,
      realWorldExamples: [
        {
          title: 'Loop Closure Bug in Event Listeners',
          scenario:
            'Attaching click handlers to 5 buttons inside a `for (var i = 0; i < 5; i++)` loop logs `5` for every button because `var` shares a single function-scoped binding.',
          takeaway: 'Using `let i = 0` creates a fresh block-scoped binding per iteration.',
        },
        {
          title: 'Protecting Config Constants',
          scenario:
            'Using `const API_CONFIG = { timeout: 5000 }` prevents reassigning `API_CONFIG`, though its properties remain mutable unless frozen with `Object.freeze()`.',
          takeaway: '`const` locks the variable binding, not nested object properties.',
        },
      ],
      codeSnippets: [
        {
          title: 'Hoisting & Temporal Dead Zone',
          language: 'javascript',
          code: `console.log(legacyVar); // undefined (hoisted & initialized)
// console.log(modernLet); // ReferenceError: Cannot access before initialization (TDZ)

var legacyVar = 'hello';
let modernLet = 'world';

function greet() {
  return 'Function declarations are fully hoisted!';
}`,
          explanation:
            '`legacyVar` logs `undefined`, whereas reading `modernLet` before its declaration hits the TDZ.',
        },
      ],
      practicalExercises: [
        {
          prompt:
            'Predict the output of:\nfor (var i = 0; i < 3; i++) { setTimeout(() => console.log(i), 0); }\nThen rewrite it using `let` and explain why the output changes.',
          hint: 'Think about when the `setTimeout` callbacks execute relative to the loop finishing.',
          solution:
            'With `var`, it prints `3, 3, 3` because one shared `i` reaches 3 before timers run. Replacing `var` with `let` prints `0, 1, 2` because each iteration gets its own block-scoped `i`.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Claiming `let` and `const` are not hoisted.',
          reason: 'They are hoisted during creation phase, just not initialized.',
          fix: 'Explain that `let`/`const` are hoisted into the Temporal Dead Zone (TDZ), throwing a ReferenceError if read before initialization.',
        },
        {
          mistake: 'Assuming `const` makes objects deeply immutable.',
          reason: '`const` only prevents variable reassignment.',
          fix: 'Use `Object.freeze()` or immutable update patterns (`{ ...obj }`) when immutability is required.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'What happens when you access a `let` variable inside its block before the line where it is declared?',
        options: [
          { key: 'A', text: 'It evaluates to undefined' },
          { key: 'B', text: 'It throws a ReferenceError due to the Temporal Dead Zone' },
          { key: 'C', text: 'It evaluates to null' },
          { key: 'D', text: 'It throws a SyntaxError at parse time' },
        ],
        correctAnswers: ['B'],
        explanation:
          '`let` and `const` live in the Temporal Dead Zone from the start of the enclosing block until their declaration evaluates, throwing a `ReferenceError` on early access.',
        commonMistakes: ['Confusing `var` (undefined) with `let` (ReferenceError).'],
      },
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Which statements about `const` in JavaScript are true?',
        codeSnippet: `const user = { name: 'Aarav' };\nuser.name = 'Riya';`,
        options: [
          { key: 'A', text: 'Throws TypeError because `const` objects are immutable' },
          { key: 'B', text: 'Succeeds because `const` only prevents reassigning the binding' },
          { key: 'C', text: 'Throws SyntaxError in strict mode' },
          { key: 'D', text: 'Silently ignores the property mutation' },
        ],
        correctAnswers: ['B'],
        explanation:
          'Mutating a property on an object referenced by `const` is valid; only `user = ...` throws a `TypeError`.',
        commonMistakes: ['Thinking `const` freezes the object value instead of the binding.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Easy',
        prompt: 'Explain the difference between `var`, `let`, and `const`, including hoisting and the Temporal Dead Zone.',
        sampleAnswer:
          '`var` is function-scoped, allows redeclaration, and is hoisted with an initial value of `undefined`. `let` and `const` are block-scoped, disallow redeclaration in the same scope, and are hoisted into the Temporal Dead Zone (TDZ) without initialization—accessing them before declaration throws a `ReferenceError`. `const` additionally requires initialization at declaration and forbids binding reassignment.',
        keyPoints: [
          'Function scope vs block scope',
          'Hoisting initialization (`undefined` vs TDZ ReferenceError)',
          'Redeclaration and reassignment rules',
        ],
        commonMistakes: ['Saying `let` is not hoisted at all.'],
      },
    ],
  },
  {
    subjectSlug: 'javascript',
    title: 'Closures, Execution Context & `this` Binding',
    slug: 'js-closures-this',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Master lexical environments, closures for encapsulation, call stack execution contexts, and `this` rules across regular vs arrow functions.',
    tags: ['closures', 'execution context', 'this', 'call', 'apply', 'bind'],
    content: {
      explanation: `An **Execution Context** has two phases: Creation (setting up VariableEnvironment, LexicalEnvironment, and \`this\`) and Execution. Every function call pushes a new context onto the **Call Stack**.

A **Closure** is formed when a function remembers and accesses variables from its outer lexical scope even after the outer function has returned.

The value of **\`this\`** depends on **how a function is called** (except arrow functions):
1. \`new Fn()\` → newly created object.
2. \`fn.call(ctx)\`, \`apply\`, \`bind\` → explicit \`ctx\`.
3. \`obj.method()\` → \`obj\`.
4. Standalone \`fn()\` → \`undefined\` in strict mode / ESM, or global object in sloppy mode.
5. **Arrow functions** have no own \`this\`; they lexically inherit \`this\` from the enclosing scope.`,
      realWorldExamples: [
        {
          title: 'Private Counter / Rate Limiter State',
          scenario:
            'A middleware factory `createLimiter(max)` uses a closure to keep `requestCounts` private per limiter instance without exposing mutable globals.',
          takeaway: 'Closures power data privacy, factories, memoization, and React hooks.',
        },
      ],
      codeSnippets: [
        {
          title: 'Closure Factory & Explicit `this` Binding',
          language: 'javascript',
          code: `function createCounter(initial = 0) {
  let count = initial; // captured in closure
  return {
    increment: () => ++count,
    getValue: () => count,
  };
}

const counter = createCounter(10);
console.log(counter.increment()); // 11

const dev = { name: 'Riya' };
function introduce(role) {
  return \`\${this.name} - \${role}\`;
}
console.log(introduce.call(dev, 'MERN Developer'));`,
          explanation:
            '`count` remains alive in the returned object methods via closure, while `.call(dev, ...)` explicitly binds `this`.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Implement a `once(fn)` utility using closures that ensures `fn` executes at most once and caches its first return value.',
          hint: 'Keep `called` and `result` variables in the outer `once` scope.',
          solution: `function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}`,
        },
      ],
      commonMistakes: [
        {
          mistake: 'Using arrow functions as object methods expecting `this` to point to the object.',
          reason: 'Arrow functions capture `this` from the outer lexical scope (often `undefined` or module scope).',
          fix: 'Use regular method shorthand (`greet() {}`) when `this` must refer to the receiver object.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'What does an arrow function use as its `this` value?',
        options: [
          { key: 'A', text: 'The object before the dot at call time' },
          { key: 'B', text: 'The `this` value from its surrounding lexical scope' },
          { key: 'C', text: 'Always the global `window` or `globalThis` object' },
          { key: 'D', text: 'Whatever is passed to `.bind()`' },
        ],
        correctAnswers: ['B'],
        explanation:
          'Arrow functions do not have their own `this` binding; `.call()`, `.apply()`, and `.bind()` cannot override their lexical `this`.',
        commonMistakes: ['Attempting to `.bind()` an arrow function.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'What is a closure in JavaScript, and what are two practical use cases (plus one pitfall)?',
        sampleAnswer:
          'A closure is a function bundled with references to its surrounding lexical environment, allowing it to access outer variables after the outer function returns. Practical uses include data encapsulation/module patterns, function factories (like `debounce` or `memoize`), and event handlers. A common pitfall is retaining large unused objects in memory if closures stay referenced longer than needed.',
        keyPoints: [
          'Lexical environment retention',
          'Encapsulation / memoization / debounce use cases',
          'Memory retention pitfall',
        ],
        commonMistakes: ['Saying closures copy variable values instead of keeping live references.'],
      },
    ],
  },
  {
    subjectSlug: 'javascript',
    title: 'Async JS: Callbacks, Promises, async/await & Event Loop',
    slug: 'js-async-event-loop',
    order: 3,
    difficulty: 'Intermediate',
    estimatedMinutes: 25,
    summary:
      'Trace the Call Stack, Web/Node APIs, Microtask Queue, and Macrotask Queue to predict asynchronous execution order.',
    tags: ['promises', 'async/await', 'event loop', 'microtasks', 'callbacks'],
    content: {
      explanation: `JavaScript is single-threaded for JS execution, but delegates I/O and timers to the host environment (Browser Web APIs or Node libuv).

**Execution Priority:**
1. Synchronous code on the **Call Stack** runs to completion first.
2. When the Call Stack empties, the **Event Loop** drains **ALL** tasks in the **Microtask Queue** (\`Promise.then/catch/finally\`, \`queueMicrotask\`, \`await\` continuations).
3. Only after the Microtask Queue is empty does the Event Loop pick **one** task from the **Macrotask (Callback) Queue** (\`setTimeout\`, \`setInterval\`, I/O callbacks), then repeats step 2.

\`async/await\` is syntactic sugar over Promises: \`await\` pauses the async function and schedules the remainder as a microtask once the awaited Promise settles.`,
      realWorldExamples: [
        {
          title: 'Parallel vs Sequential API Calls',
          scenario:
            'A dashboard controller awaiting 3 independent MongoDB queries sequentially takes `t1 + t2 + t3`. Wrapping them in `Promise.all([q1, q2, q3])` runs them concurrently in `max(t1, t2, t3)`.',
          takeaway: 'Use `Promise.all` or `Promise.allSettled` for independent async operations.',
        },
      ],
      codeSnippets: [
        {
          title: 'Microtask vs Macrotask Ordering',
          language: 'javascript',
          code: `console.log('1: sync start');

setTimeout(() => console.log('2: macrotask setTimeout'), 0);

Promise.resolve().then(() => console.log('3: microtask promise'));

console.log('4: sync end');
// Output order: 1 -> 4 -> 3 -> 2`,
          explanation:
            'Microtasks (`Promise.then`) always flush completely before the next macrotask (`setTimeout`).',
        },
      ],
      practicalExercises: [
        {
          prompt: 'How do `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any` differ on rejection?',
          hint: 'Consider fail-fast vs waiting for all results.',
          solution:
            '`Promise.all` rejects immediately if any promise rejects; `Promise.allSettled` waits for all and returns `{status, value|reason}`; `Promise.race` settles with the first settled promise; `Promise.any` resolves with the first fulfilled promise (and rejects with AggregateError only if all reject).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Using `await` inside `Array.prototype.forEach`.',
          reason: '`forEach` does not await async callbacks, causing race conditions.',
          fix: 'Use `for...of` for sequential awaits or `Promise.all(arr.map(...))` for parallel execution.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Which queue is drained completely after the Call Stack empties before any `setTimeout(..., 0)` callback runs?',
        options: [
          { key: 'A', text: 'Macrotask Queue' },
          { key: 'B', text: 'Microtask Queue' },
          { key: 'C', text: 'Render Pipeline Queue' },
          { key: 'D', text: 'Call Stack Frame Queue' },
        ],
        correctAnswers: ['B'],
        explanation:
          'Promise callbacks and `await` continuations go into the Microtask Queue, which has higher priority than macrotasks like `setTimeout`.',
        commonMistakes: ['Assuming `setTimeout(..., 0)` runs immediately after synchronous code before Promises.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Walk through how the JavaScript Event Loop prioritizes synchronous code, Promises, and `setTimeout`.',
        sampleAnswer:
          'First, all synchronous statements on the Call Stack execute. Once the Call Stack is empty, the Event Loop processes every pending job in the Microtask Queue (Promise `.then`/`.catch`, `queueMicrotask`, `await` continuations) until empty—including new microtasks queued during processing. Next, it dequeues one Macrotask (such as `setTimeout` or an I/O callback), runs it, and repeats draining microtasks.',
        keyPoints: ['Call stack first', 'Full microtask drain', 'One macrotask per tick'],
        commonMistakes: ['Saying microtasks and macrotasks are in the same FIFO queue.'],
      },
    ],
  },
  {
    subjectSlug: 'javascript',
    title: 'Prototypes, HOFs, Array Methods, ES6+ & Error Handling',
    slug: 'js-prototypes-hof-es6',
    order: 4,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Prototypal inheritance chain, higher-order functions, map/filter/reduce, destructuring, spread/rest, and structured error handling.',
    tags: ['prototypes', 'HOF', 'map', 'reduce', 'destructuring', 'spread', 'try/catch'],
    content: {
      explanation: `Every JavaScript object has an internal \`[[Prototype]]\` link. When accessing a property, the engine checks the object first and walks up the **prototype chain** until \`Object.prototype\` and \`null\`. ES6 \`class\` syntax is clean sugar over this prototype delegation.

**Higher-Order Functions (HOFs)** accept functions as arguments or return functions (e.g. \`map\`, \`filter\`, \`reduce\`, \`sort\`).
- **Destructuring** extracts fields cleanly (\`const { id, role = 'student' } = user\`).
- **Spread (\`...\`)** expands iterables/objects for shallow copies; **Rest (\`...args\`)** collects remaining arguments.
- **Error Handling:** Always wrap fallible JSON parsing or \`await\` calls in \`try/catch/finally\` and throw descriptive \`Error\` subclasses.`,
      realWorldExamples: [
        {
          title: 'Aggregating Quiz Accuracy with `reduce`',
          scenario:
            'Computing topic-wise accuracy from an array of quiz answer objects cleanly without mutating external state.',
          takeaway: '`map`, `filter`, and `reduce` keep data transformations declarative and testable.',
        },
      ],
      codeSnippets: [
        {
          title: 'Prototype Chain, ES6+ & HOF Pipeline',
          language: 'javascript',
          code: `const submissions = [
  { topic: 'React', correct: true },
  { topic: 'React', correct: false },
  { topic: 'Node', correct: true },
];

const summary = submissions.reduce((acc, { topic, correct }) => {
  const entry = acc[topic] || { total: 0, passed: 0 };
  return {
    ...acc,
    [topic]: { total: entry.total + 1, passed: entry.passed + (correct ? 1 : 0) },
  };
}, {});

console.log(summary);`,
          explanation: 'Combines `reduce`, object destructuring, and immutable spread updates.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Implement your own `Array.prototype.myMap(callback)` polyfill.',
          hint: 'Iterate `this` with a `for` loop, pass `(this[i], i, this)` to `callback`, and return a new array.',
          solution: `Array.prototype.myMap = function (cb) {
  const out = [];
  for (let i = 0; i < this.length; i++) {
    out.push(cb(this[i], i, this));
  }
  return out;
};`,
        },
      ],
      commonMistakes: [
        {
          mistake: 'Assuming `{ ...obj }` creates a deep clone.',
          reason: 'Spread only copies top-level references; nested objects remain shared.',
          fix: 'Use `structuredClone(obj)` for deep cloning plain data structures.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'What is at the very end of the JavaScript prototype chain (the prototype of `Object.prototype`)?',
        options: [
          { key: 'A', text: 'undefined' },
          { key: 'B', text: 'null' },
          { key: 'C', text: 'Function.prototype' },
          { key: 'D', text: 'globalThis' },
        ],
        correctAnswers: ['B'],
        explanation: '`Object.getPrototypeOf(Object.prototype)` is `null`, terminating property lookup.',
        commonMistakes: ['Answering `undefined` instead of `null`.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'How does prototypal inheritance work in JavaScript, and how does `Object.create()` differ from `class`?',
        sampleAnswer:
          'Objects inherit properties via `[[Prototype]]` delegation rather than classical class copying. `Object.create(proto)` directly creates an object whose prototype is `proto`, whereas `class` sets up a constructor function whose `.prototype` holds shared methods and uses `extends` + `super()` to chain prototypes cleanly.',
        keyPoints: ['Delegation via [[Prototype]]', 'Object.create vs constructor/class', 'Chain ends at null'],
        commonMistakes: ['Describing JS classes as copying methods into every instance.'],
      },
    ],
  },
  {
    subjectSlug: 'javascript',
    title: 'Debouncing & Throttling',
    slug: 'js-debounce-throttle',
    order: 5,
    difficulty: 'Intermediate',
    estimatedMinutes: 15,
    summary:
      'Control high-frequency UI events (search inputs, scroll, resize) using closures and timers to avoid wasted API calls and layout thrashing.',
    tags: ['debounce', 'throttle', 'performance', 'closures'],
    content: {
      explanation: `Both **debouncing** and **throttling** limit how often a function executes, but they solve different problems:
- **Debouncing:** Delays execution until \`delay\` ms have elapsed *since the last call*. Ideal for search autocomplete inputs—only fires once the user pauses typing.
- **Throttling:** Guarantees execution at most *once every \`interval\` ms* regardless of how frequently the event fires. Ideal for scroll listeners, window resize, or button double-click prevention.`,
      realWorldExamples: [
        {
          title: 'Global Topic Search Bar',
          scenario:
            'Typing "MongoDB Aggregation" triggers 19 `onChange` events. Debouncing by 300ms reduces 19 API calls down to 1.',
          takeaway: 'Always debounce live search requests and cancel timers on React unmount.',
        },
      ],
      codeSnippets: [
        {
          title: 'Production Debounce & Throttle Implementations',
          language: 'javascript',
          code: `export function debounce(fn, delay = 300) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}

export function throttle(fn, interval = 200) {
  let lastRun = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastRun >= interval) {
      lastRun = now;
      fn.apply(this, args);
    }
  };
}`,
          explanation: 'Both rely on closures to retain `timerId` or `lastRun` across invocations.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Enhance `debounce` with a `.cancel()` method so a React `useEffect` cleanup can abort pending calls.',
          hint: 'Attach `debounced.cancel = () => clearTimeout(timerId)` before returning `debounced`.',
          solution: 'Storing `timerId` in the closure lets `.cancel()` clear any scheduled timeout cleanly on unmount.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Recreating `debounce(handler, 300)` on every React render.',
          reason: 'Each render creates a brand new `timerId` closure, breaking debouncing.',
          fix: 'Wrap the debounced function in `useMemo` or `useRef`, or debounce inside `useEffect`.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Which technique is best suited for an infinite-scroll handler that should check scroll position at most once every 200ms while scrolling?',
        options: [
          { key: 'A', text: 'Debouncing' },
          { key: 'B', text: 'Throttling' },
          { key: 'C', text: 'Hoisting' },
          { key: 'D', text: 'Currying' },
        ],
        correctAnswers: ['B'],
        explanation:
          'Throttling ensures periodic execution during continuous scrolling, whereas debouncing would wait until scrolling completely stops.',
        commonMistakes: ['Using debounce for continuous scroll progress updates.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Compare debouncing and throttling and write a basic `debounce` function from memory.',
        sampleAnswer:
          'Debouncing resets a timer on every call so the callback only runs after `delay` ms of inactivity (great for search inputs). Throttling limits execution to once per fixed `interval` during continuous activity (great for scroll/resize). Both use closures to maintain timer/timestamp state and `fn.apply(this, args)` to preserve context.',
        keyPoints: ['Delay after inactivity vs fixed rate cap', 'Closure state', 'Preserving `this` and args'],
        commonMistakes: ['Forgetting `clearTimeout` before setting the new timer.'],
      },
    ],
  },

  // ==================== REACT.JS ====================
  {
    subjectSlug: 'react',
    title: 'Components, Props, State & Core Hooks',
    slug: 'react-components-hooks',
    order: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    summary:
      'Build predictable UIs with unidirectional data flow, state immutability, useState, useEffect, useContext, and useRef.',
    tags: ['react', 'props', 'state', 'useState', 'useEffect', 'useContext', 'useRef'],
    content: {
      explanation: `React components are pure-ish functions returning JSX. Data flows top-down via **props** (read-only), while local interactive data lives in **state**.

**Essential Core Hooks:**
- **\`useState\`:** Triggers re-render on updates; use functional updates \`setCount(c => c + 1)\` when depending on previous state.
- **\`useEffect\`:** Synchronizes components with external systems (API fetches, timers, WebSockets). Always return a cleanup function for subscriptions/intervals.
- **\`useContext\`:** Reads shared values (theme, auth) without prop drilling.
- **\`useRef\`:** Holds a mutable \`.current\` value across renders *without* triggering re-renders (DOM refs, timer IDs, previous values).`,
      realWorldExamples: [
        {
          title: 'Avoiding Stale Quiz Timers with `useEffect` Cleanup',
          scenario:
            'A countdown timer starts a `setInterval` inside `useEffect` and clears it on unmount so navigating away never leaks memory.',
          takeaway: 'Every subscription or timer started in `useEffect` needs a matching cleanup.',
        },
      ],
      codeSnippets: [
        {
          title: 'useEffect with AbortController & useRef Focus',
          language: 'jsx',
          code: `import { useEffect, useRef, useState } from 'react';

function TopicSearch() {
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    if (!query) return undefined;
    fetch(\`/api/v1/topics/search?q=\${query}\`, { signal: controller.signal });
    return () => controller.abort();
  }, [query]);

  return <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} />;
}`,
          explanation: 'Cancels in-flight requests on rapid typing and cleans up on unmount.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Why does mutating an array directly (`items.push(x); setItems(items)`) fail to re-render in React?',
          hint: 'Think about how React compares previous and next state with `Object.is`.',
          solution: 'React checks referential equality with `Object.is(prev, next)`. Mutating in place keeps the same reference, so React bails out. Use `setItems([...items, x])`.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Omitting dependencies from `useEffect` dependency array.',
          reason: 'Causes stale closures reading outdated state/props.',
          fix: 'Include all reactive values used inside the effect, or move static helpers outside the component.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Which hook lets you store a mutable value (like a timer ID or DOM node) across renders WITHOUT triggering a re-render when modified?',
        options: [
          { key: 'A', text: 'useState' },
          { key: 'B', text: 'useEffect' },
          { key: 'C', text: 'useRef' },
          { key: 'D', text: 'useMemo' },
        ],
        correctAnswers: ['C'],
        explanation: 'Updating `ref.current` mutates the object directly and does not schedule a React re-render.',
        commonMistakes: ['Using `useState` for mutable timer IDs and causing extra renders.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'What happens if you omit the dependency array vs pass `[]` vs pass `[id]` to `useEffect`?',
        sampleAnswer:
          'No dependency array runs the effect after every render. An empty `[]` runs once after mount (and cleanup on unmount). Passing `[id]` runs after mount and whenever `id` changes by `Object.is` comparison, running the previous cleanup right before re-running the effect.',
        keyPoints: ['Every render vs mount-only vs dependency-driven', 'Cleanup timing before next run'],
        commonMistakes: ['Ignoring React 18 StrictMode double-invocation behavior in dev.'],
      },
    ],
  },
  {
    subjectSlug: 'react',
    title: 'Virtual DOM, Reconciliation, Memoization & Custom Hooks',
    slug: 'react-reconciliation-optimization',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 22,
    summary:
      'Understand React fiber diffing, list keys, useMemo, useCallback, React.memo, custom hooks, and code splitting.',
    tags: ['virtual dom', 'reconciliation', 'useMemo', 'useCallback', 'custom hooks', 'optimization'],
    content: {
      explanation: `**Virtual DOM & Reconciliation:** React builds a lightweight tree of UI elements. On state change, it diffs the new tree against the previous one using heuristics (different element types tear down/rebuild; lists match items by stable **\`key\`**).

**Optimization Tools:**
- **\`React.memo(Comp)\`:** Skips re-rendering \`Comp\` when its props haven't shallowly changed.
- **\`useMemo\`:** Caches expensive derived computations across renders.
- **\`useCallback\`:** Memoizes function references passed to \`React.memo\` children or \`useEffect\` deps.
- **Custom Hooks (\`useDebounce\`, \`useFetch\`):** Extract reusable stateful logic without duplicating effects across pages.`,
      realWorldExamples: [
        {
          title: 'Using Index as Key on Sortable Quiz Lists',
          scenario:
            'Using array index as `key` when filtering or reordering items causes inputs or checkboxes to bind to the wrong item state.',
          takeaway: 'Always use stable unique IDs (like `item._id`) for dynamic lists.',
        },
      ],
      codeSnippets: [
        {
          title: 'Reusable `useDebounce` Custom Hook',
          language: 'jsx',
          code: `import { useEffect, useState } from 'react';

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}`,
          explanation: 'Encapsulates timer creation and cleanup cleanly for any search input.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'When does `useCallback` actually improve performance, and when is it unnecessary overhead?',
          hint: 'Think about whether the child receiving the callback is memoized or uses it in `useEffect`.',
          solution: '`useCallback` helps when passing callbacks to `React.memo`-wrapped children or including functions in `useEffect` dependency arrays. Wrapping every trivial click handler on native `<button>` elements adds allocation overhead for zero benefit.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Wrapping every variable in `useMemo` prematurely.',
          reason: 'Simple arithmetic or small array maps are faster than dependency array comparisons.',
          fix: 'Profile with React DevTools first; memoize genuinely expensive calculations or referentially sensitive props.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Why should array indices generally be avoided as React `key` props in lists that can be reordered or filtered?',
        options: [
          { key: 'A', text: 'Indices cause syntax errors in JSX' },
          { key: 'B', text: 'React ties component state to position rather than item identity, causing UI/state mismatches' },
          { key: 'C', text: 'Indices disable Virtual DOM diffing completely' },
          { key: 'D', text: 'Indices are slower to serialize to JSON' },
        ],
        correctAnswers: ['B'],
        explanation:
          'When items shift positions, reusing index keys makes React reuse old DOM/state instances for different data items.',
        commonMistakes: ['Using `key={idx}` blindly inside `.map()`.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Explain how React reconciliation works and compare `useMemo` vs `useCallback`.',
        sampleAnswer:
          'Reconciliation is React’s diffing process comparing old and new Virtual DOM trees: mismatched types replace subtrees, matching types update attributes, and `key` props match list siblings. `useMemo(fn, deps)` caches the *computed return value* of `fn`, whereas `useCallback(fn, deps)` caches the *function reference itself* (equivalent to `useMemo(() => fn, deps)`).',
        keyPoints: ['Virtual DOM diffing heuristics & keys', 'useMemo caches value', 'useCallback caches function identity'],
        commonMistakes: ['Thinking `useCallback` caches the result of calling the function.'],
      },
    ],
  },
  {
    subjectSlug: 'react',
    title: 'React Router, Context API, Redux Toolkit & API Integration',
    slug: 'react-router-redux-api',
    order: 3,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Structure scalable SPAs with protected routes, global state management via Redux Toolkit, and resilient Axios interceptors.',
    tags: ['react router', 'context', 'redux toolkit', 'axios', 'API integration'],
    content: {
      explanation: `**Routing:** React Router v6 uses \`<Routes>\`, nested \`<Outlet />\`, and wrapper guards like \`<ProtectedRoute />\` for JWT & role checks.

**Context vs Redux Toolkit:**
- **Context API** is ideal for low-frequency global values (auth user, theme, locale). High-frequency updates re-render all consumers.
- **Redux Toolkit (RTK)** gives predictable slices (\`createSlice\`), immutable-style updates via Immer, and \`createAsyncThunk\` for loading/error/data lifecycles.

**API Integration:** Centralize Axios instances with request interceptors (attaching Bearer JWT) and response interceptors (handling 401 expiry). Always render explicit **loading**, **empty**, and **error** states.`,
      realWorldExamples: [
        {
          title: 'Centralized JWT Refresh / Logout on 401',
          scenario:
            'An Axios response interceptor catches `401 Unauthorized` across any page, clears stale localStorage credentials, and redirects cleanly to `/login`.',
          takeaway: 'Keep auth headers and 401 handling in one shared API client rather than duplicating per component.',
        },
      ],
      codeSnippets: [
        {
          title: 'Redux Toolkit Slice with `createAsyncThunk`',
          language: 'javascript',
          code: `import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api.js';

export const fetchSubjects = createAsyncThunk('learning/fetchSubjects', async () => {
  const { data } = await api.get('/subjects');
  return data.data.subjects;
});

const learningSlice = createSlice({
  name: 'learning',
  initialState: { subjects: [], loading: false, error: null },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (state) => { state.loading = true; })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false;
        state.subjects = action.payload;
      });
  },
});`,
          explanation: 'RTK handles pending/fulfilled/rejected states cleanly using Immer under the hood.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'How do you prevent unauthenticated users from flashing protected UI before `auth/me` finishes?',
          hint: 'Track an `initializing` boolean while validating the stored JWT.',
          solution: 'Render a lightweight loading spinner in `ProtectedRoute` while `initializing` is true, then either render `<Outlet />` or `<Navigate to="/login" />`.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Putting every form input value inside Redux global store.',
          reason: 'Bloats global state and hurts component isolation.',
          fix: 'Keep ephemeral UI/form state local (`useState`) and use Redux/Context for shared app state.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Which library does Redux Toolkit use internally so reducers can write `state.loading = true` safely without mutating the original object?',
        options: [
          { key: 'A', text: 'Lodash' },
          { key: 'B', text: 'Immer' },
          { key: 'C', text: 'RxJS' },
          { key: 'D', text: 'Axios' },
        ],
        correctAnswers: ['B'],
        explanation: 'Immer uses a Proxy draft to translate seemingly mutable reducer code into pure immutable state updates.',
        commonMistakes: ['Returning a mutated state AND modifying `state` directly in the same reducer.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'When would you choose Context API vs Redux Toolkit in a MERN application?',
        sampleAnswer:
          'Context API works best for static or low-frequency shared state like theme, locale, or current user auth without extra boilerplate. Redux Toolkit shines for complex, frequently updated client/server state shared across many screens—providing normalized slices, middleware, DevTools time-travel debugging, and targeted selector subscriptions that avoid unnecessary Context consumer re-renders.',
        keyPoints: ['Context re-render propagation', 'RTK selectors, DevTools & async thunks'],
        commonMistakes: ['Calling Context a drop-in replacement for Redux in high-frequency state apps.'],
      },
    ],
  },

  // ==================== NODE.JS ====================
  {
    subjectSlug: 'node',
    title: 'Node.js Architecture & Event Loop Phases',
    slug: 'node-architecture-event-loop',
    order: 1,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Understand V8, libuv thread pool, non-blocking I/O, and the 6 phases of the Node.js Event Loop.',
    tags: ['node', 'libuv', 'v8', 'event loop', 'process.nextTick'],
    content: {
      explanation: `Node.js executes JavaScript on **V8** using a single main thread, while **libuv** handles asynchronous OS I/O (network sockets via epoll/kqueue) and uses a **thread pool** (default 4 threads via \`UV_THREADPOOL_SIZE\`) for blocking tasks like \`fs\`, \`crypto\`, and \`dns.lookup\`.

**Node Event Loop Phases:**
1. **Timers:** \`setTimeout\` / \`setInterval\`
2. **Pending Callbacks:** Deferred system I/O callbacks
3. **Idle / Prepare**
4. **Poll:** Retrieve new I/O events and execute I/O callbacks
5. **Check:** \`setImmediate\` callbacks
6. **Close Callbacks:** e.g. \`socket.on('close')\`

Between *every* phase transition, Node drains **\`process.nextTick\`** queue first, followed by the **Promise Microtask Queue**.`,
      realWorldExamples: [
        {
          title: 'Avoiding Event Loop Blocking in Password Hashing',
          scenario:
            'Running `bcrypt.hashSync` on the main thread blocks all incoming HTTP requests for ~80ms per user. Using async `bcrypt.hash` offloads work to libuv’s thread pool.',
          takeaway: 'Never run synchronous CPU-heavy loops or `*Sync` crypto/fs calls inside request handlers.',
        },
      ],
      codeSnippets: [
        {
          title: 'nextTick vs Promise vs setImmediate inside I/O',
          language: 'javascript',
          code: `import fs from 'fs';

fs.readFile('./package.json', () => {
  setTimeout(() => console.log('setTimeout'), 0);
  setImmediate(() => console.log('setImmediate')); // runs before setTimeout inside I/O Poll!
  Promise.resolve().then(() => console.log('Promise'));
  process.nextTick(() => console.log('nextTick'));
});
// Output: nextTick -> Promise -> setImmediate -> setTimeout`,
          explanation: 'Inside an I/O callback (Poll phase), the Check phase (`setImmediate`) immediately follows Poll.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'How do you handle a CPU-bound endpoint (like PDF generation or image resizing) in Node.js without freezing other requests?',
          hint: 'Think beyond the single event loop thread.',
          solution: 'Offload CPU-intensive tasks to `worker_threads`, a separate background queue worker (BullMQ + Redis), or dedicated microservice.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Claiming Node.js is completely single-threaded.',
          reason: 'JS execution is single-threaded, but libuv uses a background C++ thread pool for fs/crypto/compression.',
          fix: 'Clarify single-threaded JS event loop + multi-threaded libuv worker pool.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'Which queue executes first immediately after the current operation completes in Node.js?',
        options: [
          { key: 'A', text: 'setImmediate queue' },
          { key: 'B', text: 'process.nextTick queue' },
          { key: 'C', text: 'Timers phase' },
          { key: 'D', text: 'Close callbacks phase' },
        ],
        correctAnswers: ['B'],
        explanation: '`process.nextTick()` callbacks fire before Promise microtasks and before the Event Loop advances to the next phase.',
        commonMistakes: ['Confusing `process.nextTick` with `setImmediate` (which runs in the Check phase).'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Why is Node.js great for I/O-heavy APIs yet poor for CPU-intensive computations on the main thread?',
        sampleAnswer:
          'Node’s non-blocking event loop delegates network and disk I/O to OS kernels and libuv, serving thousands of concurrent connections with minimal memory overhead. However, because JS executes on one main thread, CPU-heavy work (large loops, sync hashing, video encoding) starves the event loop and stalls all other requests unless offloaded to Worker Threads or job queues.',
        keyPoints: ['Non-blocking I/O via libuv', 'Single main JS thread starvation on CPU work', 'Worker threads / queues solution'],
        commonMistakes: ['Saying Node cannot do multi-threading at all (ignoring `worker_threads`).'],
      },
    ],
  },
  {
    subjectSlug: 'node',
    title: 'EventEmitter, Streams, Buffers, CommonJS vs ESM & Performance',
    slug: 'node-streams-esm-performance',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Build memory-efficient file/network pipelines with Streams and Buffers, use EventEmitter, and compare CommonJS vs ES Modules.',
    tags: ['EventEmitter', 'streams', 'buffers', 'CommonJS', 'ESM', 'performance'],
    content: {
      explanation: `**Buffers:** Fixed-length raw binary memory allocations outside V8's heap, used for TCP streams and file I/O.

**Streams:** Process data chunk-by-chunk instead of loading entire files into RAM:
- Types: \`Readable\`, \`Writable\`, \`Duplex\`, \`Transform\`.
- Always prefer \`stream.pipeline(src, transform, dest)\` over \`.pipe()\` because \`pipeline\` properly propagates errors and destroys streams to prevent memory leaks.

**EventEmitter:** Observer pattern backbone of Node (\`on\`, \`once\`, \`emit\`, \`off\`). Always attach an \`'error'\` listener or unhandled errors crash the process.

**CommonJS vs ESM:**
- **CJS (\`require\` / \`module.exports\`):** Synchronous loading, dynamic requires, \`__dirname\` built-in.
- **ESM (\`import\` / \`export\`):** Asynchronous static analysis (enables tree-shaking), top-level \`await\`, standard across browser & Node.`,
      realWorldExamples: [
        {
          title: 'Streaming a 2GB CSV Export',
          scenario:
            'Using `fs.readFile` buffers 2GB into RAM and crashes Node. Streaming with `fs.createReadStream().pipe(res)` keeps memory flat at ~64KB.',
          takeaway: 'Use Streams + backpressure handling for large payloads.',
        },
      ],
      codeSnippets: [
        {
          title: 'Safe Stream Pipeline & EventEmitter',
          language: 'javascript',
          code: `import { pipeline } from 'stream/promises';
import fs from 'fs';
import zlib from 'zlib';

await pipeline(
  fs.createReadStream('logs.txt'),
  zlib.createGzip(),
  fs.createWriteStream('logs.txt.gz')
);`,
          explanation: '`stream/promises` `pipeline` handles backpressure and cleans up streams on error.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'How do you get `__dirname` inside an ES Module (`"type": "module"`) in Node.js?',
          hint: 'Look at `import.meta.url` or `import.meta.dirname` (Node 20.11+).',
          solution: 'In Node 20.11+, use `import.meta.dirname`. For broader compatibility, use `path.dirname(fileURLToPath(import.meta.url))`.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Using `.pipe()` without error listeners on intermediate streams.',
          reason: '`.pipe()` does not forward errors or close upstream streams on failure.',
          fix: 'Use `stream.pipeline(...)`.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Medium',
        questionFormat: 'single',
        prompt: 'What is the primary advantage of `stream.pipeline()` over `.pipe()` in Node.js?',
        options: [
          { key: 'A', text: 'It loads the entire file into a Buffer first' },
          { key: 'B', text: 'It automatically forwards errors and cleans up all streams on failure' },
          { key: 'C', text: 'It disables backpressure for higher speed' },
          { key: 'D', text: 'It only works with CommonJS' },
        ],
        correctAnswers: ['B'],
        explanation: '`pipeline()` prevents memory/file-descriptor leaks by destroying all streams when any stream errors or closes prematurely.',
        commonMistakes: ['Thinking `.pipe()` automatically propagates errors across chained streams.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'What is backpressure in Node.js Streams and how does `.pipe()` / `pipeline()` handle it?',
        sampleAnswer:
          'Backpressure occurs when a Readable stream produces chunks faster than a Writable stream can consume them (e.g., fast disk read to slow network client). When `writable.write(chunk)` returns `false`, the consumer buffer is full; `pipe`/`pipeline` automatically pauses the Readable stream and resumes it once the Writable emits the `drain` event.',
        keyPoints: ['Producer faster than consumer', '`.write()` returning false', '`drain` event resumes reading'],
        commonMistakes: ['Ignoring return value of `write()` in manual stream loops.'],
      },
    ],
  },

  // ==================== EXPRESS.JS ====================
  {
    subjectSlug: 'express',
    title: 'Express Fundamentals, Routing & Middleware Lifecycle',
    slug: 'express-routing-middleware',
    order: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 18,
    summary:
      'Master Express request/response lifecycle, middleware execution order, router modularity, and centralized error middleware.',
    tags: ['express', 'middleware', 'routing', 'error handling', 'REST'],
    content: {
      explanation: `Express is a minimalist pipeline of **middleware functions** \`(req, res, next)\`. When a request arrives, Express runs matching middleware in registration order until a handler sends a response (\`res.json\`, \`res.send\`) or passes an error to \`next(err)\`.

**Middleware Categories:**
1. **Application-level:** \`app.use(express.json())\`, \`morgan\`, \`helmet\`.
2. **Router-level:** Modular \`express.Router()\` mounted at \`/api/v1/topics\`.
3. **Error-handling middleware:** Must have **4 parameters** \`(err, req, res, next)\` and be registered **after** all routes.`,
      realWorldExamples: [
        {
          title: 'Async Error Forwarding Without Try/Catch Boilerplate',
          scenario:
            'In Express 4, rejected promises inside `async` route handlers hang or crash the process unless caught and passed to `next(err)`. Wrapping handlers with `asyncHandler` forwards all rejections cleanly to centralized `errorHandler`.',
          takeaway: 'Standardize error responses via `ApiError` + `asyncHandler` + 4-arg `errorHandler`.',
        },
      ],
      codeSnippets: [
        {
          title: 'Centralized Error Middleware Pattern',
          language: 'javascript',
          code: `export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}`,
          explanation: 'Express identifies error middleware strictly by its 4-argument signature.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Why must `notFound` and `errorHandler` middlewares be registered at the bottom of `app.js`?',
          hint: 'Think about top-to-bottom middleware matching.',
          solution: 'Express executes middleware in order. Registering `notFound` before route handlers would intercept valid routes as 404s.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Omitting the 4th `_next` parameter in `errorHandler(err, req, res)`.',
          reason: 'Express checks `fn.length === 4`; with 3 args it treats it as normal middleware and skips errors.',
          fix: 'Always keep `(err, req, res, next)` even if `next` is unused.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'How does Express distinguish an error-handling middleware from a standard middleware?',
        options: [
          { key: 'A', text: 'By naming the function `errorHandler`' },
          { key: 'B', text: 'By having exactly 4 parameters: `(err, req, res, next)`' },
          { key: 'C', text: 'By mounting it with `app.error()`' },
          { key: 'D', text: 'By returning a Promise' },
        ],
        correctAnswers: ['B'],
        explanation: 'Express inspects `Function.length`; 4 parameters signals error-handling middleware.',
        commonMistakes: ['Dropping `next` from the signature and wondering why errors are skipped.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Easy',
        prompt: 'Trace the Express `req`/`res` lifecycle from incoming HTTP request to centralized error response.',
        sampleAnswer:
          'An incoming request enters security/parsing middleware (`helmet`, `cors`, `express.json()`), hits rate limiting, and matches a mounted `Router`. Auth and validation middlewares run before the controller. If the controller succeeds, it returns JSON via `res.status().json()`. If an operational error is thrown or passed to `next(err)`, Express skips remaining normal middlewares and invokes the 4-argument `errorHandler`.',
        keyPoints: ['Top-down middleware order', 'Auth + validation gates', '`next(err)` jumps to 4-arg error handler'],
        commonMistakes: ['Sending two responses (calling `res.json` and then `next()`).'],
      },
    ],
  },
  {
    subjectSlug: 'express',
    title: 'JWT Authentication, Security, Rate Limiting & Validation',
    slug: 'express-jwt-security-validation',
    order: 2,
    difficulty: 'Intermediate',
    estimatedMinutes: 20,
    summary:
      'Secure REST APIs with stateless JWTs, RBAC authorization middleware, Helmet headers, rate limiting, and input validation.',
    tags: ['JWT', 'RBAC', 'helmet', 'rate-limit', 'validation', 'security'],
    content: {
      explanation: `**Stateless JWT Authentication:**
1. User logs in → server verifies \`bcrypt\` hash → signs JWT (\`header.payload.signature\`) with \`JWT_SECRET\`.
2. Client sends \`Authorization: Bearer <token>\`.
3. \`protect\` middleware verifies signature + expiry and attaches \`req.user\`.
4. \`authorize('admin')\` checks \`req.user.role\` for RBAC.

**Defense in Depth:**
- **Validation:** Use \`express-validator\` or \`Joi\` before controllers; never trust \`req.body\`.
- **Rate Limiting:** Throttle \`/auth/login\` and \`/api/*\` via \`express-rate-limit\` to mitigate brute-force and DoS attacks.
- **Headers & CORS:** Use \`helmet()\` and strict \`cors({ origin: CLIENT_URL })\`.`,
      realWorldExamples: [
        {
          title: 'Preventing Privilege Escalation on Registration',
          scenario:
            'If a controller blindly runs `User.create(req.body)`, an attacker can send `{ role: "admin" }`. Always destructure explicit fields and hardcode `role: "student"` on public registration.',
          takeaway: 'Whitelist fields explicitly in controllers and validators.',
        },
      ],
      codeSnippets: [
        {
          title: 'JWT Protect + RBAC Authorize Middleware',
          language: 'javascript',
          code: `export function authorize(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user?.role)) {
      return next(new ApiError(403, 'Forbidden: insufficient permissions'));
    }
    return next();
  };
}`,
          explanation: 'Composes cleanly after `protect`: `router.post("/admin/topics", protect, authorize("admin"), createTopic)`.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Why should JWT payloads NEVER contain sensitive fields like passwords or personal secrets?',
          hint: 'How is a JWT payload encoded?',
          solution: 'JWT payloads are Base64Url-encoded, NOT encrypted—anyone holding the token can decode the payload.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Returning `401` instead of `403` when an authenticated student accesses an admin route.',
          reason: '`401 Unauthorized` means unauthenticated; `403 Forbidden` means authenticated but lacks permission.',
          fix: 'Return 401 in `protect` and 403 in `authorize`.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'Which HTTP status code should RBAC middleware return when a logged-in student tries to call an admin-only endpoint?',
        options: [
          { key: 'A', text: '400 Bad Request' },
          { key: 'B', text: '401 Unauthorized' },
          { key: 'C', text: '403 Forbidden' },
          { key: 'D', text: '404 Not Found' },
        ],
        correctAnswers: ['C'],
        explanation: '403 Forbidden indicates the server understands who the user is, but they lack required role permissions.',
        commonMistakes: ['Conflating 401 and 403.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'Compare JWT stateless authentication vs server-side session cookies. What are the trade-offs?',
        sampleAnswer:
          'Session auth stores session IDs in Redis/DB and sends an HttpOnly cookie, making instant revocation trivial at the cost of a store lookup per request. Stateless JWTs embed signed claims in the token, scaling horizontally without shared session lookups, though revoking a compromised JWT before expiry requires a short TTL plus refresh-token rotation or a token blocklist.',
        keyPoints: ['Stateless verification vs server store lookup', 'Revocation trade-off', 'XSS vs CSRF cookie security'],
        commonMistakes: ['Saying JWT payloads are encrypted by default.'],
      },
    ],
  },

  // ==================== MONGODB ====================
  {
    subjectSlug: 'mongodb',
    title: 'Documents, Schema Design, Mongoose, Relationships & Population',
    slug: 'mongodb-schema-mongoose',
    order: 1,
    difficulty: 'Beginner',
    estimatedMinutes: 20,
    summary:
      'Design flexible BSON schemas in MongoDB, choose between embedding and referencing, and use Mongoose population & `.lean()`.',
    tags: ['mongodb', 'mongoose', 'schema design', 'population', 'embedding', 'SQL vs NoSQL'],
    content: {
      explanation: `MongoDB stores BSON documents inside collections. Unlike rigid relational tables, schemas are flexible—while **Mongoose** adds application-level validation, defaults, middleware hooks, and \`ObjectId\` references.

**Embedding vs Referencing:**
- **Embed** subdocuments when data is bounded, owned by one parent, and always read together (e.g., \`Topic.content.codeSnippets\`, \`QuizAttempt.answers\`).
- **Reference (\`ObjectId\`)** when entities grow unboundedly or are shared across many parents (e.g., \`Question.topic -> Topic\`, \`CodingSubmission.user -> User\`).

**Performance Tip:** Use \`.lean()\` on read-only Mongoose queries to return plain JS objects instead of heavy Mongoose hydrated documents.`,
      realWorldExamples: [
        {
          title: 'Why QuizAttempts Reference Questions Instead of Embedding Full Prompts Forever',
          scenario:
            'Each `QuizAttempt` stores `{ question: ObjectId, selectedOptions }` (referencing `Question`) while embedding small per-attempt snapshot metrics like `topicBreakdown`.',
          takeaway: 'Mix referencing for shared catalog data and embedding for snapshot analytics.',
        },
      ],
      codeSnippets: [
        {
          title: 'Mongoose Schema Ref & Lean Populate',
          language: 'javascript',
          code: `const topics = await Topic.find({ isPublished: true })
  .populate('subject', 'name slug category')
  .select('title slug difficulty subject')
  .lean();`,
          explanation: 'Projects only required fields and skips Mongoose document hydration via `.lean()`.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'When would embedding comments inside a `Post` document hit a MongoDB limit?',
          hint: 'Recall MongoDB’s maximum BSON document size.',
          solution: 'MongoDB caps single documents at 16MB; unbounded arrays (like thousands of comments or submissions) should live in their own collection referencing the parent.',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Using `.populate()` inside loops (N+1 query pattern).',
          reason: 'Triggers dozens of separate database round-trips.',
          fix: 'Populate in a single query or use `$lookup` inside an aggregation pipeline.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Easy',
        questionFormat: 'single',
        prompt: 'What does calling `.lean()` on a Mongoose `find()` query do?',
        options: [
          { key: 'A', text: 'Deletes null fields from MongoDB' },
          { key: 'B', text: 'Returns plain JavaScript objects instead of full Mongoose Documents for faster reads' },
          { key: 'C', text: 'Automatically creates a compound index' },
          { key: 'D', text: 'Enables multi-document ACID transactions' },
        ],
        correctAnswers: ['B'],
        explanation: '`.lean()` skips Mongoose change-tracking, getters, and methods, cutting memory and CPU overhead on read endpoints.',
        commonMistakes: ['Trying to call `.save()` on a `.lean()` result.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Medium',
        prompt: 'How do you decide between embedding vs referencing in MongoDB schema design?',
        sampleAnswer:
          'Embed when data has a 1:1 or bounded 1:few relationship, is accessed together with the parent, and rarely needs independent querying. Reference with `ObjectId` when relationships are 1:many (unbounded, risking the 16MB doc limit) or many:many, or when child documents are queried and updated independently.',
        keyPoints: ['16MB document limit', 'Access patterns (read together vs independent)', 'Cardinality & growth'],
        commonMistakes: ['Trying to normalize MongoDB identically to SQL 3NF without considering query patterns.'],
      },
    ],
  },
  {
    subjectSlug: 'mongodb',
    title: 'Indexing, Aggregation Pipeline, Transactions & Optimization',
    slug: 'mongodb-indexing-aggregation-transactions',
    order: 2,
    difficulty: 'Advanced',
    estimatedMinutes: 25,
    summary:
      'Accelerate queries with ESR compound indexes, analyze plans with explain(), build aggregation pipelines, and run ACID transactions.',
    tags: ['indexing', 'aggregation', 'transactions', 'explain', 'optimization'],
    content: {
      explanation: `**Indexing (B-Tree):** Without an index, MongoDB performs a slow \`COLLSCAN\` across every document. With an index, it uses \`IXSCAN\`.
- Follow the **ESR Rule** for compound indexes: **E**quality fields first, **S**ort fields second, **R**ange fields last.
- Inspect queries with \`.explain('executionStats')\`.

**Aggregation Pipeline:** Stages process documents sequentially: \`$match\` (filter early!) → \`$group\` → \`$lookup\` → \`$project\` → \`$sort\`.

**Multi-Document ACID Transactions:** Supported on MongoDB Replica Sets via \`session.withTransaction()\`. Use only when atomic updates across multiple documents/collections are strictly required (e.g., debit/credit or quiz + progress).`,
      realWorldExamples: [
        {
          title: 'Dashboard Weekly Activity Aggregation',
          scenario:
            'Counting topics completed per subject via `$match` + `$group` directly in MongoDB avoids fetching thousands of documents into Node memory.',
          takeaway: 'Push filtering and grouping into `$match` and `$group` inside MongoDB.',
        },
      ],
      codeSnippets: [
        {
          title: 'Aggregation Pipeline & Compound Index',
          language: 'javascript',
          code: `// Compound index following ESR: subject (Equality), isPublished (Equality), order (Sort)
topicSchema.index({ subject: 1, isPublished: 1, order: 1 });

const counts = await Topic.aggregate([
  { $match: { isPublished: true } },
  { $group: { _id: '$subject', totalTopics: { $sum: 1 } } },
]);`,
          explanation: 'Placing `$match` first lets MongoDB use the index before `$group` runs.',
        },
      ],
      practicalExercises: [
        {
          prompt: 'Why is putting `$match` *after* `$lookup` or `$unwind` an anti-pattern?',
          hint: 'Think about index utilization and intermediate document count.',
          solution: 'An early `$match` uses indexes and shrinks the working set before expensive joins (`$lookup`) or array expansion (`$unwind`).',
        },
      ],
      commonMistakes: [
        {
          mistake: 'Creating indexes on every single field blindly.',
          reason: 'Every extra index slows down `insert`/`update` writes and consumes RAM.',
          fix: 'Index fields used in frequent queries/sorts using compound ESR indexes.',
        },
      ],
    },
    mcqs: [
      {
        difficulty: 'Hard',
        questionFormat: 'single',
        prompt: 'According to the MongoDB ESR rule, in what order should fields appear in a compound index for `{ status: "active", createdAt: { $gte: date } }` sorted by `score: -1`?',
        options: [
          { key: 'A', text: '{ createdAt: 1, score: -1, status: 1 }' },
          { key: 'B', text: '{ status: 1, score: -1, createdAt: 1 }' },
          { key: 'C', text: '{ score: -1, createdAt: 1, status: 1 }' },
          { key: 'D', text: '{ status: 1, createdAt: 1, score: -1 }' },
        ],
        correctAnswers: ['B'],
        explanation: 'ESR = Equality (`status`) -> Sort (`score`) -> Range (`createdAt`).',
        commonMistakes: ['Putting the Range field before the Sort field, forcing an in-memory sort.'],
      },
    ],
    interviewQuestions: [
      {
        difficulty: 'Hard',
        prompt: 'How do you diagnose and fix a slow MongoDB query in production?',
        sampleAnswer:
          'First, run `.explain("executionStats")` to check whether it performs a `COLLSCAN` vs `IXSCAN` and compare `totalDocsExamined` to `nReturned`. Add a compound index following the ESR rule (Equality, Sort, Range), project only needed fields (covering index when possible), ensure `$match` leads aggregation pipelines, and use `.lean()` in Mongoose.',
        keyPoints: ['explain("executionStats")', 'COLLSCAN vs IXSCAN', 'ESR compound index & projection'],
        commonMistakes: ['Ignoring write amplification caused by over-indexing.'],
      },
    ],
  },
];
