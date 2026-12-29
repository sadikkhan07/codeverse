import type { CatalogCourse } from '../types/codeverse';
import { EXTRA_TOPICS } from './courseTopicsExtra';
import { MORE_TOPICS } from './courseTopicsMore';
import { TOPIC_QUIZZES } from './topicQuizzes';
import { CORE_CODE_PACKS } from './codePacksCore';
import { WEB_CODE_PACKS } from './codePacksWeb';
import { SYSTEMS_CODE_PACKS } from './codePacksSystems';
import { HTML_TOPICS } from './courseTopicsHtml';
import { HTML_TOPIC_QUIZZES } from './topicQuizzesHtml';
import { HTML_CODE_PACKS } from './codePacksHtml';
import { JAVASCRIPT_TOPICS } from './courseTopicsJavaScript';
import { JAVASCRIPT_TOPIC_QUIZZES } from './topicQuizzesJavaScript';
import { JAVASCRIPT_CODE_PACKS_1 } from './codePacksJavaScript';
import { JAVASCRIPT_CODE_PACKS_2 } from './codePacksJavaScriptAdvanced';
import { EXTERNAL_TOPICS } from './courseTopicsExternal';
import { EXTERNAL_TOPIC_QUIZZES } from './topicQuizzesExternal';
import { EXTERNAL_TOPIC_CODE_PACKS } from './codePacksExternal';

export type LessonDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export interface LessonSectionExample { title: string; code: string; language: string; explanation: string; output: string; why: string; }
export interface LessonExercise { title: string; difficulty: 'Easy' | 'Medium' | 'Hard'; problem: string; requirements: string[]; exampleInput?: string; expectedOutput: string; hints: string[]; starterCode: string; solution: string; explanation: string; }
export interface LessonQuiz { id: string; type: 'mcq' | 'tf' | 'output' | 'concept'; question: string; options: string[]; answerIndex: number; explanation: string; }
export interface LessonContent {
  moduleName: string; lessonTitle: string; lessonDescription: string; estimatedMinutes: number;
  introduction: string; theory: string[]; terminology: { term: string; def: string }[];
  syntax: string; syntaxNotes: string[]; tutorial: string[]; examples: LessonSectionExample[];
  visual: { title: string; kind: 'flow' | 'memory' | 'architecture'; steps: string[]; note: string };
  realWorld: string[]; commonMistakes: { mistake: string; why: string; fix: string }[];
  summary: string[]; exercises: LessonExercise[]; quiz: LessonQuiz[];
}

const ACRONYMS = new Set(['HTML', 'CSS', 'SQL', 'DOM', 'ARIA', 'SEO', 'API', 'URL', 'UI', 'UX', 'CI', 'CD', 'STL', 'DP', 'OOP', 'GET', 'POST']);
function titleCase(s: string) {
  return s.replace(/[-_]/g, ' ').replace(/\b\w+\b/g, (w) => {
    const upper = w.toUpperCase();
    return ACRONYMS.has(upper) ? upper : w.charAt(0).toUpperCase() + w.slice(1);
  });
}
const tl = (t: string) => titleCase(t.replace(/^js-/, ''));
const codeLang = (lang: string) => ({C:'c','C++':'cpp',Java:'java',JavaScript:'javascript',TypeScript:'typescript',Go:'go',Rust:'rust',Kotlin:'kotlin',Swift:'swift',HTML:'html',CSS:'css','Tailwind CSS':'html',SQL:'sql',Python:'python',Ruby:'ruby'} as Record<string,string>)[lang] || lang.toLowerCase();

const syntaxByLang: Record<string, {syntax:string; notes:string[]}> = {
  C:{syntax:`#include <stdio.h>\n\nint add(int a, int b) {\n    return a + b;\n}\n\nint main(void) {\n    printf("sum=%d\\n", add(2, 3));\n    return 0;\n}`,notes:['#include imports standard library declarations (stdio.h gives printf).','main(void) is the entry point; return 0 means success.','C is statically typed and uses semicolons to end statements.']},
  'C++':{syntax:`#include <iostream>\n#include <vector>\n\nint add(int a, int b) { return a + b; }\n\nint main() {\n    std::vector<int> nums = {1, 2, 3};\n    std::cout << add(2, 3) << "\\n";\n    return 0;\n}`,notes:['C++ adds classes, templates, and RAII on top of C.','Prefer std::vector/std::string over raw pointers/arrays.','The compiler checks types at compile time.']},
  Java:{syntax:`public class Main {\n    static int add(int a, int b) { return a + b; }\n\n    public static void main(String[] args) {\n        System.out.println(add(2, 3));\n    }\n}`,notes:['Java code lives inside classes.','The JVM starts execution at main(String[] args).','Strong static typing helps catch errors early.']},
  JavaScript:{syntax:`function add(a, b) {\n  return a + b;\n}\n\nconst nums = [1, 2, 3];\nconst total = nums.reduce((sum, n) => sum + n, 0);\nconsole.log(add(2, 3), total);`,notes:['Use const by default; use let when you must reassign.','Functions are values and can be passed around.','JS runs in browsers and in Node.js.']},
  TypeScript:{syntax:`function add(a: number, b: number): number {\n  return a + b;\n}\n\ntype User = { id: number; name: string };\nconst user: User = { id: 1, name: "Amina" };\nconsole.log(add(2, 3), user.name);`,notes:['Type annotations document intent and catch bugs early.','TypeScript compiles to plain JavaScript.','Use interfaces/types for object shapes and generics for reuse.']},
  Go:{syntax:`package main\n\nimport "fmt"\n\nfunc add(a int, b int) int {\n    return a + b\n}\n\nfunc main() {\n    nums := []int{1, 2, 3}\n    fmt.Println(add(2, 3), len(nums))\n}`,notes:['Go code is organized in packages; main.main is the entry point.',':= declares and initializes a variable.','Go favors simplicity and explicit error handling.']},
  Rust:{syntax:`fn add(a: i32, b: i32) -> i32 {\n    a + b\n}\n\nfn main() {\n    let nums = vec![1, 2, 3];\n    println!("{} {}", add(2, 3), nums.len());\n}`,notes:['Ownership/borrowing rules prevent data races and memory bugs.','Variables are immutable by default; use mut for mutability.','The last expression in a block can be returned without return.']},
  Kotlin:{syntax:`fun add(a: Int, b: Int): Int = a + b\n\nfun main() {\n    val nums = listOf(1, 2, 3)\n    println("\${add(2, 3)} \${nums.size}")\n}`,notes:['val is read-only; var is mutable.','Null safety is built into the type system (String vs String?).','Kotlin is concise and interoperates with Java.']},
  Swift:{syntax:`func add(_ a: Int, _ b: Int) -> Int {\n    return a + b\n}\n\nlet nums = [1, 2, 3]\nprint(add(2, 3), nums.count)`,notes:['let declares constants; var declares mutable variables.','Optionals (Type?) represent missing values safely.','Swift uses type inference but remains statically typed.']},
  HTML:{syntax:`<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>Lesson Demo</title>\n</head>\n<body>\n  <main>\n    <h1>Hello, CodeVerse</h1>\n    <p>Semantic HTML gives content meaning.</p>\n  </main>\n</body>\n</html>`,notes:['HTML defines structure/meaning, not visual style.','Use semantic elements (main, nav, article, section) for accessibility.','Attributes configure element behavior (href, src, alt, lang).']},
  CSS:{syntax:`.card {\n  display: flex;\n  gap: 12px;\n  padding: 16px;\n  border-radius: 12px;\n  background: #1f2937;\n  color: #f8fafc;\n}\n\n.card__title {\n  font-size: 1.25rem;\n  font-weight: 600;\n}`,notes:['A rule = selector + declarations (property: value).','Cascade, specificity, and inheritance determine which style wins.','Prefer classes for reusable styling.']},
  SQL:{syntax:`SELECT id, name, total\nFROM orders\nWHERE total >= 50\nORDER BY total DESC\nLIMIT 10;`,notes:['SQL is declarative: describe the result, not the steps.','Core clauses: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY.','Always use WHERE on UPDATE/DELETE to avoid affecting every row.']},
  Python:{syntax:`def add(a: int, b: int) -> int:\n    return a + b\n\nnums = [1, 2, 3]\ntotal = sum(nums)\nprint(add(2, 3), total)`,notes:['Indentation defines blocks (no braces).','Type hints are optional but helpful.','Python is readable and widely used for web, scripting, and data.']},
  Ruby:{syntax:`def add(a, b)\n  a + b\nend\n\nnums = [1, 2, 3]\nputs add(2, 3)\nputs nums.map { |n| n * 2 }.inspect`,notes:['Ruby blocks use do...end or { |item| ... }.','Everything is an object, including numbers and nil.','Expressions return their last evaluated value implicitly.']},
};

