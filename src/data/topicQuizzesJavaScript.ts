import type { LessonQuiz } from './courseContent';

const q = (
  id: string,
  type: LessonQuiz['type'],
  question: string,
  options: string[],
  answerIndex: number,
  explanation: string
): LessonQuiz => ({ id, type, question, options, answerIndex, explanation });

/** Authored knowledge checks for all 24 JavaScript lessons. */
export const JAVASCRIPT_TOPIC_QUIZZES: Record<string, LessonQuiz[]> = {
  'js-variables': [
    q('q1', 'mcq', 'Which declaration should be the default for a binding you never reassign?', ['var', 'let', 'const', 'global'], 2, 'const is block-scoped and prevents accidental reassignment.'),
    q('q2', 'tf', 'Accessing a let variable before its declaration line returns undefined.', ['False', 'True'], 0, 'It throws a ReferenceError because of the Temporal Dead Zone.'),
    q('q3', 'output', 'What is logged? var x = 1; if (true) { var x = 2; } console.log(x);', ['1', '2', 'undefined', 'ReferenceError'], 1, 'var is function-scoped, so the inner declaration updates the same binding.'),
  ],
  'js-data-types': [
    q('q1', 'mcq', 'What does typeof null return in JavaScript?', ['"null"', '"undefined"', '"object"', '"boolean"'], 2, 'typeof null is "object" for historical reasons; test value === null instead.'),
    q('q2', 'tf', 'Two objects with identical properties are equal under ===.', ['False', 'True'], 0, '=== compares object references, not their contents.'),
    q('q3', 'concept', 'What is the difference between undefined and null?', ['They are identical', 'undefined means unset; null is an intentional empty value', 'null is a string', 'undefined only applies to arrays'], 1, 'undefined indicates a missing/uninitialized value; null is explicitly assigned to mean "no value".'),
  ],
  'js-operators': [
    q('q1', 'mcq', 'What does 0 ?? 10 evaluate to?', ['10', '0', 'undefined', 'NaN'], 1, '?? falls back only for null or undefined, so 0 is preserved.'),
    q('q2', 'output', 'What does user?.profile?.name evaluate to when user is null?', ['Throws TypeError', 'undefined', 'null', '""'], 1, 'Optional chaining short-circuits to undefined instead of throwing.'),
    q('q3', 'tf', 'The == operator compares values without type coercion.', ['False', 'True'], 0, '== coerces types; === compares value and type strictly.'),
  ],
  'js-control-flow': [
    q('q1', 'mcq', 'Which of these values is truthy?', ['""', '0', '"0"', 'null'], 2, 'Any non-empty string, including "0", is truthy.'),
    q('q2', 'output', 'What does switch compare case labels with?', ['==', '===', 'JSON equality', 'String length'], 1, 'switch uses strict equality (===).'),
    q('q3', 'concept', 'Why use guard clauses (early returns)?', ['They make conditions slower', 'They reduce nesting and handle edge cases up front', 'They replace functions', 'They disable strict mode'], 1, 'Early returns flatten logic and keep the main path readable.'),
  ],
  'js-loops': [
    q('q1', 'mcq', 'Which loop directly iterates the values of an array?', ['for...in', 'for...of', 'while', 'do...while'], 1, 'for...of iterates iterable values; for...in enumerates property keys.'),
    q('q2', 'tf', 'for...in on an array yields the element values.', ['False', 'True'], 0, 'for...in yields string keys/indices, not values.'),
    q('q3', 'output', 'Which statement exits the current iteration and continues to the next one?', ['break', 'continue', 'return', 'throw'], 1, 'continue skips the remaining body; break exits the entire loop.'),
  ],
  'js-functions': [
    q('q1', 'mcq', 'Which function form is hoisted so it can be called before its declaration?', ['Arrow function', 'Function declaration', 'const expression', 'Callback passed to map'], 1, 'Function declarations are hoisted with their body.'),
    q('q2', 'tf', 'Arrow functions have their own this binding.', ['False', 'True'], 0, 'Arrow functions inherit this lexically from the surrounding scope.'),
    q('q3', 'concept', 'What does rest syntax (...args) do in a parameter list?', ['Spreads an array into arguments', 'Collects remaining arguments into an array', 'Clones the function', 'Throws on extra arguments'], 1, 'Rest parameters gather trailing arguments into a real array.'),
  ],
  'js-arrays': [
    q('q1', 'mcq', 'Which method creates a new array of the same length with transformed elements?', ['filter', 'map', 'find', 'some'], 1, 'map applies a callback to each element and returns a new array.'),
    q('q2', 'output', 'What should always be supplied to reduce to behave safely on empty arrays?', ['A comparator', 'An initial accumulator value', 'A thisArg', 'A index parameter'], 1, 'Without an initial value, reduce throws TypeError on an empty array.'),
    q('q3', 'tf', 'Array.prototype.sort() returns a new array without modifying the original.', ['False', 'True'], 0, 'sort() mutates in place; use [...arr].sort() to copy first.'),
  ],
  'js-objects': [
    q('q1', 'mcq', 'What does { ...user, role: "admin" } produce?', ['Mutates user', 'A shallow copy with role overridden', 'A deep clone', 'An array'], 1, 'Object spread creates a new object with copied own enumerable properties.'),
    q('q2', 'tf', 'const obj = {} allows adding new properties to obj.', ['True', 'False'], 0, 'const fixes the binding, not the object’s contents.'),
    q('q3', 'output', 'What does Object.entries({ a: 1, b: 2 }) return?', ['["a", "b"]', '[["a", 1], ["b", 2]]', '{ a: 1, b: 2 }', '[1, 2]'], 1, 'Object.entries returns an array of [key, value] pairs.'),
  ],
  'js-strings': [
    q('q1', 'mcq', 'Which quoting style supports ${...} interpolation and multi-line text?', ['Single quotes', 'Double quotes', 'Backticks (template literals)', 'RegExp literals'], 2, 'Template literals use backticks and support ${expression}.'),
    q('q2', 'tf', 'str.toUpperCase() changes str in place.', ['False', 'True'], 0, 'Strings are immutable; methods return a new string.'),
    q('q3', 'output', 'What does "a,b,c".split(",").join("-") return?', ['"a,b,c"', '"a-b-c"', '["a", "-", "b", "-", "c"]', 'undefined'], 1, 'split creates ["a","b","c"], then join("-") builds "a-b-c".'),
  ],
  'js-scope-closures': [
    q('q1', 'mcq', 'What is a closure?', ['A loop that never ends', 'A function retaining access to its lexical environment', 'A class private field', 'A module export'], 1, 'Closures keep outer variables alive after the outer function returns.'),
    q('q2', 'output', 'Why does a var loop counter behave differently from let when captured by callbacks?', ['var callbacks cannot run', 'var shares one function-scoped binding across iterations', 'let is not accessible in callbacks', 'There is no difference'], 1, 'Each let iteration gets a fresh binding; var creates one shared binding.'),
    q('q3', 'concept', 'What does an IIFE provide?', ['A private scope for variables', 'A faster for loop', 'Automatic async execution', 'A class constructor'], 0, 'An immediately invoked function expression isolates variables from the outer scope.'),
  ],
  'js-this-arrows': [
    q('q1', 'mcq', 'In obj.method(), what is this inside a regular function method?', ['undefined', 'obj', 'globalThis', 'The function itself'], 1, 'For a regular function, this is the receiver before the dot.'),
    q('q2', 'tf', 'bind() invokes a function immediately with a given this.', ['False', 'True'], 0, 'bind returns a new bound function; call/apply invoke immediately.'),
    q('q3', 'concept', 'Why is an arrow function unsuitable for an object method that needs this?', ['Arrows cannot be methods', 'Arrows inherit this from the outer lexical scope, not the object', 'Arrows are always async', 'Arrows ignore arguments'], 1, 'An arrow’s this is fixed at definition time by its surrounding scope.'),
  ],
  'js-prototypes-classes': [
    q('q1', 'mcq', 'Where do class prototype methods live?', ['On every instance separately', 'On ClassName.prototype, shared by instances', 'In localStorage', 'In the constructor’s return value'], 1, 'Methods are defined once on the prototype and shared across instances.'),
    q('q2', 'tf', 'A subclass constructor must call super() before using this.', ['True', 'False'], 0, 'this is uninitialized until super() runs.'),
    q('q3', 'output', 'Which syntax creates a genuinely private class field?', ['_secret', '#secret', 'private secret', '@@secret'], 1, 'Hash-prefixed fields (#secret) are private to the class body.'),
  ],
  'js-dom-selection': [
    q('q1', 'mcq', 'What does document.querySelector(".missing") return?', ['An empty array', 'undefined', 'null', 'Throws TypeError'], 2, 'querySelector returns the first match or null.'),
    q('q2', 'tf', 'querySelectorAll returns a static NodeList that can be iterated with for...of.', ['True', 'False'], 0, 'The NodeList is static and iterable.'),
    q('q3', 'concept', 'Why should scripts use defer, DOMContentLoaded, or type="module"?', ['To block rendering forever', 'To ensure target elements exist before selection', 'To disable CSS', 'To make querySelector return arrays'], 1, 'Scripts running before the DOM is parsed cannot find elements that do not exist yet.'),
  ],
  'js-dom-manipulation': [
    q('q1', 'mcq', 'Which property is safest for displaying untrusted user text?', ['innerHTML', 'outerHTML', 'textContent', 'insertAdjacentHTML'], 2, 'textContent inserts plain text without parsing HTML, preventing XSS.'),
    q('q2', 'tf', 'classList.add("active") removes all existing classes first.', ['False', 'True'], 0, 'classList.add appends a class while preserving existing ones.'),
    q('q3', 'concept', 'Why append children to a DocumentFragment before inserting into the DOM?', ['It bypasses JavaScript entirely', 'It batches DOM insertions into one update', 'It makes elements invisible permanently', 'It automatically adds event listeners'], 1, 'Batching reduces relayout/repaint work.'),
  ],
  'js-events': [
    q('q1', 'mcq', 'Which property identifies the element that originally triggered a delegated event?', ['event.currentTarget', 'event.target', 'event.source', 'event.owner'], 1, 'target is the originating node; currentTarget is where the listener is attached.'),
    q('q2', 'tf', 'Event delegation requires attaching a new listener to every dynamically added child.', ['False', 'True'], 0, 'One listener on a stable ancestor handles current and future children.'),
    q('q3', 'output', 'Which method cancels a link’s default navigation in a click handler?', ['event.stopPropagation()', 'event.preventDefault()', 'event.removeDefault()', 'event.cancelBubble()'], 1, 'preventDefault() cancels the browser’s default action.'),
  ],
  'js-forms-validation': [
    q('q1', 'mcq', 'Which object collects form field name/value pairs for submission?', ['FormValues', 'FormData', 'FormJSON', 'FormEntries'], 1, 'new FormData(form) captures named controls including files.'),
    q('q2', 'tf', 'Client-side validation removes the need for server-side validation.', ['False', 'True'], 0, 'Requests can bypass the browser, so servers must validate too.'),
    q('q3', 'concept', 'Which event should you listen to for live validation as a user types?', ['input', 'load', 'DOMContentLoaded', 'scroll'], 0, 'The input event fires whenever a control’s value changes.'),
  ],
  'js-error-handling': [
    q('q1', 'mcq', 'Which block is guaranteed to run after a try/catch, even on an early return?', ['catch', 'finally', 'else', 'always'], 1, 'finally always executes for cleanup.'),
    q('q2', 'output', 'What should you throw to preserve a message and stack trace?', ['throw "bad"', 'throw 42', 'throw new Error("bad")', 'console.error("bad")'], 2, 'Error objects include name, message, and a stack trace.'),
    q('q3', 'tf', 'An empty catch block is a good way to prevent crashes.', ['False', 'True'], 0, 'Swallowing errors hides bugs; handle or report them.'),
  ],
  'js-json-storage': [
    q('q1', 'mcq', 'What happens if you call localStorage.setItem("user", { name: "Amina" })?', ['Stores valid JSON', 'Stores "[object Object]"', 'Throws SyntaxError', 'Stores the object reference'], 1, 'Values are coerced to strings; you must JSON.stringify first.'),
    q('q2', 'tf', 'JSON.stringify omits properties whose value is undefined.', ['True', 'False'], 0, 'undefined has no JSON representation and is dropped from objects.'),
    q('q3', 'concept', 'Why wrap JSON.parse of persisted data in try/catch?', ['To speed up parsing', 'To handle corrupt or invalid JSON gracefully', 'To convert numbers to strings', 'To enable localStorage'], 1, 'Malformed JSON throws SyntaxError.'),
  ],
  'js-promises': [
    q('q1', 'mcq', 'Which combinator waits for all promises and reports each outcome even if one rejects?', ['Promise.all', 'Promise.race', 'Promise.allSettled', 'Promise.any'], 2, 'Promise.allSettled resolves with an array of status objects for every input.'),
    q('q2', 'tf', 'A settled Promise can later transition from fulfilled to rejected.', ['False', 'True'], 0, 'A promise settles once and is immutable afterward.'),
    q('q3', 'concept', 'Why must you return a promise from inside .then()?', ['To silence console warnings', 'So the chain waits for that async work before continuing', 'To cancel the promise', 'To convert rejection to fulfillment'], 1, 'Returning a promise flattens the chain and propagates its resolution/rejection.'),
  ],
  'js-async-await': [
    q('q1', 'mcq', 'What does an async function always return?', ['A plain value', 'A Promise', 'undefined', 'A generator'], 1, 'async wraps returned values in a Promise.'),
    q('q2', 'output', 'How do you run two independent async calls in parallel?', ['await a(); await b();', 'await Promise.all([a(), b()]);', 'return a() && b();', 'setTimeout(a, 0); await b();'], 1, 'Start both first and await them together with Promise.all.'),
    q('q3', 'tf', 'fetch() rejects automatically when the server responds with HTTP 404.', ['False', 'True'], 0, 'fetch resolves for HTTP error statuses; check response.ok.'),
  ],
  'js-modules': [
    q('q1', 'mcq', 'How do you import a named export add from ./math.js?', ['import add from "./math.js";', 'import { add } from "./math.js";', 'require { add } from "./math.js";', 'include add from "./math.js";'], 1, 'Named exports are imported inside braces.'),
    q('q2', 'tf', 'Top-level variables in an ES module are global to the page.', ['False', 'True'], 0, 'Each module has its own scope; nothing leaks to window.'),
    q('q3', 'concept', 'What is the purpose of dynamic import("./chart.js")?', ['To load a module on demand and get a Promise', 'To make all code global', 'To skip strict mode', 'To run synchronous file I/O'], 0, 'Dynamic import enables lazy loading/code splitting.'),
  ],
  'js-collections': [
    q('q1', 'mcq', 'Which collection guarantees unique values and preserves insertion order?', ['Array', 'Set', 'WeakSet', 'Object'], 1, 'Set stores unique values in insertion order.'),
    q('q2', 'tf', 'A WeakMap can be iterated with for...of and has a size property.', ['False', 'True'], 0, 'WeakMap hides its entries to allow garbage collection, so it is not iterable.'),
    q('q3', 'concept', 'Why prefer Map over a plain object for dynamic user-supplied keys?', ['Maps are always faster', 'Maps avoid prototype-key collisions and accept any key type', 'Objects cannot use strings as keys', 'Maps are stored in localStorage automatically'], 1, 'Plain objects inherit prototype keys; Map keys are own entries of any type.'),
  ],
  'js-iteration-generators': [
    q('q1', 'mcq', 'What does a generator function return when called?', ['An array of all values', 'A generator object implementing iteration', 'A Promise', 'undefined'], 1, 'Calling function* returns a paused generator object.'),
    q('q2', 'output', 'What does iterator.next() return after the generator finishes?', ['undefined', '{ value: undefined, done: true }', 'null', 'Throws RangeError'], 1, 'Iteration ends with done: true and value undefined.'),
    q('q3', 'tf', 'Generators compute all values eagerly when created.', ['False', 'True'], 0, 'Generators are lazy: values are produced on each next() call.'),
  ],
  'js-testing-debugging': [
    q('q1', 'mcq', 'Which function is easiest to unit test?', ['A pure function with explicit inputs and output', 'A function that reads Date.now() randomly', 'A function that mutates global state', 'A function with hidden network calls'], 0, 'Pure functions are deterministic and have no side effects.'),
    q('q2', 'tf', 'Arrange-Act-Assert describes the structure of a unit test.', ['True', 'False'], 0, 'Set up inputs, call the function, then assert the expected result.'),
    q('q3', 'concept', 'Why replace external APIs with mocks in unit tests?', ['To make tests faster and deterministic', 'To increase bundle size', 'To skip writing assertions', 'To disable error handling'], 0, 'Mocks isolate the unit under test from network flakiness and slow I/O.'),
  ],
};
