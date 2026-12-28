import type { LessonQuiz } from './courseContent';

const q = (
  id: string,
  type: LessonQuiz['type'],
  question: string,
  options: string[],
  answerIndex: number,
  explanation: string
): LessonQuiz => ({ id, type, question, options, answerIndex, explanation });

/** Authored knowledge checks for every catalog topic. */
export const TOPIC_QUIZZES: Record<string, LessonQuiz[]> = {
  STL: [
    q('q1', 'mcq', 'Which STL container gives average O(1) lookup by key?', ['std::vector', 'std::list', 'std::unordered_map', 'std::deque'], 2, 'std::unordered_map uses a hash table for average constant-time key lookup.'),
    q('q2', 'tf', 'Algorithms like std::sort operate on iterator ranges.', ['False', 'True'], 1, 'STL algorithms take begin/end (or begin/end+sentinel) iterator ranges.'),
    q('q3', 'output', 'What can happen if you keep an iterator from a std::vector after push_back triggers reallocation?', ['It updates automatically', 'It becomes invalid', 'The vector is cleared', 'Nothing changes'], 1, 'Reallocation moves elements, invalidating iterators into the old storage.'),
  ],
  aggregation: [
    q('q1', 'mcq', 'Which clause filters groups after aggregation?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'WHERE filters rows before grouping; HAVING filters the aggregated groups.'),
    q('q2', 'tf', 'COUNT(*) counts rows including those with NULL values, while COUNT(col) ignores NULL in that column.', ['True', 'False'], 0, 'COUNT(*) counts rows; COUNT(column) counts non-NULL values.'),
    q('q3', 'output', 'A GROUP BY query selects department and COUNT(*) for a table with 3 Engineering rows and 1 Sales row. How many result rows appear?', ['1', '2', '3', '4'], 1, 'One row per department group: Engineering and Sales.'),
  ],
  algorithms: [
    q('q1', 'mcq', 'What does time complexity describe?', ['Exact runtime in milliseconds', 'How work grows with input size', 'Memory used by the OS', 'Number of lines of code'], 1, 'Complexity expresses growth as a function of input size.'),
    q('q2', 'tf', 'Testing only the happy path is enough to prove an algorithm correct.', ['False', 'True'], 0, 'Empty inputs, duplicates, and boundaries often expose bugs.'),
    q('q3', 'concept', 'Why is a brute-force solution useful before optimizing?', ['It is always fastest', 'It provides a simple correctness baseline', 'It avoids all memory use', 'It removes the need for testing'], 1, 'A clear baseline helps verify outputs before adding complexity.'),
  ],
  android: [
    q('q1', 'mcq', 'Which component should hold UI state that survives screen rotation?', ['Activity', 'ViewModel', 'Button', 'Intent'], 1, 'ViewModel is scoped to the owner and survives configuration changes.'),
    q('q2', 'tf', 'Network calls should run directly on the main/UI thread.', ['False', 'True'], 0, 'Blocking the main thread freezes the UI and can trigger ANR.'),
    q('q3', 'concept', 'What is the benefit of unidirectional state flow in Compose?', ['Fewer layout files', 'Predictable UI from state', 'Automatic networking', 'No need for coroutines'], 1, 'Events update state; state drives recomposition predictably.'),
  ],
  animation: [
    q('q1', 'mcq', 'Which properties are typically cheapest to animate smoothly?', ['width and height', 'top and left', 'transform and opacity', 'margin and padding'], 2, 'transform and opacity can run on the compositor without layout/reflow.'),
    q('q2', 'tf', '@keyframes defines steps in a named animation timeline.', ['True', 'False'], 0, 'Keyframes specify styles at percentages of the animation duration.'),
    q('q3', 'concept', 'How should CSS respect users who prefer less motion?', ['Disable all styles', 'Use prefers-reduced-motion to shorten/remove motion', 'Ignore the preference', 'Increase animation duration'], 1, 'A prefers-reduced-motion media query reduces or disables motion safely.'),
  ],
  'api-design': [
    q('q1', 'mcq', 'Which HTTP method should create a new resource?', ['GET', 'POST', 'OPTIONS', 'HEAD'], 1, 'POST creates a resource; GET is read-only and safe.'),
    q('q2', 'tf', 'Returning HTTP 200 with an error message body is good REST practice.', ['False', 'True'], 0, 'Use 4xx/5xx status codes so clients can detect failure reliably.'),
    q('q3', 'output', 'Repeating the same PUT /users/7 request twice has the same effect as once. What property is this?', ['Idempotency', 'Caching', 'Statelessness', 'Pagination'], 0, 'Idempotent methods produce the same final state when repeated.'),
  ],
  arrays: [
    q('q1', 'mcq', 'In a 0-based array of length 5, what is the valid index range?', ['1 to 5', '0 to 4', '0 to 5', '1 to 4'], 1, 'Indices run from 0 through length - 1.'),
    q('q2', 'tf', 'Arrays provide fast indexed access but inserting in the middle can be slow.', ['True', 'False'], 0, 'Middle insertion shifts subsequent elements.'),
    q('q3', 'output', 'What happens when code reads arr[5] on an array with 5 elements in C?', ['Returns 0', 'Reads out of bounds (undefined behavior)', 'Grows the array', 'Throws IndexError in all languages'], 1, 'Index 5 is past the end; C does not bounds-check, causing undefined behavior.'),
  ],
  blocks: [
    q('q1', 'mcq', 'How does a Ruby method call the anonymous block passed to it?', ['call()', 'yield', 'invoke()', 'run()'], 1, 'yield transfers control to the supplied block.'),
    q('q2', 'tf', 'A Ruby block can capture variables from the enclosing scope.', ['True', 'False'], 0, 'Blocks are closures and retain access to surrounding local variables.'),
    q('q3', 'concept', 'Why is File.open with a block preferred over open/close manually?', ['It is faster', 'The file is closed automatically even on errors', 'It skips permissions', 'It reads all files at once'], 1, 'File.open yields the file and ensures close in an ensure block.'),
  ],
  borrowing: [
    q('q1', 'mcq', 'Which combination of borrows is allowed at the same time in Rust?', ['One mutable and many immutable', 'Many mutable', 'One mutable OR many immutable', 'No borrows at all'], 2, 'Rust allows exclusive mutation OR shared reads, never both simultaneously.'),
    q('q2', 'tf', 'A mutable reference (&mut T) gives exclusive access to the borrowed value.', ['True', 'False'], 0, 'Exclusivity is what prevents data races at compile time.'),
    q('q3', 'concept', 'Why should a function return an owned String instead of &str referencing a local variable?', ['Owned strings are always smaller', 'The local is dropped when the function returns', '&str is not allowed in Rust', 'References cannot be returned'], 1, 'Returning a reference to a local would create a dangling reference.'),
  ],
  'ci-cd': [
    q('q1', 'mcq', 'What does Continuous Integration run on each commit or pull request?', ['Production deploys only', 'Automated builds and tests', 'Manual approvals', 'Database backups'], 1, 'CI verifies changes frequently with automated builds/tests.'),
    q('q2', 'tf', 'Deployment credentials should be stored directly in the repository.', ['False', 'True'], 0, 'Use CI secret management instead of committing credentials.'),
    q('q3', 'concept', 'Why put fast unit tests early in a pipeline?', ['They fail fast and save runner time', 'They replace all integration tests', 'They guarantee zero bugs', 'They remove the need for artifacts'], 0, 'Fast feedback catches obvious breakage before expensive stages.'),
  ],
  collections: [
    q('q1', 'mcq', 'Which collection enforces uniqueness and does not preserve insertion order in a typical hash implementation?', ['ArrayList', 'HashSet', 'LinkedList', 'ArrayDeque'], 1, 'HashSet stores unique elements using a hash table.'),
    q('q2', 'tf', 'Using a List for frequent membership checks is usually slower than using a Set.', ['True', 'False'], 0, 'List membership is O(n); hash Set membership is average O(1).'),
    q('q3', 'concept', 'Why can iterating a collection while removing elements cause errors?', ['Iterators become invalid or skip items', 'Collections are read-only', 'Memory is freed', 'Loops cannot call remove'], 0, 'Structural modification during iteration breaks iterator assumptions; collect removals first.'),
  ],
  components: [
    q('q1', 'mcq', 'How do child components communicate a user action to a parent?', ['By mutating parent props', 'Through callback props', 'By using global variables', 'By reloading the page'], 1, 'Parents pass callback functions down; children call them to notify the parent.'),
    q('q2', 'tf', 'Props are read-only inputs owned by the parent.', ['True', 'False'], 0, 'Mutating props breaks one-way data flow.'),
    q('q3', 'concept', 'What is the main benefit of composing small components?', ['Faster CSS', 'Easier reuse, testing, and maintenance', 'Fewer network requests', 'Automatic memoization'], 1, 'Focused components have clear responsibilities and are easier to test.'),
  ],
  concurrency: [
    q('q1', 'mcq', 'What is a data race?', ['Two threads reading immutable data', 'Unsynchronized conflicting memory access with at least one write', 'Slow CPU scheduling', 'A deadlocked mutex'], 1, 'Concurrent conflicting access without synchronization causes undefined behavior.'),
    q('q2', 'tf', 'Concurrency and parallelism are identical terms.', ['False', 'True'], 0, 'Concurrency deals with many tasks at once; parallelism runs them simultaneously.'),
    q('q3', 'concept', 'Why is message passing often safer than shared mutable state?', ['It uses less memory always', 'Ownership is transferred instead of shared', 'It removes all errors', 'It is always faster'], 1, 'Passing messages avoids simultaneous unsynchronized writes.'),
  ],
  'context-api': [
    q('q1', 'mcq', 'What problem does React Context primarily solve?', ['Slow rendering', 'Prop drilling through many levels', 'CSS specificity', 'Network latency'], 1, 'Context supplies values to descendants without passing props at every level.'),
    q('q2', 'tf', 'Context is ideal for every single prop in an application.', ['False', 'True'], 0, 'Use props for local data and context for genuinely cross-cutting concerns.'),
    q('q3', 'concept', 'Why split frequently changing state into a separate context?', ['To avoid re-rendering unrelated consumers', 'Because context only supports one value', 'To disable hooks', 'To increase specificity'], 0, 'All consumers of a context re-render when its value changes.'),
  ],
  coroutines: [
    q('q1', 'mcq', 'What does a suspend function do?', ['Blocks its thread until done', 'Pauses without blocking the underlying thread', 'Runs only on the main thread', 'Cannot be cancelled'], 1, 'Suspension frees the thread to do other work while waiting.'),
    q('q2', 'tf', 'GlobalScope is recommended for screen-local UI work.', ['False', 'True'], 0, 'Use viewModelScope/lifecycleScope so work cancels with the screen.'),
    q('q3', 'concept', 'Which dispatcher should be used for network/disk IO?', ['Dispatchers.Main', 'Dispatchers.IO', 'Dispatchers.Unconfined', 'The main thread'], 1, 'Dispatchers.IO is tuned for blocking IO operations.'),
  ],
  'custom-themes': [
    q('q1', 'mcq', 'What makes theme switching maintainable in CSS?', ['Duplicate stylesheets per component', 'Semantic custom properties (tokens)', 'Inline colors everywhere', '!important overrides'], 1, 'Components reference tokens; redefining tokens switches the theme.'),
    q('q2', 'tf', 'Primitive palettes should be mapped to semantic tokens like --surface and --text.', ['True', 'False'], 0, 'Semantic tokens decouple components from literal colors.'),
    q('q3', 'concept', 'What should you verify when creating a custom color theme?', ['Font size only', 'Text/background contrast ratios', 'File names', 'Animation duration'], 1, 'Contrast ensures readability and accessibility.'),
  ],
  'dark-mode': [
    q('q1', 'mcq', 'Which media query detects the OS dark-mode preference?', ['prefers-reduced-motion', 'prefers-color-scheme: dark', 'max-width: 600px', 'pointer: coarse'], 1, 'prefers-color-scheme exposes light/dark preference.'),
    q('q2', 'tf', 'Applying the saved theme before first paint avoids a light flash.', ['True', 'False'], 0, 'An early inline script or server-rendered attribute prevents FOUC.'),
    q('q3', 'concept', 'Why avoid simply inverting all colors for dark mode?', ['Inversion is slower', 'Contrast, images, and elevation break', 'CSS cannot invert', 'It removes all text'], 1, 'A dedicated dark palette preserves hierarchy and visual quality.'),
  ],
  'data-structures': [
    q('q1', 'mcq', 'Which structure best models undo/redo history?', ['Queue', 'Stack', 'Hash set', 'Binary heap'], 1, 'A stack gives last-in, first-out reversal of recent actions.'),
    q('q2', 'tf', 'A hash map provides average O(1) lookup by key.', ['True', 'False'], 0, 'Hashing maps keys to buckets with average constant-time access.'),
    q('q3', 'concept', 'Why is an array a poor choice for frequent membership tests on large datasets?', ['It cannot store strings', 'Linear scan is O(n)', 'It uses too little memory', 'It has no indices'], 1, 'Use a hash set/map for fast membership checks.'),
  ],
  devops: [
    q('q1', 'mcq', 'What does Infrastructure as Code provide?', ['Manual server setup', 'Versioned, reproducible environments', 'Automatic password sharing', 'Faster CPU clocks'], 1, 'IaC stores environment definitions in reviewable code.'),
    q('q2', 'tf', 'Immutable deployments replace instances rather than modifying them in place.', ['True', 'False'], 0, 'Replacing instances keeps environments consistent and rollbacks simple.'),
    q('q3', 'concept', 'Which signals form the core of observability?', ['Logs, metrics, traces', 'Only CPU speed', 'Code comments', 'File names'], 0, 'Logs, metrics, and traces explain production behavior.'),
  ],
  docker: [
    q('q1', 'mcq', 'What is a Docker image?', ['A running process', 'An immutable layered template', 'A virtual CPU', 'A log file'], 1, 'Containers are running instances of layered image templates.'),
    q('q2', 'tf', 'Multi-stage builds help keep final images small.', ['True', 'False'], 0, 'Build tools stay in early stages; only runtime artifacts reach the final image.'),
    q('q3', 'concept', 'Why use a .dockerignore file?', ['To disable networking', 'To avoid copying dependencies/secrets and improve caching', 'To rename the image', 'To run as root'], 1, 'Ignoring local artifacts reduces image size and cache invalidation.'),
  ],
  dp: [
    q('q1', 'mcq', 'Which two properties make a problem suitable for dynamic programming?', ['Recursive structure and sorting', 'Optimal substructure and overlapping subproblems', 'Hashability and immutability', 'Concurrency and locking'], 1, 'DP reuses solutions to overlapping subproblems that compose into an optimum.'),
    q('q2', 'tf', 'Memoization is a top-down caching approach; tabulation is bottom-up.', ['True', 'False'], 0, 'Memoization caches recursive calls; tabulation fills a table iteratively.'),
    q('q3', 'output', 'A memoized fib(5) computes fib(4) once instead of twice. What is the main benefit?', ['Avoids repeated subproblem work', 'Removes recursion entirely', 'Uses no memory', 'Guarantees sorted output'], 0, 'Caching prevents exponential recomputation of identical states.'),
  ],
  'error-handling': [
    q('q1', 'mcq', 'Where should an error usually be handled?', ['At every single line', 'At the boundary that can recover or report it', 'Never', 'Only in tests'], 1, 'Handling at the right boundary preserves context and avoids noisy code.'),
    q('q2', 'tf', 'Silently ignoring a returned error is a reliable way to avoid crashes.', ['False', 'True'], 0, 'Ignored errors usually surface later as harder-to-diagnose bugs.'),
    q('q3', 'concept', 'What must happen to resources (files/locks) when an operation fails?', ['They are released on both success and failure paths', 'They are left open', 'They are duplicated', 'They are ignored'], 0, 'Use RAII/try-finally/defer to guarantee cleanup.'),
  ],
  'exception-handling': [
    q('q1', 'mcq', 'What does a finally block guarantee?', ['It runs only on success', 'It runs whether or not an exception occurred', 'It catches all exceptions', 'It prevents exceptions'], 1, 'finally is used for cleanup regardless of the outcome.'),
    q('q2', 'tf', 'Using exceptions for routine control flow is recommended for performance.', ['False', 'True'], 0, 'Exceptions are costly and obscure normal logic; use return values for expected cases.'),
    q('q3', 'concept', 'Why catch specific exception types rather than a blanket catch-all?', ['It is shorter', 'It avoids hiding unexpected bugs', 'It is required by the JVM', 'It skips cleanup'], 1, 'Broad catches mask unrelated failures.'),
  ],
  flexbox: [
    q('q1', 'mcq', 'Which property aligns flex items along the main axis?', ['align-items', 'justify-content', 'flex-direction', 'gap'], 1, 'justify-content aligns on the main axis; align-items on the cross axis.'),
    q('q2', 'tf', 'flex-direction: column makes the vertical axis the main axis.', ['True', 'False'], 0, 'Main axis follows flex-direction.'),
    q('q3', 'output', 'A flex container has display:flex, justify-content:space-between, and 3 children. Where is the middle child?', ['Far left', 'Centered between the first and last', 'Far right', 'Stacked vertically'], 1, 'space-between distributes free space between items, keeping edges flush.'),
  ],
  functional: [
    q('q1', 'mcq', 'What defines a pure function?', ['Uses no variables', 'Depends only on inputs with no side effects', 'Always returns a collection', 'Never calls another function'], 1, 'Purity means determinism plus absence of observable side effects.'),
    q('q2', 'tf', 'Intermediate functional transformations like map/filter are generally lazy in Java Streams.', ['True', 'False'], 0, 'Evaluation begins at the terminal operation.'),
    q('q3', 'concept', 'Why does immutability help concurrent programming?', ['It avoids shared mutable state races', 'It doubles CPU speed', 'It removes the need for memory', 'It guarantees ordering'], 0, 'Immutable values can be shared safely without locks.'),
  ],
  functions: [
    q('q1', 'mcq', 'What is an argument?', ['The name in a function definition', 'The value passed when calling a function', 'The return type', 'A global constant'], 1, 'Parameters are declared in the definition; arguments are supplied at the call site.'),
    q('q2', 'tf', 'A function can return a value and also be stored as a value in many languages.', ['True', 'False'], 0, 'First-class functions support callbacks and higher-order utilities.'),
    q('q3', 'concept', 'Why keep functions small and single-purpose?', ['Easier to test and reuse', 'Faster than all loops', 'Avoids all type errors', 'Requires fewer parameters always'], 0, 'Small focused functions clarify contracts and simplify testing.'),
  ],
  generics: [
    q('q1', 'mcq', 'What is the main benefit of generics?', ['Faster string concatenation', 'Reusable code that preserves compile-time type safety', 'Dynamic typing', 'Automatic serialization'], 1, 'Generics avoid duplication and casts while keeping types checked.'),
    q('q2', 'tf', 'A generic constraint limits which types can be used as type arguments.', ['True', 'False'], 0, 'Bounds/constraints define the operations generic code relies on.'),
    q('q3', 'concept', 'Why is using any instead of a generic often problematic?', ['It increases compile time', 'It discards type safety guarantees', 'It prevents inheritance', 'It breaks all loops'], 1, 'any silences the compiler and moves errors to runtime.'),
  ],
  grid: [
    q('q1', 'mcq', 'What does 1fr mean in grid-template-columns?', ['1 fixed pixel', '1 fraction of available free space', '1 font ratio', '1 row'], 1, 'fr distributes leftover space proportionally.'),
    q('q2', 'tf', 'CSS Grid is designed for two-dimensional (row and column) layout.', ['True', 'False'], 0, 'Grid controls rows and columns together; Flexbox focuses on one axis.'),
    q('q3', 'output', 'grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)) on a 700px container produces how many columns?', ['1', '2', '3', '4'], 2, 'Three tracks of at least 220px fit in 700px (3 × 220 = 660); a fourth would need 880px.'),
  ],
  hooks: [
    q('q1', 'mcq', 'Which hook adds local state to a function component?', ['useEffect', 'useState', 'useMemo', 'useRef'], 1, 'useState returns the current value and a setter that triggers re-render.'),
    q('q2', 'tf', 'Hooks may be called inside conditionals as long as the condition is usually true.', ['False', 'True'], 0, 'Hook call order must be identical across renders.'),
    q('q3', 'concept', 'What is the purpose of useEffect’s dependency array?', ['To memoize CSS', 'To decide when the effect should re-run', 'To define props', 'To prevent all renders'], 1, 'React compares dependencies to determine whether to re-run the effect and clean up.'),
  ],
  indexing: [
    q('q1', 'mcq', 'How do you verify whether a query uses an index?', ['Guess from table size', 'Inspect the query plan (EXPLAIN)', 'Count columns', 'Restart the database'], 1, 'EXPLAIN shows the access path chosen by the optimizer.'),
    q('q2', 'tf', 'Indexes speed up reads but add write and storage overhead.', ['True', 'False'], 0, 'Every insert/update/delete must maintain the index.'),
    q('q3', 'concept', 'Why is indexing a boolean column with two values usually low value?', ['Booleans cannot be indexed', 'Low selectivity means the planner still scans many rows', 'It breaks SQL syntax', 'It deletes NULLs'], 1, 'Low-cardinality columns rarely narrow results enough to justify index cost.'),
  ],
  inference: [
    q('q1', 'mcq', 'What is type inference?', ['Runtime guessing of values', 'Compiler deduction of unstated types', 'Automatic type conversion', 'Removing all types'], 1, 'The compiler infers types from initializers and context while still checking statically.'),
    q('q2', 'tf', 'Type inference weakens compile-time type safety.', ['False', 'True'], 0, 'Inferred types are genuine static types.'),
    q('q3', 'concept', 'Where are explicit annotations still valuable?', ['On every local variable', 'At public API boundaries or ambiguous expressions', 'Never', 'Only in comments'], 1, 'Annotations document contracts and resolve ambiguity.'),
  ],
  inheritance: [
    q('q1', 'mcq', 'When is inheritance most appropriate?', ['Whenever two classes share any code', 'For a genuine is-a specialization', 'To avoid writing constructors', 'To make fields public'], 1, 'Inheritance models true is-a relationships; otherwise prefer composition.'),
    q('q2', 'tf', 'Deep inheritance hierarchies tend to increase coupling.', ['True', 'False'], 0, 'Changes in base classes can cascade unexpectedly through subclasses.'),
    q('q3', 'concept', 'What is method overriding?', ['Adding a new static method', 'Replacing a base implementation in a subclass', 'Deleting a parent class', 'Renaming a field'], 1, 'A subclass provides its own implementation of an inherited method.'),
  ],
  joins: [
    q('q1', 'mcq', 'Which JOIN keeps every row from the left table even when there is no match?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'], 1, 'LEFT JOIN fills unmatched right-side columns with NULL.'),
    q('q2', 'tf', 'The ON clause defines how rows from the joined tables relate.', ['True', 'False'], 0, 'ON specifies the relationship (usually primary/foreign key).'),
    q('q3', 'output', 'users(3 rows) LEFT JOIN orders on user_id where 2 users have orders. How many rows at minimum?', ['2', '3', '5', '6'], 1, 'LEFT JOIN preserves all 3 users, with NULL order columns for the unmatched user.'),
  ],
  kubernetes: [
    q('q1', 'mcq', 'What is the smallest deployable unit in Kubernetes?', ['Node', 'Pod', 'Cluster', 'Namespace'], 1, 'A Pod wraps one or more tightly coupled containers.'),
    q('q2', 'tf', 'A Service gives stable networking to a changing set of Pods.', ['True', 'False'], 0, 'Services provide a stable virtual IP and DNS name for Pod discovery.'),
    q('q3', 'concept', 'What does reconciliation mean in Kubernetes?', ['Merging YAML files', 'Controllers driving actual state toward declared desired state', 'Deleting all pods', 'Running tests'], 1, 'Control loops continuously compare and correct actual vs desired state.'),
  ],
  lifetimes: [
    q('q1', 'mcq', 'What does a Rust lifetime annotation describe?', ['How long a program runs', 'How long a reference remains valid', 'Object allocation size', 'Thread priority'], 1, 'Lifetimes express the validity relationship between references and owners.'),
    q('q2', 'tf', 'Most function lifetimes are inferred without explicit annotations.', ['True', 'False'], 0, 'The compiler infers lifetimes unless a relationship is ambiguous.'),
    q('q3', 'concept', 'Why is returning a reference to a local variable rejected?', ['Local variables are immutable', 'The local is dropped before the caller uses the reference', 'References require heap memory', 'It uses too much stack'], 1, 'That would produce a dangling reference to freed stack memory.'),
  ],
  loops: [
    q('q1', 'mcq', 'What causes an infinite loop?', ['A loop body with no print', 'A condition that never becomes false and no break', 'Using for instead of while', 'An accumulator variable'], 1, 'Termination requires state progress toward the stop condition.'),
    q('q2', 'tf', 'An off-by-one error is a boundary mistake such as using <= instead of <.', ['True', 'False'], 0, 'Boundary conditions deserve explicit tests.'),
    q('q3', 'output', 'A for loop runs i = 1; i <= 5; i++ and adds i to sum starting at 0. What is sum?', ['10', '14', '15', '20'], 2, '1 + 2 + 3 + 4 + 5 = 15.'),
  ],
  'memory-management': [
    q('q1', 'mcq', 'What is a memory leak?', ['Using too many CPU cores', 'Allocated memory that is never released', 'A stack overflow', 'A null pointer'], 1, 'Leaks accumulate when allocations are never freed.'),
    q('q2', 'tf', 'RAII ties resource cleanup to object lifetime.', ['True', 'False'], 0, 'Destructors release resources automatically when objects leave scope.'),
    q('q3', 'concept', 'What does use-after-free refer to?', ['Reading a file twice', 'Accessing memory after it was released', 'Reusing a loop counter', 'Calling a function twice'], 1, 'Accessing freed memory is undefined behavior and a serious bug.'),
  ],
  'memory-safety': [
    q('q1', 'mcq', 'Which rule prevents overlapping aliasing and mutation bugs in Rust?', ['Global garbage collection', 'Many immutable borrows OR one mutable borrow', 'Unlimited raw pointers', 'Disabling the borrow checker'], 1, 'Exclusive mutable access prevents data races and iterator invalidation.'),
    q('q2', 'tf', 'Rust’s borrow checker catches many memory errors at compile time.', ['True', 'False'], 0, 'Ownership/borrowing rules are enforced during compilation.'),
    q('q3', 'concept', 'What is a dangling reference?', ['A reference with a short name', 'A reference pointing to data that no longer exists', 'A reference to a constant', 'A null integer'], 1, 'Dangling references are prevented by Rust lifetimes.'),
  ],
  metaprogramming: [
    q('q1', 'mcq', 'What is reflection?', ['Mirroring a database', 'Runtime inspection of program structure', 'Encrypting source code', 'Compiling twice'], 1, 'Reflection lets code examine classes, methods, and metadata at runtime.'),
    q('q2', 'tf', 'Generated code still needs clear documentation and tests.', ['True', 'False'], 0, 'Metaprogramming reduces boilerplate but does not remove correctness requirements.'),
    q('q3', 'concept', 'Why scope Ruby extensions with modules/refinements instead of monkey-patching core classes globally?', ['Faster garbage collection', 'Avoids unexpected side effects across unrelated code', 'Removes all runtime errors', 'Enables multithreading'], 1, 'Global changes to core classes affect the entire application.'),
  ],
  migrations: [
    q('q1', 'mcq', 'What is expand-and-contract?', ['Deleting and recreating the database', 'Adding new schema, backfilling, switching app, then dropping old', 'Running migrations twice', 'Compressing backups'], 1, 'Phased changes keep old and new app versions compatible during rollouts.'),
    q('q2', 'tf', 'Dropping a column before the old application version is gone can break running code.', ['True', 'False'], 0, 'Backward compatibility matters during deployments.'),
    q('q3', 'concept', 'Why backfill new columns in batches?', ['To avoid long locks and timeouts on large tables', 'To skip tests', 'To remove indexes', 'To change data types implicitly'], 0, 'Large single updates can lock rows and exhaust transaction logs.'),
  ],
  modules: [
    q('q1', 'mcq', 'What is the purpose of a module’s public exports?', ['To define its minimal external API', 'To expose every local variable', 'To delete unused files', 'To configure the CPU'], 0, 'Small public APIs keep internals free to change.'),
    q('q2', 'tf', 'Circular module dependencies can cause initialization bugs.', ['True', 'False'], 0, 'Extract shared code into an independent leaf module to break cycles.'),
    q('q3', 'concept', 'Why do module systems help tree-shaking?', ['They minify names only', 'Static import/export structure lets bundlers drop unused code', 'They cache network calls', 'They remove all types'], 1, 'Explicit static dependencies make unused exports removable.'),
  ],
  'null-safety': [
    q('q1', 'mcq', 'In Kotlin, what does String? mean?', ['A string with question marks', 'A nullable String', 'A constant string', 'A subtype of Any only'], 1, 'The ? suffix marks a type as able to hold null.'),
    q('q2', 'tf', 'The Elvis operator ?: supplies a default value when the left side is null.', ['True', 'False'], 0, 'name ?: "guest" returns "guest" only when name is null.'),
    q('q3', 'concept', 'Why should !! be used sparingly?', ['It is slower than all operators', 'It throws NullPointerException when the value is null', 'It converts types', 'It disables the compiler'], 1, '!! asserts non-nullness and defeats compile-time null safety.'),
  ],
  oauth: [
    q('q1', 'mcq', 'Which OAuth 2.0 flow is recommended for browser/mobile public clients?', ['Implicit flow with tokens in URL', 'Authorization Code + PKCE', 'Resource Owner Password flow', 'Client Credentials with embedded secret'], 1, 'Authorization Code + PKCE protects public clients without a client secret.'),
    q('q2', 'tf', 'Access tokens should be validated for signature, issuer, audience, and expiry.', ['True', 'False'], 0, 'All claims matter for token security.'),
    q('q3', 'concept', 'What is the role of scopes in OAuth?', ['Styling API responses', 'Limiting what a token is allowed to access', 'Compressing tokens', 'Choosing HTTP versions'], 1, 'Scopes express least-privilege permissions.'),
  ],
  objects: [
    q('q1', 'mcq', 'What does encapsulation mean?', ['Making all fields public', 'Hiding internals behind a clear interface', 'Removing all methods', 'Inheriting from Object'], 1, 'Encapsulation protects invariants by controlling access to state.'),
    q('q2', 'tf', 'An object instance holds its own state separate from other instances of the same class.', ['True', 'False'], 0, 'Each instance has independent field values.'),
    q('q3', 'concept', 'Why avoid "god objects" with many unrelated responsibilities?', ['They are harder to test and maintain', 'They cannot have methods', 'They use less memory', 'They run faster'], 0, 'Splitting by responsibility improves cohesion and reuse.'),
  ],
  oop: [
    q('q1', 'mcq', 'Which principle means exposing essentials while hiding implementation details?', ['Inheritance', 'Abstraction', 'Polymorphism', 'Overloading'], 1, 'Abstraction defines a simplified contract.'),
    q('q2', 'tf', 'Composition is often preferable to deep inheritance.', ['True', 'False'], 0, 'Composition reduces coupling and makes behavior easier to swap.'),
    q('q3', 'concept', 'What does polymorphism allow?', ['One interface with different implementations', 'Only one class in a program', 'Public fields everywhere', 'No constructors'], 0, 'Callers depend on a common contract while concrete behavior varies.'),
  ],
  ownership: [
    q('q1', 'mcq', 'What happens when a Rust value is moved to another binding?', ['Both bindings own it', 'The previous binding can no longer use it', 'The value is copied', 'A GC reference is created'], 1, 'Move transfers sole ownership; the old binding becomes invalid.'),
    q('q2', 'tf', 'Small Copy types like i32 duplicate their value instead of moving.', ['True', 'False'], 0, 'Copy types implement Copy and can be used after assignment.'),
    q('q3', 'concept', 'How can a function read a String without taking ownership?', ['Take &String / &str', 'Call clone() always', 'Use a global variable', 'Cast to i32'], 0, 'Borrowing with a reference avoids consuming the caller’s value.'),
  ],
  performance: [
    q('q1', 'mcq', 'What should come before optimizing a hot path?', ['Rewriting in assembly', 'Measuring/profiling a baseline', 'Removing all tests', 'Adding more caches'], 1, 'Measurement identifies the real bottleneck and verifies improvements.'),
    q('q2', 'tf', 'Algorithmic complexity usually matters more than micro-optimizations at scale.', ['True', 'False'], 0, 'O(n^2) to O(n log n) beats constant-factor tweaks on large inputs.'),
    q('q3', 'concept', 'Why focus on hot paths?', ['They execute frequently and dominate total time', 'They are the shortest functions', 'They have the fewest comments', 'They never allocate memory'], 0, 'Small savings multiplied by millions of calls become significant.'),
  ],
  pointers: [
    q('q1', 'mcq', 'What does dereferencing a pointer do?', ['Allocates memory', 'Accesses the value at the stored address', 'Deletes the variable', 'Prints the memory address'], 1, 'The unary * operator reads/writes the pointed-to value in C.'),
    q('q2', 'tf', 'Dereferencing a NULL or invalid pointer causes undefined behavior/crashes.', ['True', 'False'], 0, 'Always validate pointer validity and lifetime.'),
    q('q3', 'output', 'int x = 5; int *p = &x; *p = 9; What is x now?', ['5', '9', 'Address of x', 'Unchanged'], 1, 'Writing through p modifies the underlying variable x.'),
  ],
  'props-state': [
    q('q1', 'mcq', 'Who owns a component’s state?', ['The parent always', 'The component that declared it', 'The browser', 'The router'], 1, 'State is local to its owner; props come from the parent.'),
    q('q2', 'tf', 'Copying a prop directly into state is a common way to keep them in sync.', ['False', 'True'], 0, 'Copies drift out of sync; use props directly or lift state.'),
    q('q3', 'concept', 'When should state be lifted up?', ['When multiple components need the same value', 'For every static label', 'Only when using CSS', 'Never'], 0, 'The nearest common parent can own shared state and pass it down.'),
  ],
  queries: [
    q('q1', 'mcq', 'Which clause filters rows before projection?', ['SELECT', 'WHERE', 'ORDER BY', 'LIMIT'], 1, 'WHERE determines which rows enter the result.'),
    q('q2', 'tf', 'Listing explicit columns instead of SELECT * is safer for application queries.', ['True', 'False'], 0, 'Explicit columns reduce transferred data and tolerate schema changes better.'),
    q('q3', 'concept', 'Why is a missing WHERE on UPDATE or DELETE dangerous?', ['It returns no rows', 'It modifies or deletes every row in the table', 'It is a syntax error', 'It creates an index'], 1, 'Always verify filters and use transactions for writes.'),
  ],
  reactivity: [
    q('q1', 'mcq', 'What triggers a UI re-render in a reactive component?', ['A CSS comment', 'A state update', 'Renaming a file', 'Changing indentation'], 1, 'Updating state schedules a render with the new values.'),
    q('q2', 'tf', 'Derived values should usually be duplicated into separate state variables.', ['False', 'True'], 0, 'Compute derived values from state so they cannot drift out of sync.'),
    q('q3', 'concept', 'Why update objects/arrays immutably in React state?', ['To avoid extra renders and ensure change detection', 'Because JS forbids mutation', 'To reduce memory always', 'To skip keys'], 0, 'New references signal React that state changed.'),
  ],
  responsive: [
    q('q1', 'mcq', 'Which approach best avoids horizontal overflow on small screens?', ['Fixed 1200px widths', 'Fluid layouts with max-width and flexible tracks', 'Inline pixel styles', 'Disabling the viewport meta tag'], 1, 'Relative units and flexible grids adapt to available width.'),
    q('q2', 'tf', 'Mobile-first CSS starts with small-screen styles and adds breakpoints upward.', ['True', 'False'], 0, 'Progressive enhancement keeps base styles simple.'),
    q('q3', 'concept', 'Why test with real content lengths, not short placeholder words?', ['Long text can wrap and overflow layouts', 'Placeholders are invalid HTML', 'It speeds up CSS parsing', 'It removes breakpoints'], 0, 'Realistic content reveals wrapping and clipping problems.'),
  ],
  routing: [
    q('q1', 'mcq', 'What is a route parameter?', ['A query cache setting', 'A dynamic URL segment such as :id', 'A CSS variable', 'A component prop only'], 1, 'Patterns like /courses/:id capture dynamic values from the URL.'),
    q('q2', 'tf', 'Navigation links should be real anchors/link components rather than plain buttons.', ['True', 'False'], 0, 'Links support accessibility, open-in-new-tab, and shareable URLs.'),
    q('q3', 'concept', 'Why define a not-found (404) route?', ['To handle unknown URLs gracefully', 'To disable all other routes', 'To speed up bundling', 'To skip authentication'], 0, 'Users should see a helpful recovery path on bad URLs.'),
  ],
  security: [
    q('q1', 'mcq', 'How do you prevent SQL injection?', ['Escape by concatenating quotes', 'Use parameterized queries', 'Hide the form', 'Use GET instead of POST'], 1, 'Parameters keep SQL code separate from untrusted values.'),
    q('q2', 'tf', 'Passwords should be stored hashed with a slow, salted algorithm.', ['True', 'False'], 0, 'bcrypt/Argon2 with per-user salts resist offline cracking.'),
    q('q3', 'concept', 'Why are client-side permission checks insufficient?', ['Browsers do not support them', 'Clients can be bypassed; enforce authorization server-side', 'They slow down CSS', 'They only work on HTTPS'], 1, 'Every protected API must authorize on the server.'),
  ],
  'state-management': [
    q('q1', 'mcq', 'Where should state live by default?', ['In a global store', 'As close as possible to where it is used', 'In localStorage', 'In CSS'], 1, 'Local state minimizes coupling and unnecessary re-renders.'),
    q('q2', 'tf', 'Server cache data and client UI state have different lifecycle concerns.', ['True', 'False'], 0, 'Server data needs invalidation/refetching; UI state is local to the client.'),
    q('q3', 'concept', 'What is a symptom of duplicating the same state in several places?', ['Faster rendering', 'Values drifting out of sync', 'Fewer components', 'Smaller bundles'], 1, 'A single source of truth prevents inconsistent UI.'),
  ],
  streams: [
    q('q1', 'mcq', 'Which kind of Stream operation triggers pipeline execution?', ['Intermediate', 'Terminal', 'Lazy', 'Static'], 1, 'Intermediate operations are lazy until a terminal operation runs.'),
    q('q2', 'tf', 'A Java Stream can be reused after calling a terminal operation.', ['False', 'True'], 0, 'Streams are consumed once; create a new stream from the source.'),
    q('q3', 'output', 'Stream.of(1,2,3,4).filter(n -> n % 2 == 0).map(n -> n * 10) produces which values when collected?', ['[10, 20, 30, 40]', '[20, 40]', '[1, 3]', '[2, 4]'], 1, 'Even numbers 2 and 4 become 20 and 40.'),
  ],
  strings: [
    q('q1', 'mcq', 'Why should untrusted strings not be concatenated into SQL or HTML?', ['They are too long', 'Injection vulnerabilities', 'They cannot be encoded', 'They are always null'], 1, 'String concatenation can alter query/HTML structure; use parameters or escaping.'),
    q('q2', 'tf', 'In UTF-8, one character is not necessarily one byte.', ['True', 'False'], 0, 'Multi-byte Unicode characters require byte-aware APIs.'),
    q('q3', 'concept', 'What is an empty-string edge case to consider?', ['length() returns 0 and slicing/searching must not fail', 'It is always null', 'It cannot be stored', 'It sorts last always'], 0, 'Validate and handle empty input explicitly.'),
  ],
  styling: [
    q('q1', 'mcq', 'Which selector typically has higher specificity?', ['.card', 'div', 'body div', '*'], 0, 'Class selectors outrank element and universal selectors.'),
    q('q2', 'tf', 'Overusing !important makes styles harder to override cleanly.', ['True', 'False'], 0, 'Manage cascade and specificity instead of forcing declarations.'),
    q('q3', 'concept', 'What should a complete component style include?', ['Only desktop colors', 'Interactive states such as hover/focus/disabled', 'Only inline styles', 'No spacing'], 1, 'Interactive and accessible states are part of the component contract.'),
  ],
  swiftui: [
    q('q1', 'mcq', 'Which property wrapper stores local mutable state owned by a SwiftUI View?', ['@Binding', '@State', '@Published', '@EnvironmentObject'], 1, '@State is designed for local value state owned by the view.'),
    q('q2', 'tf', 'Running network requests inside body is recommended.', ['False', 'True'], 0, 'body may execute repeatedly; perform side effects in .task or a ViewModel.'),
    q('q3', 'concept', 'What is @Binding used for?', ['Sharing a mutable value owned by another view', 'Caching images', 'Declaring a class', 'Importing modules'], 0, 'A binding gives a child read/write access to parent-owned state.'),
  ],
  syntax: [
    q('q1', 'mcq', 'What does a parser check?', ['Network latency', 'Whether source code follows grammar rules', 'Database indexes', 'User permissions'], 1, 'Parsing validates syntax structure before execution.'),
    q('q2', 'tf', 'Syntax errors generally must be fixed before a program can run.', ['True', 'False'], 0, 'Invalid structure prevents compilation/interpretation.'),
    q('q3', 'concept', 'Why use a formatter/linter in a team?', ['To enforce consistent syntax/style and catch mistakes early', 'To increase server memory', 'To remove all comments', 'To replace tests'], 0, 'Automation reduces syntax/style churn in reviews.'),
  ],
  templates: [
    q('q1', 'mcq', 'When are C++ templates instantiated?', ['At runtime for every call', 'At compile time for concrete types used', 'Only during linking', 'Never'], 1, 'The compiler generates concrete code for each instantiation.'),
    q('q2', 'tf', 'Template definitions usually belong in headers so instantiation can see them.', ['True', 'False'], 0, 'Instantiation requires the complete template definition in the translation unit.'),
    q('q3', 'concept', 'What do concepts/requires clauses improve?', ['Type-checking diagnostics on template arguments', 'GPU speed', 'String formatting', 'File IO'], 0, 'Constraints document requirements and produce clearer compile errors.'),
  ],
  testing: [
    q('q1', 'mcq', 'What does the "Assert" step of Arrange-Act-Assert do?', ['Sets up fixtures', 'Calls the function', 'Checks actual output against expected', 'Deletes the test'], 2, 'Assertions verify observable behavior.'),
    q('q2', 'tf', 'Tests that depend on current wall-clock time tend to be flaky.', ['True', 'False'], 0, 'Inject a clock or fixed timestamp for determinism.'),
    q('q3', 'concept', 'Why prefer asserting behavior over implementation details?', ['Tests survive harmless refactors', 'Tests run faster always', 'No mocks are ever needed', 'Coverage becomes automatic'], 0, 'Behavioral assertions check contracts rather than internal structure.'),
  ],
  'testing-infra': [
    q('q1', 'mcq', 'What makes a test hermetic?', ['It uses live production APIs', 'It has no nondeterministic external dependencies', 'It runs only at night', 'It has no assertions'], 1, 'Hermetic tests use fixtures/fakes for repeatable results.'),
    q('q2', 'tf', 'Flaky tests should be fixed promptly because they erode trust in CI.', ['True', 'False'], 0, 'Ignoring flakes leads to ignored failures and broken builds.'),
    q('q3', 'concept', 'Why create fresh fixtures per test?', ['To avoid order-dependent state leakage', 'To reduce code size', 'To skip setup', 'To share mutable globals'], 0, 'Isolation keeps tests independent and parallel-safe.'),
  ],
  transactions: [
    q('q1', 'mcq', 'Which ACID property means all-or-nothing execution?', ['Isolation', 'Atomicity', 'Durability', 'Consistency'], 1, 'Atomicity guarantees partial changes are rolled back on failure.'),
    q('q2', 'tf', 'ROLLBACK undoes all uncommitted changes in a transaction.', ['True', 'False'], 0, 'Rollback restores the database to the state before the transaction began.'),
    q('q3', 'concept', 'Why keep transactions short?', ['Long transactions hold locks and increase contention', 'Short transactions use fewer SQL keywords', 'SQL forbids long transactions', 'They disable indexes'], 0, 'Move slow external calls outside the transaction.'),
  ],
  types: [
    q('q1', 'mcq', 'What is a union type?', ['A type combining only objects', 'A type that may be one of several alternatives', 'A type with no fields', 'A runtime cast'], 1, 'Unions model values such as string | number or a discriminated result.'),
    q('q2', 'tf', 'Narrowing refines a broad type after a runtime check.', ['True', 'False'], 0, 'After checking a tag/typeof/guard, the compiler allows safe access.'),
    q('q3', 'concept', 'Why avoid any as a blanket escape hatch?', ['It increases file size', 'It removes compile-time guarantees', 'It prevents imports', 'It breaks JSON'], 1, 'Model real shapes with types/unions instead.'),
  ],
  variables: [
    q('q1', 'mcq', 'What does a variable’s scope determine?', ['Its color in the editor', 'Where it can be accessed', 'Its disk location', 'Its network port'], 1, 'Scope controls visibility and lifetime of a binding.'),
    q('q2', 'tf', 'Using descriptive variable names improves maintainability.', ['True', 'False'], 0, 'Names communicate intent to future readers.'),
    q('q3', 'concept', 'Why initialize a variable before reading it?', ['Uninitialized reads cause errors or unpredictable values', 'It saves memory', 'It is required only in Python', 'It changes the CPU architecture'], 0, 'Reading before assignment is undefined or a compile error in many languages.'),
  ],
  variance: [
    q('q1', 'mcq', 'Which variance is appropriate for a read-only producer of T?', ['Covariant', 'Contravariant', 'Invariant', 'Bivariant'], 0, 'Producers only emit T, so subtype relationships can be preserved (out/covariant).'),
    q('q2', 'tf', 'A mutable container of Dog is generally not a subtype of a mutable container of Animal.', ['True', 'False'], 0, 'Otherwise you could insert a Cat into a Dog container.'),
    q('q3', 'concept', 'What does contravariance allow?', ['Consumer<Animal> used where Consumer<Dog> is expected', 'Consumer<Dog> used where Consumer<Animal> is expected', 'Any cast between unrelated types', 'No generic relationships'], 0, 'A handler accepting the broader Animal can safely handle any Dog.'),
  ],
};