/** Course-specific syntax patterns where the language alone is too generic. */
const syntaxByCourse: Record<string, { syntax: string; notes: string[] }> = {
  'cat-ruby': syntaxByLang.Ruby,
  'cat-react': {
    syntax: `function CourseCard({ title, enrolled }) {\n  const [saved, setSaved] = React.useState(false);\n  return (\n    <article className="card">\n      <h3>{title}</h3>\n      <button onClick={() => setSaved((v) => !v)}>{saved ? "Saved" : "Save"}</button>\n    </article>\n  );\n}`,
    notes: ['JSX describes UI declaratively from props and state.', 'Hooks must be called at the top level of a function component.', 'Events flow up through callbacks; props flow down.'],
  },
  'cat-javascript': {
    syntax: `// Modern JavaScript: let/const, functions, DOM, async\nconst title = "CodeVerse";\nlet count = 0;\n\nconst bump = (step = 1) => {\n  count += step;\n  return count;\n};\n\nconsole.log(\`\${title}: \${bump(2)}\`);\nconst heading = document.querySelector("h1");\nif (heading) heading.textContent = title;`,
    notes: ['Prefer const by default; use let only when a binding is reassigned, and avoid var in new code.', 'Arrow functions inherit this from their surrounding scope.', 'Check DOM query results before using them — querySelector returns null when nothing matches.'],
  },
  'cat-tailwind': {
    syntax: `<section class="mx-auto max-w-xl rounded-2xl bg-slate-900 p-6 text-slate-100 md:grid md:grid-cols-2 md:gap-4">\n  <h2 class="text-lg font-semibold text-amber-300">Courses</h2>\n  <button class="rounded-lg bg-teal-500 px-4 py-2 hover:bg-teal-400 focus-visible:outline focus-visible:outline-2">Start</button>\n</section>`,
    notes: ['Each utility class sets one or a few CSS properties.', 'Responsive prefixes like md: apply from a breakpoint upward.', 'State variants (hover:, focus-visible:, dark:) describe interaction and theme states.'],
  },
  'cat-fastapi-async': {
    syntax: `from fastapi import Depends, FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI()\n\nclass Item(BaseModel):\n    name: str\n\n@app.post("/items")\nasync def create_item(item: Item) -> dict:\n    return {"name": item.name}`,
    notes: ['Pydantic models validate request and response shapes.', 'Type annotations drive validation and OpenAPI documentation.', 'Async routes keep I/O-bound services responsive under load.'],
  },
  'cat-docker-k8s': {
    syntax: `FROM golang:1.22 AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /app/server ./cmd/server\n\nFROM gcr.io/distroless/static:nonroot\nCOPY --from=build /app/server /server\nUSER nonroot:nonroot\nENTRYPOINT ["/server"]`,
    notes: ['Multi-stage builds separate build tools from the final runtime image.', 'Order COPY instructions from least to most frequently changing to cache layers.', 'Run as a non-root user in a minimal runtime image.'],
  },
  'cat-rust-atomics': {
    syntax: `use std::sync::atomic::{AtomicUsize, Ordering};\nuse std::sync::Arc;\n\nfn main() {\n    let count = Arc::new(AtomicUsize::new(0));\n    let c = Arc::clone(&count);\n    std::thread::spawn(move || {\n        c.fetch_add(1, Ordering::AcqRel);\n    }).join().unwrap();\n    println!("{}", count.load(Ordering::Acquire));\n}`,
    notes: ['Arc shares ownership safely across threads.', 'Ordering::Relaxed suffices for standalone counters; Acquire/Release publishes dependent data.', 'compare_exchange loops must retry on spurious failure.'],
  },
};

const ALL_CODE_PACKS: Record<string, Record<string, import('./courseCodePacks').TopicCodePack>> = {
  ...CORE_CODE_PACKS,
  ...WEB_CODE_PACKS,
  ...SYSTEMS_CODE_PACKS,
  ...HTML_CODE_PACKS,
  'cat-javascript': {
    ...JAVASCRIPT_CODE_PACKS_1['cat-javascript'],
    ...JAVASCRIPT_CODE_PACKS_2['cat-javascript'],
  },
  'ext-topics': EXTERNAL_TOPIC_CODE_PACKS,
};

