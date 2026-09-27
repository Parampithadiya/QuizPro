import { User, QuizCategory, Quiz, QuizAttempt } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user_admin_1',
    name: 'Alex Vance (Admin)',
    firstName: 'Alex',
    lastName: 'Vance',
    contact: '+1-555-0199',
    username: 'alex_admin',
    password: 'adminpassword123',
    email: 'admin@quizpro.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    createdAt: '2026-01-15T09:00:00Z',
    status: 'active'
  },
  {
    id: 'user_regular_1',
    name: 'Sarah Connor',
    firstName: 'Sarah',
    lastName: 'Connor',
    contact: '+1-555-0142',
    username: 'sarah_c',
    password: 'password123',
    email: 'sarah@quizpro.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    createdAt: '2026-02-10T14:30:00Z',
    status: 'active'
  },
  {
    id: 'user_regular_2',
    name: 'David Miller',
    firstName: 'David',
    lastName: 'Miller',
    contact: '+1-555-0187',
    username: 'dmiller',
    password: 'password123',
    email: 'david@quizpro.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    createdAt: '2026-02-18T11:20:00Z',
    status: 'active'
  },
  {
    id: 'user_regular_3',
    name: 'Elena Rostova',
    firstName: 'Elena',
    lastName: 'Rostova',
    contact: '+1-555-0164',
    username: 'elena_r',
    password: 'password123',
    email: 'elena@quizpro.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
    createdAt: '2026-03-01T16:00:00Z',
    status: 'active'
  },
  {
    id: 'user_regular_4',
    name: 'Marcus Chen',
    firstName: 'Marcus',
    lastName: 'Chen',
    contact: '+1-555-0123',
    username: 'mchen',
    password: 'password123',
    email: 'marcus@quizpro.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    createdAt: '2026-03-05T08:45:00Z',
    status: 'active'
  }
];

export const INITIAL_CATEGORIES: QuizCategory[] = [
  {
    id: 'cat_webdev',
    name: 'Web & Software Engineering',
    description: 'Modern JavaScript, TypeScript, React ecosystem, and web performance.',
    icon: 'Code2',
    color: 'emerald'
  },
  {
    id: 'cat_science',
    name: 'Science & Technology',
    description: 'Physics, artificial intelligence, astronomy, and modern innovations.',
    icon: 'Atom',
    color: 'indigo'
  },
  {
    id: 'cat_math',
    name: 'Mathematics & Logic',
    description: 'Algorithmic thinking, discrete math, statistics, and mental challenges.',
    icon: 'Calculator',
    color: 'amber'
  },
  {
    id: 'cat_history',
    name: 'World History & Geography',
    description: 'Civilizations, geopolitical history, major discoveries, and landmarks.',
    icon: 'Globe2',
    color: 'rose'
  },
  {
    id: 'cat_general',
    name: 'General Knowledge & Trivia',
    description: 'Diverse trivia spanning pop culture, literature, nature, and arts.',
    icon: 'Sparkles',
    color: 'cyan'
  }
];

