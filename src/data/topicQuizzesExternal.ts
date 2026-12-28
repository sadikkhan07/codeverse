import type { LessonQuiz } from './courseContent';

const q = (
  id: string,
  type: LessonQuiz['type'],
  question: string,
  options: string[],
  answerIndex: number,
  explanation: string
): LessonQuiz => ({ id, type, question, options, answerIndex, explanation });

/** Authored knowledge checks for external-course topics. */
export const EXTERNAL_TOPIC_QUIZZES: Record<string, LessonQuiz[]> = {
  distributed: [
    q('q1', 'mcq', 'What does the CAP theorem say happens during a network partition?', ['All nodes become leaders', 'A system must choose between linearizable consistency and availability', 'Replication stops working permanently', 'Clocks synchronize automatically'], 1, 'With a partition, you cannot both reject writes for consistency and answer every request with the latest value.'),
    q('q2', 'tf', 'Wall-clock timestamps are a reliable way to order events across independent machines.', ['False', 'True'], 0, 'Clock skew makes physical timestamps unreliable; use logical clocks or consensus ordering.'),
    q('q3', 'concept', 'Why should retries be idempotent in a distributed system?', ['To reduce memory usage', 'Because messages may be duplicated after a timeout', 'To avoid using encryption', 'Because nodes never fail'], 1, 'A timeout does not prove the request failed; the server may have applied it already.'),
  ],
  raft: [
    q('q1', 'mcq', 'How does Raft ensure only one leader is elected per term?', ['A fixed coordinator chooses it', 'A candidate needs votes from a majority of servers', 'The lowest-index server always wins', 'Followers disable elections'], 1, 'Any two majorities overlap, so two candidates cannot both win in the same term.'),
    q('q2', 'output', 'In a 5-node Raft cluster, how many nodes can fail while the cluster still makes progress?', ['0', '1', '2', '4'], 2, '3 of 5 nodes form a majority, so 2 failures are tolerated.'),
    q('q3', 'tf', 'Raft uses randomized election timeouts to reduce repeated split votes.', ['True', 'False'], 0, 'Randomized timeouts make one candidate likely to time out first and win the election.'),
  ],
  consensus: [
    q('q1', 'mcq', 'Which pair of properties does the FLP impossibility result show cannot both be guaranteed in a fully asynchronous crash-prone model?', ['Safety and replication', 'Deterministic termination and safety', 'Availability and storage', 'Encryption and agreement'], 1, 'FLP shows no deterministic protocol guarantees both agreement (safety) and termination with even one possible crash.'),
    q('q2', 'tf', 'A replicated state machine requires deterministic command execution on every node.', ['True', 'False'], 0, 'Nondeterministic results make identical logs produce divergent state.'),
    q('q3', 'concept', 'What is the difference between safety and liveness?', ['Safety is faster', 'Safety means nothing bad happens; liveness means something good eventually happens', 'They are synonyms', 'Liveness only applies to storage'], 1, 'Consensus protocols preserve safety at all times and regain liveness once timing stabilizes.'),
  ],
  dsa: [
    q('q1', 'mcq', 'What is the average lookup complexity of a well-designed hash table?', ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], 0, 'Hash tables map keys to buckets for average constant-time lookup.'),
    q('q2', 'tf', 'Big-O notation describes how resource usage grows with input size.', ['True', 'False'], 0, 'It characterizes growth rate, abstracting away machine-specific constant factors.'),
    q('q3', 'concept', 'Why is a hash map often better than a nested loop for finding pairs with a target sum?', ['It uses no memory', 'It turns an O(n^2) scan into roughly O(n) lookups', 'It sorts the input automatically', 'It avoids all edge cases'], 1, 'Storing seen values lets each element check its complement in average O(1).'),
  ],
  database: [
    q('q1', 'mcq', 'What does the A in ACID stand for?', ['Availability', 'Atomicity', 'Asynchrony', 'Authentication'], 1, 'Atomicity means all operations in a transaction succeed or none take effect.'),
    q('q2', 'tf', 'A write-ahead log (WAL) records changes before they are applied to data pages.', ['True', 'False'], 0, 'Logging first allows crash recovery to redo or undo uncommitted changes.'),
    q('q3', 'concept', 'What is the purpose of a foreign key constraint?', ['To encrypt a column', 'To enforce that a referenced row exists', 'To speed up all queries automatically', 'To store JSON'], 1, 'Foreign keys maintain referential integrity between related tables.'),
  ],
  sql: [
    q('q1', 'mcq', 'Which clause filters rows before grouping?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 0, 'WHERE filters individual rows; HAVING filters groups after GROUP BY.'),
    q('q2', 'output', 'Which join keeps all rows from the left table even when no right row matches?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'], 1, 'LEFT JOIN fills unmatched right-side columns with NULL while preserving left rows.'),
    q('q3', 'mcq', 'Why use parameterized queries instead of string concatenation?', ['They are shorter to type', 'They prevent SQL injection', 'They disable transactions', 'They remove the need for indexes'], 1, 'Bound parameters are treated as data, never as executable SQL syntax.'),
  ],
  fullstack: [
    q('q1', 'mcq', 'Why must authorization be enforced on the server?', ['Browsers cannot send requests', 'Clients can be bypassed or modified by attackers', 'Servers have no database', 'It reduces bundle size'], 1, 'Frontend checks improve UX but cannot protect data or privileged endpoints.'),
    q('q2', 'tf', 'Secrets such as database passwords belong in client-side JavaScript bundles.', ['False', 'True'], 0, 'Shipped client code is public; secrets must stay on the server.'),
    q('q3', 'concept', 'What is the role of a database migration?', ['To move the app to a new domain', 'To apply a versioned, repeatable schema change', 'To delete all user data', 'To replace HTTP with SQL'], 1, 'Migrations evolve schemas predictably across environments and deployments.'),
  ],
  react: [
    q('q1', 'mcq', 'What causes a React component to re-render?', ['Mutating a plain local variable', 'A change to its state or props (or a parent render)', 'Editing the DOM directly', 'Calling console.log'], 1, 'React schedules renders when state updates or parent/prop values change.'),
    q('q2', 'tf', 'Mutating a state array in place is a reliable way to trigger a correct re-render.', ['False', 'True'], 0, 'Create a new array/object so React sees a changed reference.'),
    q('q3', 'concept', 'Why do lists need stable key props?', ['To style items', 'So React can match items across renders and preserve state', 'To enable CSS grid', 'To prevent network requests'], 1, 'Stable unique ids avoid mis-associating component state when lists reorder.'),
  ],
  graphql: [
    q('q1', 'mcq', 'What does a GraphQL resolver do?', ['Parses the client’s network socket', 'Computes the value for one field in the schema', 'Compiles CSS', 'Runs database migrations'], 1, 'Each field has a resolver that fetches or derives its value.'),
    q('q2', 'tf', 'GraphQL queries can request a subset of an object’s fields in one round trip.', ['True', 'False'], 0, 'The client specifies the exact response shape, avoiding over-fetching.'),
    q('q3', 'concept', 'What causes the N+1 problem in GraphQL, and how do you mitigate it?', ['One query per field type; use caching headers', 'One database call per parent item; batch and cache resolver loads', 'Too many HTTP verbs; use REST instead', 'Large JSON bodies; enable gzip'], 1, 'Batching loaders collapse many per-item fetches into one query per batch.'),
  ],
  rest: [
    q('q1', 'mcq', 'Which HTTP method is both safe and idempotent?', ['POST', 'PATCH', 'GET', 'PUT'], 2, 'GET is safe (no state change) and idempotent (repeating has the same effect).'),
    q('q2', 'tf', 'Using GET to delete a resource is considered good REST design.', ['False', 'True'], 0, 'GET must be safe; state changes belong to POST/PUT/PATCH/DELETE.'),
    q('q3', 'concept', 'What does statelessness mean for a REST API?', ['No data is stored anywhere', 'Each request includes everything needed; no server-side session state', 'Only GET is allowed', 'Responses cannot include JSON'], 1, 'Stateless requests make horizontal scaling and caching straightforward.'),
  ],
  compilers: [
    q('q1', 'mcq', 'What is the correct high-level order of a classic compiler pipeline?', ['Codegen -> Parse -> Lex', 'Lex -> Parse -> Semantic analysis -> IR -> Optimize -> Codegen', 'Parse -> Lex -> Optimize -> Codegen', 'IR -> Lex -> Parse -> Codegen'], 1, 'Characters become tokens, then an AST, then checked semantics and IR before code generation.'),
    q('q2', 'tf', 'An AST preserves every whitespace character from the source file.', ['False', 'True'], 0, 'The AST captures structural meaning and discards incidental formatting tokens.'),
    q('q3', 'concept', 'Why is an intermediate representation (IR) useful?', ['It makes source code shorter', 'It decouples the language front end from target-specific back ends', 'It replaces the parser', 'It guarantees no bugs'], 1, 'One front end can target many architectures through a shared IR.'),
  ],
  parsers: [
    q('q1', 'output', 'How should 1 + 2 * 3 parse in a standard arithmetic grammar?', ['(1 + 2) * 3', '1 + (2 * 3)', '1 * (2 + 3)', 'Invalid expression'], 1, 'Multiplication has higher precedence than addition.'),
    q('q2', 'mcq', 'Which parsing strategy builds a tree top-down by expanding grammar rules?', ['Recursive descent', 'Shift-reduce LR', 'Lexical scanning', 'Register allocation'], 0, 'Recursive descent implements one function per grammar rule and derives from the start symbol.'),
    q('q3', 'tf', 'A parser rule that recurses without consuming input can loop forever.', ['True', 'False'], 0, 'Every recursive path must consume a token or eventually fail with a syntax error.'),
  ],
  lexing: [
    q('q1', 'mcq', 'What is "maximal munch" in lexing?', ['Skipping all comments', 'Taking the longest valid token match at the current position', 'Reading the entire file at once', 'Sorting tokens alphabetically'], 1, 'It ensures >= becomes one operator instead of > followed by =.'),
    q('q2', 'tf', 'A token carries both its category/type and its source position.', ['True', 'False'], 0, 'Positions enable precise compiler diagnostics.'),
    q('q3', 'concept', 'Why must a lexer update line numbers when skipping whitespace?', ['To allocate more memory', 'So later tokens and error messages have accurate line numbers', 'To sort the token stream', 'To detect keywords'], 1, 'Newlines inside skipped whitespace still affect the location of every following token.'),
  ],
  nfa: [
    q('q1', 'mcq', 'What makes an NFA nondeterministic?', ['It has no accepting states', 'It can have multiple active states and epsilon transitions', 'It only accepts finite inputs', 'It cannot represent Kleene star'], 1, 'Multiple transitions or epsilon moves allow several simultaneously reachable states.'),
    q('q2', 'tf', 'Thompson’s construction builds an NFA from a regular expression.', ['True', 'False'], 0, 'It combines small NFA fragments for literals, concatenation, union, and star.'),
    q('q3', 'concept', 'Why compute epsilon closure at every simulation step?', ['To shrink the input string', 'To include all states reachable without consuming a character', 'To convert characters to integers', 'To sort accepting states'], 1, 'Missing epsilon closure skips reachable states and rejects valid matches.'),
  ],
  dfa: [
    q('q1', 'mcq', 'How many next states can a DFA have for a given state and input symbol?', ['Zero or many', 'Exactly one', 'Always two', 'Unlimited'], 1, 'Determinism means one transition per (state, symbol) pair, including a dead/error state.'),
    q('q2', 'tf', 'Every NFA can be converted into an equivalent DFA via subset construction.', ['True', 'False'], 0, 'Subset construction makes DFA states represent sets of NFA states.'),
    q('q3', 'concept', 'Why add a dead/sink state to a DFA transition table?', ['To accept empty input', 'To handle invalid symbol transitions deterministically', 'To minimize memory', 'To enable epsilon moves'], 1, 'A non-accepting sink keeps the transition function total and rejects invalid inputs.'),
  ],
};