const examplesByLang: Record<string, LessonSectionExample[]> = {
  C:[
    {title:'Formatted output with variables',language:'c',code:`#include <stdio.h>\nint main(void) {\n    int age = 20;\n    float price = 19.99f;\n    char grade = 'A';\n    printf("age=%d price=%.2f grade=%c\\n", age, price, grade);\n    return 0;\n}`,explanation:'Declares typed variables and prints them with format specifiers (%d int, %f float, %c char).',output:'age=20 price=19.99 grade=A',why:'C needs explicit types and printf maps each specifier to an argument.'},
    {title:'For loop accumulation',language:'c',code:`#include <stdio.h>\nint main(void) {\n    int sum = 0;\n    for (int i = 1; i <= 5; i++) {\n        sum += i;\n    }\n    printf("sum=%d\\n", sum);\n    return 0;\n}`,explanation:'Initializes sum, iterates i from 1..5, adds each value, prints the total.',output:'sum=15',why:'The loop runs while the condition is true; sum accumulates across iterations.'}
  ],
  'C++':[
    {title:'Class with constructor and method',language:'cpp',code:`#include <iostream>\n#include <string>\nclass User {\npublic:\n    explicit User(std::string name) : name_(std::move(name)) {}\n    void greet() const { std::cout << "Hi, " << name_ << "!\\n"; }\nprivate:\n    std::string name_;\n};\nint main() {\n    User u("Amina");\n    u.greet();\n    return 0;\n}`,explanation:'Defines a User class, stores a name, and exposes a greet() method.',output:'Hi, Amina!',why:'The object owns its data (name_) and methods operate on that data.'},
    {title:'Vector and range-for',language:'cpp',code:`#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> nums = {2, 4, 6, 8};\n    int sum = 0;\n    for (int n : nums) sum += n;\n    std::cout << "sum=" << sum << std::endl;\n    return 0;\n}`,explanation:'Stores numbers in a vector and uses range-for to sum them.',output:'sum=20',why:'STL containers manage memory automatically and range-for reads clearly.'}
  ],
  Java:[
    {title:'Class method call',language:'java',code:`public class Main {\n    static int square(int n) {\n        return n * n;\n    }\n    public static void main(String[] args) {\n        System.out.println(square(6));\n    }\n}`,explanation:'Defines a method and calls it from main.',output:'36',why:'main is the JVM entry point; square returns n*n.'},
    {title:'ArrayList iteration',language:'java',code:`import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        List<String> names = new ArrayList<>(List.of("Amina", "Liam"));\n        for (String name : names) {\n            System.out.println(name.toUpperCase());\n        }\n    }\n}`,explanation:'Creates a list and prints each name in upper case.',output:'AMINA\nLIAM',why:'Enhanced for-loop iterates collections safely and clearly.'}
  ],
  JavaScript:[
    {title:'Function + template literal',language:'javascript',code:`function greet(name) {\n  return \`Hello, \${name}!\`;\n}\n\nconst user = "Amina";\nconsole.log(greet(user));`,explanation:'Creates a reusable function and returns a formatted string.',output:'Hello, Amina!',why:'Template literals embed expressions directly into strings.'},
    {title:'Array map and reduce',language:'javascript',code:`const nums = [1, 2, 3, 4];\nconst doubled = nums.map((n) => n * 2);\nconst total = doubled.reduce((sum, n) => sum + n, 0);\nconsole.log(doubled);\nconsole.log(total);`,explanation:'Maps each number to double, then reduces to a total.',output:'[2, 4, 6, 8]\n20',why:'Array methods express transformations without manual index loops.'}
  ],
  TypeScript:[
    {title:'Typed function',language:'typescript',code:`function add(a: number, b: number): number {\n  return a + b;\n}\n\nconst result: number = add(10, 5);\nconsole.log(result);`,explanation:'Annotates parameter and return types.',output:'15',why:'The compiler rejects calls with wrong argument types.'},
    {title:'Interface and narrowing',language:'typescript',code:`interface User { id: number; name: string; email?: string }\n\nfunction label(user: User): string {\n  return user.email ? \`\${user.name} <\${user.email}>\` : user.name;\n}\n\nconsole.log(label({ id: 1, name: "Amina" }));`,explanation:'Defines a shape and safely handles an optional property.',output:'Amina',why:'Optional fields (email?) must be checked before use.'}
  ],
  Go:[
    {title:'Slices and loop',language:'go',code:`package main\nimport "fmt"\n\nfunc main() {\n    nums := []int{1, 2, 3, 4}\n    sum := 0\n    for _, n := range nums {\n        sum += n\n    }\n    fmt.Println(sum)\n}`,explanation:'Ranges over a slice and accumulates sum.',output:'10',why:'range iterates elements; _ ignores the index.'},
    {title:'Struct + function',language:'go',code:`package main\nimport "fmt"\n\ntype User struct { Name string; Age int }\nfunc greet(u User) string { return "Hi, " + u.Name }\nfunc main() {\n    u := User{Name: "Amina", Age: 20}\n    fmt.Println(greet(u))\n}`,explanation:'Defines a struct and a function that uses it.',output:'Hi, Amina',why:'Structs group related fields with clear types.'}
  ],
  Rust:[
    {title:'Ownership and borrowing',language:'rust',code:`fn length(s: &String) -> usize {\n    s.len()\n}\n\nfn main() {\n    let name = String::from("CodeVerse");\n    let n = length(&name);\n    println!("{} {}", name, n);\n}`,explanation:'Borrows name (&String) so ownership is not moved.',output:'CodeVerse 9',why:'Borrowing lets code read data without transferring ownership.'},
    {title:'Match expression',language:'rust',code:`fn describe(n: i32) -> &'static str {\n    match n {\n        0 => "zero",\n        1..=9 => "single digit",\n        _ => "other",\n    }\n}\nfn main() { println!("{}", describe(7)); }`,explanation:'Matches a number against patterns.',output:'single digit',why:'match is exhaustive and makes each case explicit.'}
  ],
  Kotlin:[
    {title:'Null safety',language:'kotlin',code:`fun greet(name: String?): String = "Hello, \${name ?: "guest"}"\nfun main() {\n    println(greet(null))\n    println(greet("Amina"))\n}`,explanation:'Accepts a nullable name and uses the Elvis operator for a default.',output:'Hello, guest\nHello, Amina',why:'Kotlin?s type system distinguishes nullable and non-null values.'}
  ],
  Swift:[
    {title:'Optionals',language:'swift',code:`func greet(_ name: String?) -> String {\n    let safe = name ?? "guest"\n    return "Hello, \(safe)"\n}\nprint(greet(nil))\nprint(greet("Amina"))`,explanation:'Uses nil-coalescing to provide a default value.',output:'Hello, guest\nHello, Amina',why:'Optionals force safe handling of missing values.'}
  ],
  HTML:[
    {title:'Semantic structure',language:'html',code:`<main>\n  <header>\n    <h1>CodeVerse Blog</h1>\n    <p>Learn by building.</p>\n  </header>\n  <article>\n    <h2>Why Semantics Matter</h2>\n    <p>Semantic tags describe meaning, not just layout.</p>\n  </article>\n</main>`,explanation:'Uses semantic elements to structure content.',output:'A structured page with a heading, intro, and article.',why:'Semantic HTML improves accessibility, SEO, and maintainability.'}
  ],
  CSS:[
    {title:'Flexbox layout',language:'css',code:`.toolbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n}`,explanation:'Aligns items in one row with spacing and vertical centering.',output:'A horizontal toolbar with left and right groups.',why:'Flexbox is ideal for one-dimensional layout and alignment.'},
    {title:'Responsive grid',language:'css',code:`.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}`,explanation:'Creates a responsive card grid.',output:'Cards wrap into columns based on available width.',why:'Grid handles two-dimensional layouts cleanly.'}
  ],
  SQL:[
    {title:'Filter and sort',language:'sql',code:`SELECT id, name, total\nFROM orders\nWHERE total >= 50\nORDER BY total DESC\nLIMIT 5;`,explanation:'Filters rows, sorts by total, returns top 5.',output:'Up to 5 highest orders with total >= 50.',why:'WHERE filters, ORDER BY sorts, LIMIT caps the result set.'},
    {title:'Join and aggregate',language:'sql',code:`SELECT u.name, COUNT(o.id) AS order_count\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nGROUP BY u.name\nORDER BY order_count DESC;`,explanation:'Counts orders per user, including users with zero orders.',output:'One row per user with order_count.',why:'LEFT JOIN preserves unmatched users; GROUP BY aggregates.'}
  ],
  Python:[
    {title:'Function and list comprehension',language:'python',code:`def double_all(nums):\n    return [n * 2 for n in nums]\n\nvalues = [1, 2, 3, 4]\nprint(double_all(values))`,explanation:'Defines a function and transforms a list.',output:'[2, 4, 6, 8]',why:'Comprehensions express list transformations clearly.'},
    {title:'Dictionary counting',language:'python',code:`words = ["apple", "banana", "apple"]\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)`,explanation:'Counts word occurrences using a dict.',output:"{'apple': 2, 'banana': 1}",why:'dict.get provides a default when a key is missing.'}
  ],
};