export const INITIAL_QUIZZES: Quiz[] = [
  {
    id: 'quiz_js_mastery',
    title: 'Modern JavaScript & React Deep Dive',
    description: 'Comprehensive 25-question assessment covering ES2024+, closures, event loop, React internals, and performance.',
    categoryId: 'cat_webdev',
    difficulty: 'Medium',
    timeLimitMinutes: 25,
    passingScorePercentage: 70,
    isPublished: true,
    createdByUserId: 'user_admin_1',
    createdByName: 'Alex Vance (Admin)',
    createdAt: '2026-02-01T10:00:00Z',
    questions: [
      {
        id: 'q_js_1',
        text: 'What will be the output of `console.log(typeof NaN)` in modern JavaScript?',
        options: ['"undefined"', '"number"', '"NaN"', '"object"'],
        correctOptionIndex: 1,
        explanation: 'In JavaScript (IEEE 754 standard), NaN is formally a numeric data type representing an unrepresentable value.',
        points: 10
      },
      {
        id: 'q_js_2',
        text: 'In the JavaScript event loop, which queue is drained first upon completion of the current synchronous call stack?',
        options: ['Macrotask queue (setTimeout)', 'Microtask queue (Promise, queueMicrotask)', 'RequestAnimationFrame queue', 'SetImmediate queue'],
        correctOptionIndex: 1,
        explanation: 'Microtasks are processed completely before any pending macrotask is taken off the queue.',
        points: 10
      },
      {
        id: 'q_js_3',
        text: 'Which React hook should be preferred when measuring DOM element layout synchronously before the browser paints?',
        options: ['useEffect', 'useLayoutEffect', 'useInsertionEffect', 'useDeferredValue'],
        correctOptionIndex: 1,
        explanation: 'useLayoutEffect fires synchronously after all DOM mutations and before browser paint, avoiding visual layout shifts.',
        points: 10
      },
      {
        id: 'q_js_4',
        text: 'What is the main advantage of `structuredClone()` over `JSON.parse(JSON.stringify(obj))` for deep copying objects?',
        options: [
          'It works only on plain strings',
          'It supports cyclic references, Dates, Sets, Maps, and ArrayBuffers',
          'It executes asynchronously via Web Workers',
          'It compresses data in memory'
        ],
        correctOptionIndex: 1,
        explanation: '`structuredClone()` preserves built-in types like Map, Set, Date, RegExp and correctly handles cyclic references.',
        points: 10
      },
      {
        id: 'q_js_5',
        text: 'What is the evaluated result of `0.1 + 0.2 === 0.3` in standard JavaScript?',
        options: ['true', 'false', 'Throws TypeError', 'NaN'],
        correctOptionIndex: 1,
        explanation: 'Due to IEEE 754 binary floating-point representation, 0.1 + 0.2 yields 0.30000000000000004.',
        points: 10
      },
      {
        id: 'q_js_6',
        text: 'What does the JavaScript `Object.freeze()` method do to an object?',
        options: [
          'Shallowly prevents adding, removing, or modifying properties',
          'Deeply freezes all nested objects recursively',
          'Converts the object to an immutable Map instance',
          'Deletes all enumerable keys'
        ],
        correctOptionIndex: 0,
        explanation: 'Object.freeze only freezes properties at the top level (shallow freeze); nested objects remain mutable unless manually frozen.',
        points: 10
      },
      {
        id: 'q_js_7',
        text: 'In React 18/19, what does the `useTransition` hook primarily facilitate?',
        options: [
          'CSS transition animations between routes',
          'Marking state updates as non-blocking background transitions',
          'Canceling ongoing fetch requests',
          'Synchronizing browser history'
        ],
        correctOptionIndex: 1,
        explanation: 'useTransition marks state updates as transitions, keeping the user interface responsive during heavy re-renders.',
        points: 10
      },
      {
        id: 'q_js_8',
        text: 'What is the behavior of the `nullish coalescing operator (??)` compared to the logical OR operator (`||`)?',
        options: [
          '`??` returns right-hand operand only if left is null or undefined',
          '`??` returns right-hand operand for 0, false, and empty string',
          '`??` parses numerical strings to integers',
          '`??` evaluates both operands eagerly in parallel'
        ],
        correctOptionIndex: 0,
        explanation: 'Unlike || which considers falsy values like 0, "", and false, ?? checks strictly for null or undefined.',
        points: 10
      },
      {
        id: 'q_js_9',
        text: 'Which statement accurately describes a JavaScript closure?',
        options: [
          'A method to close a WebSocket connection',
          'A function that retains access to its lexical scope even when invoked outside that scope',
          'A syntax error caused by unclosed parentheses',
          'A memory leak prevention mechanism'
        ],
        correctOptionIndex: 1,
        explanation: 'A closure is the combination of a function bundled together with references to its surrounding lexical environment.',
        points: 10
      },
      {
        id: 'q_js_10',
        text: 'What does `useId` generate in React?',
        options: [
          'A unique GUID for database primary keys',
          'A unique stable ID for accessibility attributes that is consistent between server and client',
          'A cryptographically secure random session token',
          'A component render counter'
        ],
        correctOptionIndex: 1,
        explanation: 'useId generates unique, stable IDs across SSR and client hydration to wire form inputs and aria labels.',
        points: 10
      },
      {
        id: 'q_js_11',
        text: 'What will `[] == ![]` evaluate to in JavaScript?',
        options: ['false', 'true', 'TypeError', 'undefined'],
        correctOptionIndex: 1,
        explanation: '![] evaluates to false. In abstract equality ([] == false), both convert to primitive numbers: Number([]) is 0 and Number(false) is 0, so 0 == 0 is true.',
        points: 10
      },
      {
        id: 'q_js_12',
        text: 'In TypeScript, what does the `unknown` type represent compared to `any`?',
        options: [
          'It completely turns off type checking like `any`',
          'It is a type-safe counterpart of `any` requiring type narrowing before performing operations',
          'It can only hold undefined or null',
          'It represents unreachable code paths'
        ],
        correctOptionIndex: 1,
        explanation: 'unknown indicates an arbitrary value where TypeScript enforces explicit type guards or assertions before usage.',
        points: 10
      },
      {
        id: 'q_js_13',
        text: 'What is the purpose of React\'s `useMemo` hook?',
        options: [
          'Caches the result of a calculation between re-renders',
          'Persists state to localStorage across browser tabs',
          'Memoizes child components to prevent render cycle execution',
          'Synchronizes state with external server workers'
        ],
        correctOptionIndex: 0,
        explanation: 'useMemo caches the evaluated result of an expensive calculation until dependencies change.',
        points: 10
      },
      {
        id: 'q_js_14',
        text: 'Which array method in JavaScript does NOT mutate the original array in place?',
        options: ['splice()', 'sort()', 'toSorted()', 'reverse()'],
        correctOptionIndex: 2,
        explanation: '`toSorted()` is an ECMAScript 2023 method that returns a new sorted copy without mutating the original array.',
        points: 10
      },
      {
        id: 'q_js_15',
        text: 'How does React determine if a hook\'s dependency array has changed?',
        options: ['Object.is() comparison algorithm', 'Strict deep equality recursion', 'JSON.stringify serialization', 'Loose abstract equality (==)'],
        correctOptionIndex: 0,
        explanation: 'React compares each dependency with its previous value using Object.is() shallow comparison.',
        points: 10
      },
      {
        id: 'q_js_16',
        text: 'What is the key characteristic of a `WeakMap` in JavaScript?',
        options: [
          'Keys can be primitive numbers or strings',
          'Keys must be objects (or non-registered symbols) and are held weakly, permitting garbage collection',
          'It provides a .size property and is fully iterable with for..of',
          'It writes data to disk cache'
        ],
        correctOptionIndex: 1,
        explanation: 'WeakMap keys are weakly held, meaning if no other references to a key object exist, it is safely collected by GC.',
        points: 10
      },
      {
        id: 'q_js_17',
        text: 'What problem does the React `key` prop solve when rendering lists of elements?',
        options: [
          'Encrypts DOM elements for security',
          'Helps React identify which items have changed, been added, or removed for efficient reconciliation',
          'Styles the element automatically in CSS',
          'Assigns HTML ID attributes to each node'
        ],
        correctOptionIndex: 1,
        explanation: 'Keys provide a stable identity across renders, allowing the diffing algorithm to preserve or mutate corresponding DOM nodes correctly.',
        points: 10
      },
      {
        id: 'q_js_18',
        text: 'What will `console.log(1 + 2 + "3")` output in JavaScript?',
        options: ['"123"', '"33"', '"6"', 'NaN'],
        correctOptionIndex: 1,
        explanation: 'Addition evaluates left-to-right: 1 + 2 equals 3, then 3 + "3" performs string concatenation yielding "33".',
        points: 10
      },
      {
        id: 'q_js_19',
        text: 'In modern browsers, what does `requestIdleCallback` permit developers to do?',
        options: [
          'Schedule low-priority background work when the browser main thread is idle',
          'Force instant GPU shader recompilation',
          'Pause JavaScript execution for a specified sleep duration',
          'Capture screenshots of hidden tabs'
        ],
        correctOptionIndex: 0,
        explanation: '`requestIdleCallback` queues a function to run during idle periods at the end of a frame without impacting critical user interactions.',
        points: 10
      },
      {
        id: 'q_js_20',
        text: 'What is the difference between `Promise.all` and `Promise.allSettled`?',
        options: [
          '`Promise.all` rejects immediately upon any rejection, while `Promise.allSettled` waits for all to resolve or reject',
          '`Promise.allSettled` executes promises sequentially one after another',
          '`Promise.all` only works with synchronous functions',
          '`Promise.allSettled` discards all rejected outcomes'
        ],
        correctOptionIndex: 0,
        explanation: 'Promise.all short-circuits on the first rejection, whereas Promise.allSettled resolves with an array describing the outcome of every promise.',
        points: 10
      },
      {
        id: 'q_js_21',
        text: 'What is the primary purpose of the `Symbol` primitive type in JavaScript?',
        options: [
          'To generate guaranteed unique, immutable identifiers often used as object property keys',
          'To format currency values',
          'To represent floating-point mathematical matrices',
          'To create shared global strings'
        ],
        correctOptionIndex: 0,
        explanation: 'Symbols are unique and immutable primitives used to avoid key collisions on objects and define well-known language behaviors.',
        points: 10
      },
      {
        id: 'q_js_22',
        text: 'In React, what occurs if you invoke `setState(prev => prev + 1)` multiple times in the same synthetic event handler?',
        options: [
          'React batches the updates and calls the updater functions sequentially with the previous state',
          'The browser crashes with a stack overflow error',
          'Only the last setState execution takes effect, dropping all earlier ones',
          'The component immediately re-renders multiple times synchronously'
        ],
        correctOptionIndex: 0,
        explanation: 'Functional state updaters queue in order, ensuring that each receives the freshly computed state from the preceding updater in the batch.',
        points: 10
      },
      {
        id: 'q_js_23',
        text: 'What does the HTTP header `Content-Security-Policy (CSP)` primarily protect web applications against?',
        options: [
          'Cross-Site Scripting (XSS) and unauthorized code injection attacks',
          'DDoS volume floods',
          'SQL injection in database drivers',
          'Slow network latency'
        ],
        correctOptionIndex: 0,
        explanation: 'CSP restricts the domains from which scripts, images, and other resources can be loaded or executed, mitigating XSS risks.',
        points: 10
      },
      {
        id: 'q_js_24',
        text: 'Which statement is true regarding JavaScript generator functions (`function*`)?',
        options: [
          'They return an Iterator object and can yield execution control back to the caller multiple times',
          'They run on a separate CPU thread',
          'They cannot accept parameters once started',
          'They always execute synchronously without pausing'
        ],
        correctOptionIndex: 0,
        explanation: 'Generators can pause their execution with `yield` and resume with `.next()`, maintaining state between invocations.',
        points: 10
      },
      {
        id: 'q_js_25',
        text: 'What does Tree Shaking refer to in modern bundlers like Vite, Rollup, and Webpack?',
        options: [
          'The dead-code elimination process that removes unused ES module exports from the final bundle',
          'Converting CSS files into JavaScript strings',
          'Restructuring the DOM tree during paint cycles',
          'Encrypting code for production obfuscation'
        ],
        correctOptionIndex: 0,
        explanation: 'Tree shaking analyzes static ES module import/export graphs to prune unused code paths, drastically reducing production bundle size.',
        points: 10
      }
    ]
  },
  {
    id: 'quiz_ai_science',
    title: 'Frontiers of Science & Artificial Intelligence',
    description: 'A 25-question journey through machine learning foundations, transformer models, quantum mechanics, and physics.',
    categoryId: 'cat_science',
    difficulty: 'Hard',
    timeLimitMinutes: 25,
    passingScorePercentage: 60,
    isPublished: true,
    createdByUserId: 'user_admin_1',
    createdByName: 'Alex Vance (Admin)',
    createdAt: '2026-02-12T14:00:00Z',
    questions: [
      {
        id: 'q_sci_1',
        text: 'What mechanism in Transformer neural architectures allows models to weigh token importance regardless of sequence distance?',
        options: ['Backpropagation through time (BPTT)', 'Multi-Head Self-Attention', 'Convolutional stride', 'Gradient clipping'],
        correctOptionIndex: 1,
        explanation: 'Self-attention calculates pairwise contextual affinity scores between tokens simultaneously.',
        points: 10
      },
      {
        id: 'q_sci_2',
        text: 'Which celestial telescope launched in late 2021 observes the deep universe primarily in high-resolution infrared wavelengths?',
        options: ['Hubble Space Telescope', 'James Webb Space Telescope (JWST)', 'Chandra X-ray Observatory', 'Spitzer Telescope'],
        correctOptionIndex: 1,
        explanation: 'JWST is an infrared space telescope stationed at the Sun-Earth L2 Lagrange point.',
        points: 10
      },
      {
        id: 'q_sci_3',
        text: 'In quantum physics, what phenomenon describes particles being interconnected such that measuring one instantly defines another?',
        options: ['Quantum Entanglement', 'Quantum Tunneling', 'Superposition decay', 'Quantum Annealing'],
        correctOptionIndex: 0,
        explanation: 'Quantum Entanglement was famously referenced by Albert Einstein as "spooky action at a distance".',
        points: 10
      },
      {
        id: 'q_sci_4',
        text: 'What does the "temperature" hyperparameter regulate during Large Language Model token sampling?',
        options: ['Hardware thermal throttling', 'The sharpness/entropy of the softmax probability distribution over vocabulary', 'Context window length', 'Learning rate'],
        correctOptionIndex: 1,
        explanation: 'Lower temperature makes probability distribution sharper (deterministic), while higher temperature flattens it for diversity.',
        points: 10
      },
      {
        id: 'q_sci_5',
        text: 'What is the vanishing gradient problem in deep artificial neural networks?',
        options: [
          'Gradients become exponentially small as backpropagation flows to early layers, preventing them from learning',
          'Weights in the network suddenly drop to zero',
          'The loss function oscillates without converging',
          'Training dataset examples are deleted accidentally'
        ],
        correctOptionIndex: 0,
        explanation: 'Repeated multiplication of small derivatives (e.g. via sigmoid/tanh activations) causes gradients to vanish in early layers.',
        points: 10
      },
      {
        id: 'q_sci_6',
        text: 'Which subatomic particle carries no electric charge and is located within atomic nuclei alongside protons?',
        options: ['Electron', 'Neutron', 'Positron', 'Muon'],
        correctOptionIndex: 1,
        explanation: 'Neutrons are neutral nucleons discovered by James Chadwick in 1932.',
        points: 10
      },
      {
        id: 'q_sci_7',
        text: 'In machine learning, what does the technique known as RLHF stand for?',
        options: [
          'Reinforcement Learning from Human Feedback',
          'Recursive Linear Heuristic Function',
          'Residual Layered Hyperplane Filter',
          'Regularized Loss with High Frequency'
        ],
        correctOptionIndex: 0,
        explanation: 'RLHF aligns foundation model outputs with human intent, safety guidelines, and preferences.',
        points: 10
      },
      {
        id: 'q_sci_8',
        text: 'What is the speed of light in a vacuum (approximate value in meters per second)?',
        options: ['300,000 m/s', '3,000,000 m/s', '299,792,458 m/s', '150,000,000 m/s'],
        correctOptionIndex: 2,
        explanation: 'The speed of light in vacuum is defined exactly as 299,792,458 meters per second (approx. 3.0 x 10^8 m/s).',
        points: 10
      },
      {
        id: 'q_sci_9',
        text: 'What mathematical theorem asserts that any continuous function can be approximated by a feedforward neural network?',
        options: ['Universal Approximation Theorem', 'Central Limit Theorem', 'Bayes Theorem', 'No Free Lunch Theorem'],
        correctOptionIndex: 0,
        explanation: 'The Universal Approximation Theorem proves that a feedforward network with a single hidden layer can approximate continuous functions.',
        points: 10
      },
      {
        id: 'q_sci_10',
        text: 'In genetics, what four nitrogenous bases compose the structural code of DNA?',
        options: [
          'Adenine, Thymine, Cytosine, Guanine',
          'Adenine, Uracil, Cytosine, Guanine',
          'Alanine, Threonine, Cysteine, Glycine',
          'Ribose, Phosphate, Purine, Pyrimidine'
        ],
        correctOptionIndex: 0,
        explanation: 'DNA consists of Adenine (A), Thymine (T), Cytosine (C), and Guanine (G). RNA uses Uracil (U) instead of Thymine.',
        points: 10
      },
      {
        id: 'q_sci_11',
        text: 'What does "overfitting" mean in statistical modeling and machine learning?',
        options: [
          'A model learns training noise and specific details too well, failing to generalize to unseen test data',
          'A model has too few parameters to capture underlying patterns',
          'The training batch size exceeds GPU memory capacity',
          'The model trains in fewer epochs than expected'
        ],
        correctOptionIndex: 0,
        explanation: 'Overfitting occurs when high model capacity fits training data noise, resulting in poor generalizability.',
        points: 10
      },
      {
        id: 'q_sci_12',
        text: 'What fundamental equation relates energy (E), mass (m), and the speed of light (c) in special relativity?',
        options: ['E = mc²', 'F = ma', 'PV = nRT', 'λ = h/p'],
        correctOptionIndex: 0,
        explanation: 'Albert Einstein\'s mass-energy equivalence equation is E = mc².',
        points: 10
      },
      {
        id: 'q_sci_13',
        text: 'In diffusion models used for AI image generation, what does the reverse diffusion process do?',
        options: [
          'Gradually removes noise step-by-step to reconstruct or generate a clean coherent image',
          'Adds Gaussian noise to destroy image pixels',
          'Converts vector graphics to raster bit patterns',
          'Compresses images using JPEG quantization'
        ],
        correctOptionIndex: 0,
        explanation: 'Diffusion models train a network to iteratively predict and subtract noise from a Gaussian noise distribution.',
        points: 10
      },
      {
        id: 'q_sci_14',
        text: 'Which planet in our solar system has the highest surface temperature despite not being closest to the Sun?',
        options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
        correctOptionIndex: 1,
        explanation: 'Venus has an intense runaway greenhouse effect due to its thick carbon dioxide atmosphere, with surface temperatures averaging ~465°C.',
        points: 10
      },
      {
        id: 'q_sci_15',
        text: 'What does the term "Perplexity" indicate in evaluation of statistical language models?',
        options: [
          'The exponentiated cross-entropy loss, quantifying how well the model predicts a sample',
          'The physical heat dissipation during inferencing',
          'The number of grammatical errors per paragraph',
          'The time latency in milliseconds per token'
        ],
        correctOptionIndex: 0,
        explanation: 'Lower perplexity signifies that the language model is less surprised by the test dataset and assigns higher probabilities to actual tokens.',
        points: 10
      },
      {
        id: 'q_sci_16',
        text: 'What is the primary thermodynamic concept described by the Second Law of Thermodynamics?',
        options: [
          'The entropy of an isolated system always increases or remains constant over time',
          'Energy cannot be created or destroyed',
          'At absolute zero, entropy is exactly zero',
          'Force is proportional to rate of change of momentum'
        ],
        correctOptionIndex: 0,
        explanation: 'The Second Law states that natural spontaneous processes increase total entropy (disorder) in an isolated system.',
        points: 10
      },
      {
        id: 'q_sci_17',
        text: 'In computer vision, what is the primary role of a convolutional kernel/filter?',
        options: [
          'Extract spatial feature maps (edges, textures, shapes) through mathematical convolution',
          'Sort pixels alphabetically',
          'Increase the image file compression ratio',
          'Crop the image to a square aspect ratio'
        ],
        correctOptionIndex: 0,
        explanation: 'Convolution kernels slide over input arrays to detect local spatial hierarchies like lines, edges, and textures.',
        points: 10
      },
      {
        id: 'q_sci_18',
        text: 'What is the event horizon of a black hole?',
        options: [
          'The boundary beyond which nothing, not even light, can escape the gravitational pull',
          'The physical solid surface of the singularity',
          'The accretion disk glow visible in telescopes',
          'The orbital path of the nearest orbiting star'
        ],
        correctOptionIndex: 0,
        explanation: 'The event horizon is the threshold where the escape velocity equals the speed of light.',
        points: 10
      },
      {
        id: 'q_sci_19',
        text: 'What does LoRA (Low-Rank Adaptation) accomplish in parameter-efficient fine-tuning (PEFT)?',
        options: [
          'Freezes base weights and decomposes parameter updates into low-rank matrices, saving memory',
          'Reduces model vocabulary to 1,000 words',
          'Deletes 90% of model layers',
          'Quantizes model weights from 16-bit to 1-bit'
        ],
        correctOptionIndex: 0,
        explanation: 'LoRA injects trainable rank decomposition matrices into Transformer attention layers, reducing trainable parameters by over 99%.',
        points: 10
      },
      {
        id: 'q_sci_20',
        text: 'Which organelle in eukaryotic cells is commonly nicknamed the "powerhouse of the cell" due to ATP synthesis?',
        options: ['Mitochondria', 'Endoplasmic Reticulum', 'Golgi Apparatus', 'Ribosome'],
        correctOptionIndex: 0,
        explanation: 'Mitochondria generate most of the chemical energy required by cells through oxidative phosphorylation.',
        points: 10
      },
      {
        id: 'q_sci_21',
        text: 'What is a "zero-shot learning" capability in foundation AI models?',
        options: [
          'The model performs a task without having received explicit training examples for that exact task beforehand',
          'The model requires zero computational power to run',
          'The model generates responses with zero latency',
          'The model has zero parameters'
        ],
        correctOptionIndex: 0,
        explanation: 'Zero-shot inference relies on prior generalized semantic representations to execute tasks based purely on prompt descriptions.',
        points: 10
      },
      {
        id: 'q_sci_22',
        text: 'What famous principle by Werner Heisenberg states that one cannot simultaneously know both the precise position and momentum of a particle?',
        options: ['Uncertainty Principle', 'Exclusion Principle', 'Equivalence Principle', 'Superposition Principle'],
        correctOptionIndex: 0,
        explanation: 'Heisenberg\'s Uncertainty Principle is a fundamental limit in quantum mechanics: Δx * Δp ≥ ℏ/2.',
        points: 10
      },
      {
        id: 'q_sci_23',
        text: 'What does the term "Hallucination" mean in the context of Large Language Models?',
        options: [
          'Generating factually incorrect or ungrounded assertions while sounding confident and fluent',
          'Generating visual imagery in text format',
          'Overheating the GPU cluster',
          'Refusing to answer user queries'
        ],
        correctOptionIndex: 0,
        explanation: 'Hallucination occurs when generative models synthesize plausible-sounding yet false or non-existent facts.',
        points: 10
      },
      {
        id: 'q_sci_24',
        text: 'Which gas makes up approximately 78% of Earth\'s atmosphere?',
        options: ['Nitrogen', 'Oxygen', 'Argon', 'Carbon Dioxide'],
        correctOptionIndex: 0,
        explanation: 'Earth\'s atmosphere is roughly 78% Nitrogen (N2), 21% Oxygen (O2), 0.9% Argon, and trace amounts of other gases.',
        points: 10
      },
      {
        id: 'q_sci_25',
        text: 'What is the primary function of the activation function (e.g. ReLU, GELU, SwiGLU) in artificial neural networks?',
        options: [
          'Introduce non-linearity so the network can learn complex arbitrary decision boundaries',
          'Normalize input images to 0-255 range',
          'Save model weights to disk format',
          'Limit the number of neurons per layer'
        ],
        correctOptionIndex: 0,
        explanation: 'Without non-linear activation functions, a multi-layer neural network would collapse into a single linear transformation.',
        points: 10
      }
    ]
  },
  {
    id: 'quiz_math_puzzles',
    title: 'Mental Math, Probability & Logic Puzzles',
    description: '25 rapid-fire analytical puzzles testing Bayes probability, combinatorial logic, geometry, and mental arithmetic.',
    categoryId: 'cat_math',
    difficulty: 'Medium',
    timeLimitMinutes: 25,
    passingScorePercentage: 70,
    isPublished: true,
    createdByUserId: 'user_regular_1',
    createdByName: 'Sarah Connor',
    createdAt: '2026-03-02T11:00:00Z',
    questions: [
      {
        id: 'q_math_1',
        text: 'In the classic Monty Hall problem with 3 doors, what is your probability of winning if you SWITCH doors after the host opens a goat door?',
        options: ['1/3 (33.3%)', '1/2 (50.0%)', '2/3 (66.7%)', '3/4 (75.0%)'],
        correctOptionIndex: 2,
        explanation: 'Your original door choice held a 1/3 chance of being correct. The remaining unopened door inherits the full remaining 2/3 probability.',
        points: 10
      },
      {
        id: 'q_math_2',
        text: 'What is the sum of all interior angles of a regular hexagon?',
        options: ['540 degrees', '720 degrees', '900 degrees', '360 degrees'],
        correctOptionIndex: 1,
        explanation: 'Formula: (n - 2) * 180°. For n=6: (6 - 2) * 180° = 4 * 180° = 720°.',
        points: 10
      },
      {
        id: 'q_math_3',
        text: 'If 5 machines take 5 minutes to make 5 widgets, how many minutes would 100 machines take to make 100 widgets?',
        options: ['100 minutes', '20 minutes', '5 minutes', '1 minute'],
        correctOptionIndex: 2,
        explanation: '1 machine produces 1 widget in 5 minutes. Operating in parallel, 100 machines produce 100 widgets in the same 5 minutes.',
        points: 10
      },
      {
        id: 'q_math_4',
        text: 'What is the prime number immediately following 29?',
        options: ['31', '33', '35', '37'],
        correctOptionIndex: 0,
        explanation: '31 is only divisible by 1 and 31, making it the prime number directly following 29.',
        points: 10
      },
      {
        id: 'q_math_5',
        text: 'A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?',
        options: ['$0.10', '$0.05', '$0.01', '$0.15'],
        correctOptionIndex: 1,
        explanation: 'Let ball = x. Bat = x + 1.00. x + (x + 1.00) = 1.10 => 2x = 0.10 => x = $0.05.',
        points: 10
      },
      {
        id: 'q_math_6',
        text: 'What is the value of 8! / 6! (8 factorial divided by 6 factorial)?',
        options: ['48', '56', '64', '72'],
        correctOptionIndex: 1,
        explanation: '8! / 6! = (8 * 7 * 6!) / 6! = 8 * 7 = 56.',
        points: 10
      },
      {
        id: 'q_math_7',
        text: 'What is the probability of rolling a total sum of 7 with two fair 6-sided dice?',
        options: ['1/6 (6/36)', '1/12 (3/36)', '5/36', '7/36'],
        correctOptionIndex: 0,
        explanation: 'Combinations producing 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) = 6 pairs out of 36 possibilities = 6/36 = 1/6.',
        points: 10
      },
      {
        id: 'q_math_8',
        text: 'What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, 13, 21, ...?',
        options: ['29', '34', '35', '42'],
        correctOptionIndex: 1,
        explanation: 'Each Fibonacci term is the sum of the preceding two: 13 + 21 = 34.',
        points: 10
      },
      {
        id: 'q_math_9',
        text: 'If a car travels 60 miles at 30 mph, and then travels 60 miles at 60 mph, what is its average speed for the entire 120-mile trip?',
        options: ['45 mph', '40 mph', '50 mph', '42 mph'],
        correctOptionIndex: 1,
        explanation: 'Time 1 = 60/30 = 2 hours. Time 2 = 60/60 = 1 hour. Total time = 3 hours. Average speed = 120 miles / 3 hours = 40 mph.',
        points: 10
      },
      {
        id: 'q_math_10',
        text: 'What is the square root of 10,000?',
        options: ['10', '100', '1,000', '500'],
        correctOptionIndex: 1,
        explanation: '100 * 100 = 10,000.',
        points: 10
      },
      {
        id: 'q_math_11',
        text: 'In how many different orders can 4 books be arranged on a single shelf?',
        options: ['12', '16', '24', '48'],
        correctOptionIndex: 2,
        explanation: '4! = 4 * 3 * 2 * 1 = 24 arrangements.',
        points: 10
      },
      {
        id: 'q_math_12',
        text: 'If 2^x = 64, what is the value of x?',
        options: ['5', '6', '7', '8'],
        correctOptionIndex: 1,
        explanation: '2^1=2, 2^2=4, 2^3=8, 2^4=16, 2^5=32, 2^6=64. Therefore, x = 6.',
        points: 10
      },
      {
        id: 'q_math_13',
        text: 'What is the median of this dataset: [3, 7, 9, 12, 15, 18, 21]?',
        options: ['9', '12', '15', '11'],
        correctOptionIndex: 1,
        explanation: 'With 7 numbers sorted in ascending order, the median is the 4th value: 12.',
        points: 10
      },
      {
        id: 'q_math_14',
        text: 'What is the perimeter of a rectangle with length 14 cm and width 6 cm?',
        options: ['40 cm', '84 cm', '20 cm', '48 cm'],
        correctOptionIndex: 0,
        explanation: 'Perimeter = 2 * (length + width) = 2 * (14 + 6) = 2 * 20 = 40 cm.',
        points: 10
      },
      {
        id: 'q_math_15',
        text: 'If log10(x) = 3, what is x?',
        options: ['30', '300', '1,000', '10,000'],
        correctOptionIndex: 2,
        explanation: 'By definition of logarithms, 10^3 = 1,000.',
        points: 10
      },
      {
        id: 'q_math_16',
        text: 'A shirt is on sale with a 20% discount. The discounted price is $40. What was its original price?',
        options: ['$48', '$50', '$52', '$60'],
        correctOptionIndex: 1,
        explanation: 'Discounted price is 80% (0.80) of original. Original = $40 / 0.80 = $50.',
        points: 10
      },
      {
        id: 'q_math_17',
        text: 'What is the binary representation of decimal number 13?',
        options: ['1011', '1101', '1110', '1100'],
        correctOptionIndex: 1,
        explanation: '13 = 8 + 4 + 0 + 1 = 1101 in binary.',
        points: 10
      },
      {
        id: 'q_math_18',
        text: 'What is the hypotenuse of a right-angled triangle with legs of length 9 and 12?',
        options: ['13', '14', '15', '16'],
        correctOptionIndex: 2,
        explanation: 'Pythagorean theorem: c² = 9² + 12² = 81 + 144 = 225. c = √225 = 15.',
        points: 10
      },
      {
        id: 'q_math_19',
        text: 'If you flip a fair coin 3 times, what is the probability of getting exactly 2 heads?',
        options: ['1/8', '2/8', '3/8', '4/8'],
        correctOptionIndex: 2,
        explanation: 'Possible 3-coin outcomes = 8. Outcomes with exactly 2 heads: HHT, HTH, THH (3 total). Probability = 3/8.',
        points: 10
      },
      {
        id: 'q_math_20',
        text: 'What is 15% of 240?',
        options: ['32', '36', '38', '40'],
        correctOptionIndex: 1,
        explanation: '10% of 240 is 24; 5% is 12. 24 + 12 = 36.',
        points: 10
      },
      {
        id: 'q_math_21',
        text: 'What is the slope of the line given by equation 2x + 4y = 8?',
        options: ['-1/2', '2', '-2', '1/2'],
        correctOptionIndex: 0,
        explanation: 'Rearranging to y = mx + b: 4y = -2x + 8 => y = -1/2 x + 2. The slope m is -1/2.',
        points: 10
      },
      {
        id: 'q_math_22',
        text: 'How many degrees does the minute hand of a clock rotate in 25 minutes?',
        options: ['120°', '150°', '180°', '90°'],
        correctOptionIndex: 1,
        explanation: 'In 60 minutes, the minute hand completes 360°. That is 6° per minute. In 25 minutes: 25 * 6° = 150°.',
        points: 10
      },
      {
        id: 'q_math_23',
        text: 'What is the smallest positive integer that is divisible by both 6 and 8?',
        options: ['12', '16', '24', '48'],
        correctOptionIndex: 2,
        explanation: 'LCM(6, 8) = 24.',
        points: 10
      },
      {
        id: 'q_math_24',
        text: 'What is the derivative of f(x) = 5x³ with respect to x?',
        options: ['15x²', '10x²', '15x', '5x²'],
        correctOptionIndex: 0,
        explanation: 'Power rule: d/dx(a*x^n) = a * n * x^(n-1). 5 * 3 * x^(3-1) = 15x².',
        points: 10
      },
      {
        id: 'q_math_25',
        text: 'If a circle has a radius of 7 cm, what is its approximate circumference (using π ≈ 22/7)?',
        options: ['22 cm', '44 cm', '88 cm', '154 cm'],
        correctOptionIndex: 1,
        explanation: 'Circumference = 2 * π * r = 2 * (22/7) * 7 = 44 cm.',
        points: 10
      }
    ]
  },
  {
    id: 'quiz_world_history',
    title: 'World Civilizations & Historic Turning Points',
    description: '25-question examination on ancient empires, the Renaissance, major treaties, and geopolitical transformations.',
    categoryId: 'cat_history',
    difficulty: 'Easy',
    timeLimitMinutes: 20,
    passingScorePercentage: 60,
    isPublished: true,
    createdByUserId: 'user_admin_1',
    createdByName: 'Alex Vance (Admin)',
    createdAt: '2026-01-20T12:00:00Z',
    questions: [
      {
        id: 'q_hist_1',
        text: 'Which ancient wonder was located in Alexandria, Egypt, guiding Mediterranean mariners?',
        options: ['The Colossus of Rhodes', 'The Lighthouse of Alexandria (Pharos)', 'The Hanging Gardens', 'The Temple of Artemis'],
        correctOptionIndex: 1,
        explanation: 'The Pharos of Alexandria was built by the Ptolemaic Kingdom around 280 BC.',
        points: 10
      },
      {
        id: 'q_hist_2',
        text: 'Which famous trade route historically linked China to the Mediterranean world?',
        options: ['The Amber Road', 'The Silk Road', 'The Trans-Saharan Route', 'The Royal Road'],
        correctOptionIndex: 1,
        explanation: 'The Silk Road was an expansive network of Eurasian overland and maritime trade routes.',
        points: 10
      },
      {
        id: 'q_hist_3',
        text: 'What was the code of laws formulated in ancient Babylon around 1754 BC known as?',
        options: ['The Justinian Code', 'The Magna Carta', 'The Code of Hammurabi', 'The Twelve Tables'],
        correctOptionIndex: 2,
        explanation: 'The Code of Hammurabi is one of the oldest deciphered comprehensive legal codes.',
        points: 10
      },
      {
        id: 'q_hist_4',
        text: 'In which year did Christopher Columbus reach the Americas?',
        options: ['1492', '1453', '1517', '1588'],
        correctOptionIndex: 0,
        explanation: 'Columbus sailed across the Atlantic with three ships, making landfall in 1492.',
        points: 10
      },
      {
        id: 'q_hist_5',
        text: 'Who was the first Emperor of a unified China and oversaw construction of the Terracotta Army?',
        options: ['Qin Shi Huang', 'Kublai Khan', 'Sun Yat-sen', 'Emperor Wu of Han'],
        correctOptionIndex: 0,
        explanation: 'Qin Shi Huang unified the warring states in 221 BC and established the Qin Dynasty.',
        points: 10
      },
      {
        id: 'q_hist_6',
        text: 'Which European period from the 14th to 17th centuries marked a cultural rebirth of classical learning and arts?',
        options: ['The Middle Ages', 'The Renaissance', 'The Industrial Revolution', 'The Belle Époque'],
        correctOptionIndex: 1,
        explanation: 'The Renaissance began in Florence, Italy, and spread across Europe.',
        points: 10
      },
      {
        id: 'q_hist_7',
        text: 'What major historic document was signed by King John of England at Runnymede in 1215?',
        options: ['The Magna Carta', 'The Declaration of the Rights of Man', 'The Treaty of Utrecht', 'The Bill of Rights'],
        correctOptionIndex: 0,
        explanation: 'The Magna Carta established that everyone, even the monarch, is subject to the rule of law.',
        points: 10
      },
      {
        id: 'q_hist_8',
        text: 'Which ancient civilization constructed the architectural complex of Machu Picchu high in the Andes mountains?',
        options: ['The Aztec Empire', 'The Inca Empire', 'The Maya Civilization', 'The Olmec Civilization'],
        correctOptionIndex: 1,
        explanation: 'Machu Picchu was built in the 15th century by the Inca Empire under Pachacuti.',
        points: 10
      },
      {
        id: 'q_hist_9',
        text: 'What fortress and political prison was stormed in Paris on July 14, 1789, igniting the French Revolution?',
        options: ['The Bastille', 'The Tuileries Palace', 'The Conciergerie', 'Versailles'],
        correctOptionIndex: 0,
        explanation: 'The storming of the Bastille symbolized the uprising against royal tyranny and is commemorated on Bastille Day.',
        points: 10
      },
      {
        id: 'q_hist_10',
        text: 'Who invented the movable-type printing press in Europe around 1440, revolutionizing information dissemination?',
        options: ['Johannes Gutenberg', 'Leonardo da Vinci', 'Galileo Galilei', 'Isaac Newton'],
        correctOptionIndex: 0,
        explanation: 'Gutenberg\'s press in Mainz allowed rapid mass production of books, starting with the Gutenberg Bible.',
        points: 10
      },
      {
        id: 'q_hist_11',
        text: 'Which city served as the capital of the Eastern Roman (Byzantine) Empire before falling to the Ottomans in 1453?',
        options: ['Constantinople', 'Athens', 'Alexandria', 'Rome'],
        correctOptionIndex: 0,
        explanation: 'Constantinople (modern-day Istanbul) was captured by Sultan Mehmed II in 1453.',
        points: 10
      },
      {
        id: 'q_hist_12',
        text: 'Who was the primary author of the American Declaration of Independence in 1776?',
        options: ['Thomas Jefferson', 'George Washington', 'Benjamin Franklin', 'Alexander Hamilton'],
        correctOptionIndex: 0,
        explanation: 'Thomas Jefferson was chosen by the Committee of Five to draft the Declaration of Independence.',
        points: 10
      },
      {
        id: 'q_hist_13',
        text: 'Which treaty signed in 1919 officially brought an end to World War I?',
        options: ['The Treaty of Versailles', 'The Treaty of Paris', 'The Treaty of Ghent', 'The Treaty of Brest-Litovsk'],
        correctOptionIndex: 0,
        explanation: 'The Treaty of Versailles was negotiated at the Paris Peace Conference in 1919.',
        points: 10
      },
      {
        id: 'q_hist_14',
        text: 'Which river was central to the agriculture and development of ancient Egyptian civilization?',
        options: ['The Nile', 'The Tigris', 'The Euphrates', 'The Indus'],
        correctOptionIndex: 0,
        explanation: 'Annual flooding of the Nile deposited nutrient-rich silt, enabling Egyptian agriculture to thrive.',
        points: 10
      },
      {
        id: 'q_hist_15',
        text: 'Who was the legendary Macedonian king who created one of history\'s largest empires by age thirty?',
        options: ['Alexander the Great', 'Julius Caesar', 'Pericles', 'Philip II'],
        correctOptionIndex: 0,
        explanation: 'Alexander conquered the Persian Empire and extended his campaigns into the Indus Valley.',
        points: 10
      },
      {
        id: 'q_hist_16',
        text: 'What wall erected in 1961 divided East and West Berlin during the Cold War until its fall in 1989?',
        options: ['The Berlin Wall', 'The Iron Curtain Wall', 'The Maginot Wall', 'The Warsaw Wall'],
        correctOptionIndex: 0,
        explanation: 'The Berlin Wall physically symbolized the Cold War divide until citizens dismantled it in November 1989.',
        points: 10
      },
      {
        id: 'q_hist_17',
        text: 'Which ancient Greek city-state was renowned for its disciplined military society and Phalanx warfare?',
        options: ['Sparta', 'Athens', 'Corinth', 'Thebes'],
        correctOptionIndex: 0,
        explanation: 'Spartan society focused heavily on military training from childhood via the Agoge.',
        points: 10
      },
      {
        id: 'q_hist_18',
        text: 'Who led the Salt March in 1930 as a nonviolent campaign against British colonial tax policies in India?',
        options: ['Mahatma Gandhi', 'Jawaharlal Nehru', 'Subhas Chandra Bose', 'Sardar Patel'],
        correctOptionIndex: 0,
        explanation: 'Mahatma Gandhi walked 240 miles to the coastal village of Dandi to produce salt from seawater.',
        points: 10
      },
      {
        id: 'q_hist_19',
        text: 'Which devastating pandemic killed between 30% and 60% of Europe\'s population in the mid-14th century?',
        options: ['The Black Death (Bubonic Plague)', 'The Spanish Flu', 'Smallpox Pandemic', 'The Antonine Plague'],
        correctOptionIndex: 0,
        explanation: 'The Black Death swept across Europe between 1347 and 1351, caused by the bacterium Yersinia pestis.',
        points: 10
      },
      {
        id: 'q_hist_20',
        text: 'In which year did the Apollo 11 mission successfully land the first humans on the Moon?',
        options: ['1969', '1961', '1972', '1965'],
        correctOptionIndex: 0,
        explanation: 'On July 20, 1969, Neil Armstrong and Buzz Aldrin landed the lunar module Eagle on the Moon.',
        points: 10
      },
      {
        id: 'q_hist_21',
        text: 'Which South African anti-apartheid leader was released after 27 years in prison and elected President in 1994?',
        options: ['Nelson Mandela', 'Desmond Tutu', 'Steve Biko', 'Oliver Tambo'],
        correctOptionIndex: 0,
        explanation: 'Nelson Mandela was released in 1990 and became South Africa\'s first Black head of state in 1994.',
        points: 10
      },
      {
        id: 'q_hist_22',
        text: 'Which Mesoamerican civilization was centered at Tenochtitlan before the Spanish conquest in 1521?',
        options: ['The Aztec Empire', 'The Toltecs', 'The Olmecs', 'The Zapotecs'],
        correctOptionIndex: 0,
        explanation: 'Tenochtitlan was the capital of the Aztec Empire, built on an island in Lake Texcoco.',
        points: 10
      },
      {
        id: 'q_hist_23',
        text: 'What major historical period began in Britain in the late 18th century, transitioning to mechanized manufacturing?',
        options: ['The Industrial Revolution', 'The Age of Discovery', 'The Glorious Revolution', 'The Scientific Revolution'],
        correctOptionIndex: 0,
        explanation: 'The Industrial Revolution transformed societies with steam engines, textile mills, and railroads.',
        points: 10
      },
      {
        id: 'q_hist_24',
        text: 'Who was the female pharaoh of the 18th Dynasty famous for her prosperous trade expeditions to the Land of Punt?',
        options: ['Hatshepsut', 'Cleopatra VII', 'Nefertiti', 'Sobekneferu'],
        correctOptionIndex: 0,
        explanation: 'Hatshepsut ruled for over two decades as one of Egypt\'s most prolific and successful pharaohs.',
        points: 10
      },
      {
        id: 'q_hist_25',
        text: 'What international organization was founded in 1945 following World War II to foster global peace and cooperation?',
        options: ['The United Nations (UN)', 'The League of Nations', 'NATO', 'The Warsaw Pact'],
        correctOptionIndex: 0,
        explanation: 'The UN was established in 1945 in San Francisco with 51 original member states.',
        points: 10
      }
    ]
  }
];