export type TopicInfo = { quiz?: LessonQuiz[]; intro: string; theory: string[]; terms: {term:string;def:string}[]; visual: LessonContent['visual']; realWorld: string[]; mistakes: {mistake:string;why:string;fix:string}[]; summary: string[] };

export const TOPICS: Record<string, TopicInfo> = {
  syntax: { intro:'Syntax is the grammar of a programming language: the rules that define what valid code looks like. Before logic can run, the compiler/interpreter must be able to parse your code.', theory:['Syntax covers tokens, keywords, operators, punctuation, and structure (blocks, statements, expressions).','Different languages use different syntax (braces vs indentation), but many concepts transfer.','Understanding syntax helps you read error messages and fix bugs quickly.','Consistent formatting and linting make syntax errors less common.'], terms:[{term:'Statement',def:'A complete instruction executed by the program.'},{term:'Expression',def:'Code that evaluates to a value.'},{term:'Parser',def:'The component that checks code structure.'},{term:'Token',def:'A basic code unit like a keyword, name, or symbol.'}], visual:{title:'Source to running program',kind:'flow',steps:['Write source code','Parser checks syntax','Compile/interpret','Execute program'],note:'If syntax is invalid, execution never starts.'}, realWorld:['Linters/formatters enforce syntax and style in teams.','Build pipelines fail fast on syntax errors.','Readable syntax speeds up code reviews.'], mistakes:[{mistake:'Missing braces/semicolons/colons.',why:'The parser cannot determine block or statement boundaries.',fix:'Follow the language block rules and run a formatter/linter.'},{mistake:'Copying syntax from another language.',why:'Similar concepts can have different syntax.',fix:'Check the language docs for the exact construct.'}], summary:['Syntax defines valid code structure.','Fix syntax errors before debugging logic.','Use small examples and tooling to learn fast.'] },
  variables: { intro:'Variables store values so programs can remember information. They are the building blocks of almost every program.', theory:['A variable has a name (identifier) and holds a value.','Many languages also give variables a type (number, string, boolean, etc.).','Scope controls where a variable can be used.','Good variable names make code easier to understand and maintain.'], terms:[{term:'Identifier',def:'The name of a variable.'},{term:'Type',def:'The kind of data stored in a variable.'},{term:'Assignment',def:'Setting a variable?s value.'},{term:'Scope',def:'Where a variable is accessible.'}], visual:{title:'Variable lifecycle',kind:'memory',steps:['Declare/initialize','Read or update value','Use in expressions','Goes out of scope'],note:'A variable is like a labeled box holding a value.'}, realWorld:['Storing user input, totals, and configuration.','Tracking state in apps and games.','Holding intermediate computation results.'], mistakes:[{mistake:'Using vague names like x/data/tmp.',why:'The purpose becomes unclear.',fix:'Use descriptive names (totalPrice, userName).'}, {mistake:'Using an uninitialized variable.',why:'Causes errors or unpredictable values.',fix:'Initialize before reading.'}], summary:['Variables store named values.','Know type and scope rules for your language.','Clear names prevent bugs.'] },
  loops: { intro:'Loops repeat code so you don?t have to copy-paste. They?re used to count, scan collections, and automate repetitive work.', theory:['A loop runs a block repeatedly while a condition is true or over a sequence.','Common forms: for, while, and foreach/range loops.','A loop must make progress toward stopping.','Loop counters and accumulators are common patterns.'], terms:[{term:'Iteration',def:'One pass through the loop body.'},{term:'Condition',def:'The test that decides whether to continue.'},{term:'Accumulator',def:'A variable that builds up a result.'},{term:'Off-by-one error',def:'A boundary mistake that runs one time too many/few.'}], visual:{title:'Loop control flow',kind:'flow',steps:['Initialize state','Check condition','Execute body','Update state & repeat'],note:'If state never changes, you get an infinite loop.'}, realWorld:['Processing lists of users/orders.','Retrying operations with limits.','Generating reports and batches.'], mistakes:[{mistake:'Infinite loops.',why:'Condition never becomes false or no break/updates.',fix:'Ensure each iteration moves toward termination.'},{mistake:'Off-by-one boundaries.',why:'Wrong < vs <= or start index.',fix:'Test with small inputs and edge cases.'}], summary:['Loops automate repetition.','Always define start, condition, and progress.','Test boundaries carefully.'] },
  functions: { intro:'Functions group reusable logic under a name. They make code modular, testable, and easier to read.', theory:['A function takes inputs (parameters) and may return an output.','Functions reduce duplication and isolate responsibilities.','A clear function contract (name, params, return) prevents misuse.','Pure functions (no side effects) are easiest to test.'], terms:[{term:'Parameter',def:'A named input in a function definition.'},{term:'Argument',def:'The value passed when calling a function.'},{term:'Return value',def:'The output produced by a function.'},{term:'Side effect',def:'A change outside the function (I/O, mutation).'}], visual:{title:'Function call',kind:'flow',steps:['Call with arguments','Execute function body','Return result','Continue caller'],note:'Good functions do one thing well.'}, realWorld:['Validation and formatting utilities.','Business logic in services.','Event handlers and API endpoints.'], mistakes:[{mistake:'Doing too much in one function.',why:'Hard to test and reuse.',fix:'Split into small single-purpose functions.'},{mistake:'Missing/incorrect return.',why:'Caller gets wrong value.',fix:'Return explicitly and test outputs.'}], summary:['Functions encapsulate logic.','Keep them small and well-named.','Test inputs/outputs.'] },
  pointers: { intro:'Pointers store memory addresses. They are powerful for performance and data structures but require careful handling.', theory:['A pointer references a location in memory where a value lives.','Dereferencing reads/writes the value at that address.','Pointer validity and lifetime are critical for safety.','Pointers enable dynamic structures like linked lists and trees.'], terms:[{term:'Address',def:'The memory location of a value.'},{term:'Dereference',def:'Access the value at an address.'},{term:'Null/invalid pointer',def:'A pointer that does not point to valid memory.'},{term:'Lifetime',def:'How long allocated memory remains valid.'}], visual:{title:'Pointer and memory',kind:'memory',steps:['Value stored at address','Pointer holds address','Dereference to access','Invalid address => bug'],note:'Only dereference valid pointers.'}, realWorld:['Systems programming and embedded code.','Buffers and interop with OS APIs.','Building low-level data structures.'], mistakes:[{mistake:'Dereferencing NULL/invalid memory.',why:'Crash or undefined behavior.',fix:'Check pointers and manage lifetimes.'},{mistake:'Memory leaks/dangling pointers.',why:'Forgot free or used after free.',fix:'Use clear ownership or RAII/smart pointers.'}], summary:['Pointers are addresses to memory.','Validity and lifetime matter.','Use safe ownership patterns.'] },
  'memory-management': { intro:'Memory management is about allocating, using, and releasing memory correctly. It directly affects performance and reliability.', theory:['Stack memory is automatic and scoped; heap memory is dynamic.','Manual management requires disciplined allocate/free patterns.','Leaks, double frees, and use-after-free are serious bugs.','RAII, GC, and ownership models reduce risk.'], terms:[{term:'Stack',def:'Automatic, scoped memory for locals.'},{term:'Heap',def:'Dynamic memory allocated at runtime.'},{term:'Leak',def:'Memory that is never released.'},{term:'Use-after-free',def:'Accessing memory after it was released.'}], visual:{title:'Stack vs heap',kind:'memory',steps:['Allocate','Use memory','Release/GC','Invalid access if mismanaged'],note:'Match every allocation with correct lifetime handling.'}, realWorld:['Long-running servers must avoid leaks.','Games/embedded systems manage memory tightly.','Native libraries handle buffers carefully.'], mistakes:[{mistake:'Forgetting to free memory.',why:'Memory usage grows over time.',fix:'Use RAII/smart pointers/GC patterns.'},{mistake:'Using freed memory.',why:'Undefined behavior and crashes.',fix:'Clear ownership and invalidate references.'}], summary:['Understand stack vs heap.','Respect ownership/lifetime.','Prefer safe memory patterns.'] },
  arrays: { intro:'Arrays store ordered collections of values. They are fundamental for lists, buffers, and data processing.', theory:['Arrays keep elements in indexed positions (often 0-based).','You can access elements by index and iterate over them.','Fixed vs dynamic arrays depend on the language.','Bounds checking prevents invalid memory access.'], terms:[{term:'Index',def:'The position of an element (usually starting at 0).'},{term:'Element',def:'A value stored in the array.'},{term:'Length',def:'How many elements the array contains.'},{term:'Out of bounds',def:'Accessing an index outside the valid range.'}], visual:{title:'Array indexing',kind:'memory',steps:['Create array','Store elements at indices','Read/update by index','Iterate over range'],note:'Valid indices are 0 to length-1 (in 0-based languages).'}, realWorld:['Storing scores, products, IDs.','Buffers for IO and networking.','Input for sorting/searching algorithms.'], mistakes:[{mistake:'Off-by-one indexing.',why:'Uses wrong boundary.',fix:'Check start/end conditions carefully.'},{mistake:'Out-of-bounds access.',why:'Invalid index.',fix:'Validate index against length.'}], summary:['Arrays are ordered indexed collections.','Respect bounds.','Loops pair naturally with arrays.'] },
  strings: { intro:'Strings represent text. Handling strings correctly is essential for user input, messages, files, and APIs.', theory:['A string is a sequence of characters.','Strings can be immutable or mutable depending on the language.','Common operations: length, slice, search, replace, concatenate.','Encoding (UTF-8/Unicode) matters for real-world text.'], terms:[{term:'Character',def:'A single text symbol/unit.'},{term:'Concatenation',def:'Joining strings.'},{term:'Substring',def:'Part of a string.'},{term:'Encoding',def:'How text maps to bytes.'}], visual:{title:'String processing',kind:'flow',steps:['Receive text input','Validate/normalize','Transform (slice/replace)','Output/result'],note:'Always consider encoding and edge cases (empty strings).'}, realWorld:['Usernames, messages, forms.','Parsing logs/CSV/JSON.','Building URLs and queries safely.'], mistakes:[{mistake:'Assuming one character = one byte.',why:'Unicode can break assumptions.',fix:'Use language string/Unicode APIs.'},{mistake:'Unsafe string concatenation for SQL/HTML.',why:'Injection vulnerabilities.',fix:'Use parameterized queries and escaping/templates.'}], summary:['Strings are text sequences.','Know immutability and encoding rules.','Validate and handle safely.'] },
  objects: { intro:'Objects group related data and behavior. They help model real-world entities in code.', theory:['An object contains properties/fields and may have methods.','Objects make code more structured than scattered variables.','Encapsulation hides internal details behind a clear interface.','Objects are central in OOP and common in many languages.'], terms:[{term:'Property/field',def:'Data stored on an object.'},{term:'Method',def:'A function attached to an object/class.'},{term:'Encapsulation',def:'Restricting direct access to internals.'},{term:'Instance',def:'A concrete object created from a class/constructor.'}], visual:{title:'Object model',kind:'architecture',steps:['Define structure/class','Create instance','Read/update state via methods','Interact with other objects'],note:'Keep object responsibilities clear.'}, realWorld:['Users, orders, products in apps.','UI components and state models.','Domain models in backend services.'], mistakes:[{mistake:'God objects with too many responsibilities.',why:'Hard to maintain.',fix:'Split responsibilities and use composition.'},{mistake:'Exposing mutable internals everywhere.',why:'Unexpected side effects.',fix:'Use methods/encapsulation.'}], summary:['Objects model real entities.','Group related data + behavior.','Prefer clear, small responsibilities.'] },
  oop: { intro:'Object-Oriented Programming (OOP) organizes software around objects. It helps manage complexity in large systems.', theory:['OOP uses classes/objects to bundle state and behavior.','Core principles: encapsulation, abstraction, inheritance, polymorphism.','Design with clear responsibilities and interfaces.','Composition is often preferred over deep inheritance.'], terms:[{term:'Class',def:'A blueprint for objects.'},{term:'Inheritance',def:'Reusing/extending behavior from a parent type.'},{term:'Polymorphism',def:'Same interface, different implementations.'},{term:'Abstraction',def:'Exposing essentials, hiding details.'}], visual:{title:'OOP relationships',kind:'architecture',steps:['Define class/interface','Create instances','Call polymorphic methods','Compose objects'],note:'Favor simple, composable designs.'}, realWorld:['Domain models (User, Order).','UI component systems.','Extensible plugin architectures.'], mistakes:[{mistake:'Deep inheritance trees.',why:'Tight coupling and fragile code.',fix:'Prefer composition and small interfaces.'},{mistake:'Leaking internal state.',why:'Breaks invariants.',fix:'Encapsulate and validate changes.'}], summary:['OOP models systems with objects.','Use encapsulation and polymorphism wisely.','Prefer composition over inheritance.'] },
  classes: { intro:'Classes define blueprints for creating objects with shared structure and behavior.', theory:['A class describes fields and methods.','Instances (objects) hold their own state.','Constructors initialize new instances.','Access control can protect internal state.'], terms:[{term:'Constructor',def:'Special method used to initialize an object.'},{term:'Field',def:'Data stored in an instance.'},{term:'Method',def:'Behavior defined by a class.'},{term:'Instance',def:'An object created from a class.'}], visual:{title:'Class to instance',kind:'architecture',steps:['Define class','Instantiate object','Call methods','Maintain object state'],note:'A class is a template; objects are real values.'}, realWorld:['Models/entities in applications.','Service classes in backends.','Reusable UI/data components.'], mistakes:[{mistake:'Putting unrelated logic in one class.',why:'Low cohesion.',fix:'Keep classes focused.'},{mistake:'Skipping initialization/validation.',why:'Invalid object state.',fix:'Validate in constructors/factories.'}], summary:['Classes define object blueprints.','Constructors set up valid state.','Keep classes cohesive.'] },
  inheritance: { intro:'Inheritance lets a class reuse and extend another class. It can model ?is-a? relationships when used carefully.', theory:['A subclass inherits members from a base class.','It can override behavior to specialize it.','Inheritance creates tight coupling; use only for true is-a relationships.','Prefer composition when you just need to reuse behavior.'], terms:[{term:'Base class',def:'The class being extended.'},{term:'Subclass',def:'The class that inherits.'},{term:'Override',def:'Replacing a base behavior in a subclass.'},{term:'Polymorphism',def:'Using a base type to refer to different subclasses.'}], visual:{title:'Inheritance hierarchy',kind:'architecture',steps:['Base defines common behavior','Subclass extends/overrides','Code uses base type','Correct method dispatched'],note:'Use inheritance sparingly.'}, realWorld:['UI base components with variants.','Domain specializations (e.g., Account types).','Framework extension points.'], mistakes:[{mistake:'Using inheritance for code reuse only.',why:'Creates wrong relationships.',fix:'Use composition.'},{mistake:'Fragile base class changes.',why:'Subclasses break unexpectedly.',fix:'Keep hierarchies shallow and stable.'}], summary:['Inheritance models true is-a relationships.','Keep hierarchies shallow.','Prefer composition when possible.'] },
  generics: { intro:'Generics let you write reusable, type-safe code that works with many types.', theory:['Generics parameterize types (e.g., List<T>).','They preserve type information without duplication.','Constraints can restrict allowed types.','Generics reduce casts and runtime type errors.'], terms:[{term:'Type parameter',def:'A placeholder type like T.'},{term:'Generic function/class',def:'Code that works over type parameters.'},{term:'Constraint',def:'A rule limiting type parameters.'},{term:'Type safety',def:'Preventing type mismatches at compile time.'}], visual:{title:'Generic reuse',kind:'architecture',steps:['Define type parameter','Use with concrete type','Compiler checks types','Reuse same logic safely'],note:'One implementation, many safe uses.'}, realWorld:['Collections (List<T>, Map<K,V>).','Reusable utilities and repositories.','Type-safe APIs.'], mistakes:[{mistake:'Overcomplicating generic signatures.',why:'Hard to read and use.',fix:'Keep generics simple and well-named.'},{mistake:'Using any/unsafe casts instead of generics.',why:'Loses type safety.',fix:'Model types with generics.'}], summary:['Generics enable reusable type-safe code.','They reduce duplication and casting.','Keep constraints and signatures clear.'] },
  async: { intro:'Asynchronous programming lets programs start long tasks (like network calls) without blocking everything else.', theory:['Async code handles operations that complete later (I/O, timers, requests).','Promises/futures represent eventual results.','async/await syntax makes async flows easier to read.','Error handling (try/catch, result types) is essential.'], terms:[{term:'Promise/Future',def:'A value that will be available later.'},{term:'await',def:'Pauses an async function until a promise resolves.'},{term:'Non-blocking',def:'Other work can continue while waiting.'},{term:'Concurrency',def:'Managing multiple tasks in progress.'}], visual:{title:'Async request flow',kind:'flow',steps:['Start async task','Continue other work','Task completes','Resume/handle result'],note:'Async improves responsiveness for I/O-heavy apps.'}, realWorld:['API calls from web/mobile apps.','Database and file operations.','Background jobs and queues.'], mistakes:[{mistake:'Forgetting to await.',why:'You use a promise instead of the value.',fix:'await the async call or handle the promise.'},{mistake:'Unhandled rejections/errors.',why:'Crashes or silent failures.',fix:'Use try/catch and error states.'}], summary:['Async avoids blocking on slow I/O.','Use async/await and handle errors.','Understand what runs now vs later.'] },
  queries: { intro:'SQL queries retrieve and shape data stored in relational databases. They are a core backend skill.', theory:['SELECT chooses columns, FROM chooses table, WHERE filters rows.','ORDER BY sorts results; LIMIT/OFFSET page results.','SQL is declarative: you describe the result you want.','Filtering early and selecting needed columns improves performance.'], terms:[{term:'SELECT',def:'Specifies columns to return.'},{term:'WHERE',def:'Filters rows by condition.'},{term:'ORDER BY',def:'Sorts rows.'},{term:'LIMIT',def:'Restricts number of rows returned.'}], visual:{title:'SQL logical order',kind:'flow',steps:['FROM tables','WHERE filter','SELECT columns','ORDER/LIMIT'],note:'Think in sets of rows.'}, realWorld:['Loading users/orders for APIs.','Reports and analytics dashboards.','Admin/search screens.'], mistakes:[{mistake:'SELECT * in production queries.',why:'Returns unnecessary data and can break code.',fix:'Select explicit columns.'},{mistake:'Missing WHERE on UPDATE/DELETE.',why:'Affects every row.',fix:'Double-check filters; use transactions.'}], summary:['SQL queries describe desired data.','Filter/sort/limit intentionally.','Be careful with write queries.'] },
  joins: { intro:'JOINs combine related rows across tables. They are essential for relational database design.', theory:['JOIN matches rows using keys (often foreign keys).','INNER JOIN returns only matches; LEFT JOIN keeps all left rows.','Correct ON conditions prevent duplicates and missing data.','Indexes on join keys improve performance.'], terms:[{term:'Primary key',def:'Unique identifier for a row.'},{term:'Foreign key',def:'A column referencing another table?s primary key.'},{term:'INNER JOIN',def:'Returns only matching rows.'},{term:'LEFT JOIN',def:'Keeps all left rows, even without matches.'}], visual:{title:'JOIN matching',kind:'flow',steps:['Read left row','Match right rows by ON','Combine columns','Output joined row'],note:'Wrong ON conditions produce wrong results.'}, realWorld:['Users with their orders.','Posts with comments/authors.','Reporting across related entities.'], mistakes:[{mistake:'Wrong or missing ON condition.',why:'Cartesian product or bad matches.',fix:'Join on the correct key relationship.'},{mistake:'Using INNER JOIN when LEFT JOIN is needed.',why:'Drops rows without matches.',fix:'Choose join type based on requirements.'}], summary:['JOINs connect related tables.','Use correct keys and join type.','Verify row counts after joins.'] },
};

const ALL_TOPICS: Record<string, TopicInfo> = { ...TOPICS, ...EXTRA_TOPICS, ...MORE_TOPICS, ...HTML_TOPICS, ...JAVASCRIPT_TOPICS, ...EXTERNAL_TOPICS };

function getTopicInfo(topic: string): TopicInfo {
  return ALL_TOPICS[topic] || {
    intro: `${tl(topic)} is an important concept that helps you write correct, maintainable code. This lesson explains the idea, shows real syntax, and gives you practice applying it.`,
    theory: [
      `${tl(topic)} solves a specific class of problems and has clear rules you should follow.`,
      `Learn the syntax first, then the behavior: what happens with normal inputs and edge cases.`,
      `Use ${tl(topic).toLowerCase()} when it makes code clearer and safer; avoid overcomplicating simple cases.`,
      `A reliable mental model: input/state -> apply ${tl(topic).toLowerCase()} -> result. Test that model with examples.`
    ],
    terms: [{term:tl(topic),def:`The main concept covered in this lesson.`},{term:'Syntax',def:'The required code structure.'},{term:'Edge case',def:'A tricky input where bugs often appear.'},{term:'Best practice',def:'A proven way to use the concept safely.'}],
    visual:{title:`${tl(topic)}: step-by-step`,kind:'flow',steps:['Identify the problem','Apply the concept','Observe output/state','Handle edge cases'],note:'Tracing steps is the fastest way to understand and debug.'},
    realWorld:[`Developers use ${tl(topic).toLowerCase()} in production code to solve real problems.`,`Code reviews check for correct and safe use of ${tl(topic).toLowerCase()}.`,`Mastering this topic makes related concepts easier.`],
    mistakes:[{mistake:`Incorrect ${tl(topic).toLowerCase()} syntax/usage.`,why:'The program fails or behaves unexpectedly.',fix:'Start from a minimal working example and adapt it.'},{mistake:'Ignoring edge cases.',why:'Only the happy path works.',fix:'Test with empty/zero/boundary inputs.'}],
    summary:[`${tl(topic)} has clear rules and practical uses.`,`Understand syntax + behavior + edge cases.`,`Practice with small exercises to build confidence.`]
  };
}