export const INITIAL_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'attempt_1',
    quizId: 'quiz_js_mastery',
    quizTitle: 'Modern JavaScript & React Deep Dive',
    categoryId: 'cat_webdev',
    userId: 'user_regular_1',
    userName: 'Sarah Connor',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    userAnswers: {
      'q_js_1': 1,
      'q_js_2': 1,
      'q_js_3': 1,
      'q_js_4': 1,
      'q_js_5': 1,
      'q_js_6': 0,
      'q_js_7': 1,
      'q_js_8': 0,
      'q_js_9': 1,
      'q_js_10': 1,
      'q_js_11': 1,
      'q_js_12': 1,
      'q_js_13': 0,
      'q_js_14': 2,
      'q_js_15': 0,
      'q_js_16': 1,
      'q_js_17': 1,
      'q_js_18': 1,
      'q_js_19': 0,
      'q_js_20': 0,
      'q_js_21': 0,
      'q_js_22': 0,
      'q_js_23': 0,
      'q_js_24': 0,
      'q_js_25': 0
    },
    flaggedQuestions: ['q_js_2'],
    score: 250,
    maxScore: 250,
    percentage: 100,
    passed: true,
    timeTakenSeconds: 780,
    cheatingIncidents: {
      tabSwitches: 0,
      fullscreenExits: 0,
      copyAttempts: 0
    },
    completedAt: '2026-03-20T14:15:00Z'
  },
  {
    id: 'attempt_2',
    quizId: 'quiz_math_puzzles',
    quizTitle: 'Mental Math, Probability & Logic Puzzles',
    categoryId: 'cat_math',
    userId: 'user_regular_2',
    userName: 'David Miller',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    userAnswers: {
      'q_math_1': 2,
      'q_math_2': 1,
      'q_math_3': 2,
      'q_math_4': 0,
      'q_math_5': 1,
      'q_math_6': 1,
      'q_math_7': 0,
      'q_math_8': 1,
      'q_math_9': 1,
      'q_math_10': 1,
      'q_math_11': 2,
      'q_math_12': 1,
      'q_math_13': 1,
      'q_math_14': 0,
      'q_math_15': 2,
      'q_math_16': 1,
      'q_math_17': 1,
      'q_math_18': 2,
      'q_math_19': 2,
      'q_math_20': 1,
      'q_math_21': 0,
      'q_math_22': 1,
      'q_math_23': 2,
      'q_math_24': 0,
      'q_math_25': 1
    },
    flaggedQuestions: [],
    score: 250,
    maxScore: 250,
    percentage: 100,
    passed: true,
    timeTakenSeconds: 620,
    cheatingIncidents: {
      tabSwitches: 0,
      fullscreenExits: 0,
      copyAttempts: 0
    },
    completedAt: '2026-03-21T09:40:00Z'
  },
  {
    id: 'attempt_3',
    quizId: 'quiz_ai_science',
    quizTitle: 'Frontiers of Science & Artificial Intelligence',
    categoryId: 'cat_science',
    userId: 'user_regular_3',
    userName: 'Elena Rostova',
    userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
    userAnswers: {
      'q_sci_1': 1,
      'q_sci_2': 1,
      'q_sci_3': 0,
      'q_sci_4': 0,
      'q_sci_5': 0,
      'q_sci_6': 1,
      'q_sci_7': 0,
      'q_sci_8': 2,
      'q_sci_9': 0,
      'q_sci_10': 0,
      'q_sci_11': 0,
      'q_sci_12': 0,
      'q_sci_13': 0,
      'q_sci_14': 1,
      'q_sci_15': 0,
      'q_sci_16': 0,
      'q_sci_17': 0,
      'q_sci_18': 0,
      'q_sci_19': 0,
      'q_sci_20': 0,
      'q_sci_21': 0,
      'q_sci_22': 0,
      'q_sci_23': 0,
      'q_sci_24': 0,
      'q_sci_25': 0
    },
    flaggedQuestions: ['q_sci_4'],
    score: 240,
    maxScore: 250,
    percentage: 96,
    passed: true,
    timeTakenSeconds: 890,
    cheatingIncidents: {
      tabSwitches: 1,
      fullscreenExits: 0,
      copyAttempts: 0
    },
    completedAt: '2026-03-22T16:20:00Z'
  },
  {
    id: 'attempt_4',
    quizId: 'quiz_world_history',
    quizTitle: 'World Civilizations & Historic Turning Points',
    categoryId: 'cat_history',
    userId: 'user_regular_4',
    userName: 'Marcus Chen',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    userAnswers: {
      'q_hist_1': 1,
      'q_hist_2': 1,
      'q_hist_3': 2,
      'q_hist_4': 0,
      'q_hist_5': 0,
      'q_hist_6': 1,
      'q_hist_7': 0,
      'q_hist_8': 1,
      'q_hist_9': 0,
      'q_hist_10': 0,
      'q_hist_11': 0,
      'q_hist_12': 0,
      'q_hist_13': 0,
      'q_hist_14': 0,
      'q_hist_15': 0,
      'q_hist_16': 0,
      'q_hist_17': 0,
      'q_hist_18': 0,
      'q_hist_19': 0,
      'q_hist_20': 0,
      'q_hist_21': 0,
      'q_hist_22': 0,
      'q_hist_23': 0,
      'q_hist_24': 0,
      'q_hist_25': 0
    },
    flaggedQuestions: [],
    score: 250,
    maxScore: 250,
    percentage: 100,
    passed: true,
    timeTakenSeconds: 510,
    cheatingIncidents: {
      tabSwitches: 0,
      fullscreenExits: 0,
      copyAttempts: 0
    },
    completedAt: '2026-03-23T11:05:00Z'
  }
];