function getExamples(lang: string): LessonSectionExample[] {
  return examplesByLang[lang] || examplesByLang['JavaScript'];
}

function getSyntax(course: CatalogCourse) {
  return syntaxByCourse[course.id] || syntaxByLang[course.language] || { syntax:`// ${getTechnologyLabel(course)} example\n// Write a small program demonstrating the lesson concept.`, notes:['Use the official language syntax.','Keep examples small and readable.','Test with normal and edge cases.'] };
}

function exampleLanguage(code: string, lang: string): string {
  const trimmed = code.trimStart();
  if (trimmed.startsWith('FROM ')) return 'dockerfile';
  if (/^(uvicorn|kubectl|docker |# build|# validate|# wait|# inspect|# undo|# verify|# start)/m.test(trimmed)) return 'bash';
  if (/^(apiVersion|kind|services:|strategy:|readinessProbe:|livenessProbe:|containers:)/m.test(trimmed)) return 'yaml';
  return codeLang(lang);
}

const commentFor = (lang: string) => ({ Python: '#', SQL: '--', HTML: '<!--', CSS: '/*', Ruby: '#' } as Record<string, string>)[lang] || '//';

function buildExercises(lang: string, topic: string, syntax: string, examples: LessonSectionExample[]): LessonExercise[] {
  const cm = commentFor(lang);
  const t = tl(topic);
  const lc = codeLang(lang);
  return [
    { title:`${t} basics (Easy)`, difficulty:'Easy', problem:`Write a small ${lang} example that demonstrates ${t.toLowerCase()}.`, requirements:[`Use valid ${lang} syntax.`,`Show the core idea of ${t.toLowerCase()} clearly.`,`Include a simple output/result.`], exampleInput:'A small hardcoded value.', expectedOutput:`Output that proves ${t.toLowerCase()} works.`, hints:[`Start from the lesson syntax pattern.`,`Keep it minimal first, then improve names.`], starterCode: syntax, solution: examples[0]?.code || syntax, explanation:`This confirms you can apply the basic ${t.toLowerCase()} pattern in ${lang}.` },
    { title:`${t} with an edge case (Medium)`, difficulty:'Medium', problem:`Extend your ${lang} solution to handle one edge case related to ${t.toLowerCase()}.`, requirements:['Handle one normal case.','Handle one edge case (empty/zero/null/boundary).','Keep code readable.'], exampleInput:'Normal input and one edge-case input.', expectedOutput:'Correct result for both inputs.', hints:['Write the edge case first as a test in your mind.','Guard invalid input before using it.'], starterCode:`${cm} ${lang} medium exercise: ${t.toLowerCase()}\n${cm} 1) solve the normal case\n${cm} 2) handle one edge case\n`, solution: examples[1]?.code || examples[0]?.code || syntax, explanation:`Real-world code must work beyond the happy path.` },
    { title:`${t} mini task (Hard)`, difficulty:'Hard', problem:`Build a small real-world ${lang} snippet where ${t.toLowerCase()} is required to produce the correct result.`, requirements:[`Use ${t.toLowerCase()} as the main technique.`,`Use clear names and structure.`,`Explain the trade-off or choice you made.`], exampleInput:'A realistic sample input.', expectedOutput:'Correct, readable output for the scenario.', hints:['Break the task into input -> process -> output.','Reuse the example pattern, then adapt.'], starterCode:`${cm} ${lang} hard exercise: real-world ${t.toLowerCase()}\n${cm} TODO: implement the solution\n`, solution: examples[1]?.code || examples[0]?.code || syntax, explanation:`This checks that you can transfer the concept to a practical scenario.` }
  ];
}

function buildTutorial(lang: string, topic: string, examples: LessonSectionExample[], exercises: LessonExercise[]): string[] {
  const t = tl(topic);
  const first = examples[0];
  const second = examples[1];
  const step = (i: number, name: string, outcome: string) => `Step ${i}: Complete "${exercises[i]?.title || name}" (${['Easy', 'Medium', 'Hard'][i]}). Verify your reasoning against the expected output: ${outcome}.`;
  return [
    `1. Read the syntax pattern above and identify the constructs that express ${t.toLowerCase()} in ${lang}.`,
    `2. Recreate the worked example "${first?.title || t}" by typing each line rather than copying it.`,
    `3. Predict the output before checking it, then compare with the expected output: ${first?.output || 'see example'}.`,
    second
      ? `4. Extend your solution to the second scenario in "${second.title}" and confirm the output: ${second.output}.`
      : '4. Change one value or condition in the example and explain how the output changes.',
    `5. ${step(0, 'Easy practice', exercises[0]?.expectedOutput || first?.output || '')}`,
    `6. ${step(1, 'Medium practice', exercises[1]?.expectedOutput || second?.output || '')}`,
    `7. ${step(2, 'Hard practice', exercises[2]?.expectedOutput || second?.output || '')} Use the hints and solution explanations only after attempting each exercise.`,
  ];
}

function buildQuiz(lang: string, topic: string): LessonQuiz[] {
  const t = tl(topic);
  return [
    { id:'q1', type:'mcq', question:`What is the main purpose of ${t.toLowerCase()} in ${lang}?`, options:['To make syntax rules optional', `To solve a specific problem using ${t.toLowerCase()} correctly`, 'To avoid testing', 'To replace all other language features'], answerIndex:1, explanation:`${t} solves a specific kind of problem; knowing its purpose helps you choose it correctly.` },
    { id:'q2', type:'tf', question:`True or False: Edge cases matter when using ${t.toLowerCase()}.`, options:['False', 'True'], answerIndex:1, explanation:'Many bugs appear only on boundary or invalid inputs.' },
    { id:'q3', type:'output', question:`You write a correct ${lang} example for ${t.toLowerCase()}. What should you verify?`, options:['That the file name is short', 'That it uses every language feature', 'The output/behavior matches what the code is supposed to do', 'That there are no variables'], answerIndex:2, explanation:'Correct behavior is the first thing to verify.' },
  ];
}

function moduleForLesson(lessonNumber: number, lessonsTotal: number) {
  const size = Math.max(1, Math.ceil(lessonsTotal / 4));
  const idx = Math.min(3, Math.floor((lessonNumber - 1) / size));
  return ['Foundations', 'Core Concepts', 'Applied Practice', 'Advanced Patterns'][idx];
}
function levelForLesson(lessonNumber: number, lessonsTotal: number): LessonDifficulty {
  const p = lessonNumber / Math.max(1, lessonsTotal);
  if (p <= 0.34) return 'Beginner';
  if (p <= 0.75) return 'Intermediate';
  return 'Advanced';
}

export function getLessonContent(course: CatalogCourse, lessonNumber: number): LessonContent {
  const topics = (course.topics && course.topics.length ? course.topics : ['syntax']);
  const topic = topics[(lessonNumber - 1) % topics.length];
  const t = tl(topic);
  const lang = getTechnologyLabel(course);
  const info = getTopicInfo(topic);
  const syn = getSyntax(course);
  const pack = ALL_CODE_PACKS[course.id]?.[topic];
  const examples: LessonSectionExample[] = pack
    ? pack.examples.map((ex) => ({ ...ex, language: ex.language || exampleLanguage(ex.code, lang) }))
    : getExamples(course.language).map((ex) => ({ ...ex, title: `${t}: ${ex.title}`, language: ex.language || exampleLanguage(ex.code, lang) }));
  const exercises: LessonExercise[] = pack ? pack.exercises : buildExercises(lang, topic, syn.syntax, examples);
  const quiz: LessonQuiz[] = (Array.isArray(info.quiz) && info.quiz.length ? info.quiz : null)
    ?? EXTERNAL_TOPIC_QUIZZES[topic]
    ?? HTML_TOPIC_QUIZZES[topic]
    ?? JAVASCRIPT_TOPIC_QUIZZES[topic]
    ?? TOPIC_QUIZZES[topic]
    ?? buildQuiz(lang, topic);
  const module = moduleForLesson(lessonNumber, course.lessonsTotal);
  const minutes = Math.max(6, Math.round((course.durationHours * 60) / Math.max(1, course.lessonsTotal)));

  return {
    moduleName: `${module} · ${t}`,
    lessonTitle: lessonNumber === 1 ? `${t} Fundamentals` : lessonNumber === course.lessonsTotal ? `${t} Capstone Review` : `${t} in ${lang}`,
    lessonDescription: `Learn ${t.toLowerCase()} in ${lang} with clear theory, real syntax, worked examples, and practice exercises.`,
    estimatedMinutes: minutes,
    introduction: `${info.intro} In ${lang}, ${t.toLowerCase()} is especially important because it shows up in everyday code. By the end of this lesson, you should be able to explain the concept and write a correct ${lang} example yourself.`,
    theory: info.theory.map((s) => s.replaceAll('{lang}', lang).replaceAll('{topic}', t)),
    terminology: info.terms,
    syntax: syn.syntax,
    syntaxNotes: syn.notes,
    tutorial: buildTutorial(lang, topic, examples, exercises),
    examples,
    visual: info.visual,
    realWorld: info.realWorld.map((s) => `${s} (in ${lang} projects, this often appears alongside ${t.toLowerCase()}.)`),
    commonMistakes: info.mistakes,
    summary: info.summary,
    exercises,
    quiz,
  };
}

export function getLessonStatus(lessonNumber: number, lessonsCompleted: number, lessonsTotal: number) {
  const done = lessonNumber <= lessonsCompleted;
  const current = lessonNumber === lessonsCompleted + 1 && lessonsCompleted < lessonsTotal;
  const locked = lessonNumber > lessonsCompleted + 1;
  return { done, current, locked };
}

export function getModuleForLesson(lessonNumber: number, lessonsTotal: number): LessonDifficulty {
  return levelForLesson(lessonNumber, lessonsTotal);
}


const TECHNOLOGY_LOGOS: Record<string, string> = {
  C: 'c',
  'C++': 'c-plus',
  Java: 'java',
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  Python: 'python',
  Go: 'go',
  Rust: 'rust',
  Kotlin: 'kotlin',
  Swift: 'swift',
  SQL: 'sql',
  CSS: 'css',
  HTML: 'html',
};

/** Resolves the course's displayed technology/programming-language name. */
export function getTechnologyLabel(course: CatalogCourse): string {
  if (course.id === 'cat-ruby' || course.title === 'Ruby') return 'Ruby';
  if (course.id === 'cat-react' || course.title === 'React') return 'React';
  if (course.id === 'cat-tailwind' || course.title === 'Tailwind CSS') return 'Tailwind CSS';
  return course.language;
}

/** Resolves the course's technology/programming-language logo icon name. */
export function getTechnologyLogo(course: CatalogCourse): string {
  if (course.id === 'cat-ruby' || course.title === 'Ruby') return 'ruby';
  if (course.id === 'cat-react' || course.title === 'React') return 'react';
  if (course.id === 'cat-tailwind' || course.title === 'Tailwind CSS') return 'tailwind';
  return TECHNOLOGY_LOGOS[course.language] || course.logo || 'terminal';
}
