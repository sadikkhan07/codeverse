import type {
  ProjectCatalogItem,
  ProjectDifficulty,
  ProjectTech,
} from '../types/codeverse';

export const PROJECT_TECHNOLOGIES: ProjectTech[] = [
  'HTML & CSS',
  'JavaScript',
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Python',
  'C',
  'Full Stack',
  'AI & Automation',
];

export const PROJECT_DIFFICULTIES: ProjectDifficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

/** Icon/TechLogo names used by Icon.tsx for each technology filter. */
export const PROJECT_TECH_ICONS: Record<ProjectTech, string> = {
  'HTML & CSS': 'html',
  JavaScript: 'javascript',
  React: 'react',
  TypeScript: 'typescript',
  'Tailwind CSS': 'tailwind',
  Python: 'python',
  C: 'c',
  'Full Stack': 'layers',
  'AI & Automation': 'sparkles',
};

export const PROJECT_CATEGORIES = [
  'Web Development',
  'Full Stack',
  'Systems Programming',
  'AI & Automation',
  'Python',
];

export interface ProjectLearningPathCard {
  pathId: string;
  title: string;
  description: string;
  technologies: string[];
  /** Catalog technologies that count as related projects. */
  matchTech: ProjectTech[];
  icon: string;
  accent: string;
}

export const PROJECT_LEARNING_PATHS: ProjectLearningPathCard[] = [
  {
    pathId: 'path-frontend-developer',
    title: 'Frontend Developer',
    description: 'Build accessible, responsive interfaces from semantic HTML to React and TypeScript.',
    technologies: ['HTML & CSS', 'JavaScript', 'React', 'TypeScript', 'Tailwind CSS'],
    matchTech: ['HTML & CSS', 'JavaScript', 'React', 'TypeScript', 'Tailwind CSS'],
    icon: 'code-2',
    accent: 'from-primary/30 via-ss-charcoal to-ss-dark-roast',
  },
  {
    pathId: 'path-backend-developer',
    title: 'Backend Developer',
    description: 'Design APIs, model data, and ship reliable services in containers.',
    technologies: ['Python', 'Full Stack'],
    matchTech: ['Python', 'Full Stack'],
    icon: 'server',
    accent: 'from-accent-amber/25 via-ss-charcoal to-ss-dark-roast',
  },
  {
    pathId: 'path-full-stack-developer',
    title: 'Full Stack Developer',
    description: 'Own the whole stack: client UI, server APIs, SQL data and deployment.',
    technologies: ['HTML & CSS', 'React', 'TypeScript', 'Python', 'Full Stack'],
    matchTech: ['Full Stack', 'TypeScript', 'React'],
    icon: 'layers',
    accent: 'from-primary/25 via-accent-amber/10 to-ss-dark-roast',
  },
  {
    pathId: 'path-python-developer',
    title: 'Python Developer',
    description: 'Go from Python syntax and async services to algorithms and databases.',
    technologies: ['Python', 'Full Stack'],
    matchTech: ['Python', 'AI & Automation'],
    icon: 'python',
    accent: 'from-accent-cream/20 via-ss-charcoal to-ss-dark-roast',
  },
  {
    pathId: 'path-react-developer',
    title: 'React Developer',
    description: 'Build component-driven interfaces with hooks, routing, TypeScript and Tailwind CSS.',
    technologies: ['React', 'JavaScript', 'TypeScript', 'Tailwind CSS'],
    matchTech: ['React', 'TypeScript', 'Tailwind CSS'],
    icon: 'react',
    accent: 'from-primary/25 via-ss-charcoal to-ss-dark-roast',
  },
];

export const INITIAL_PROJECT_CATALOG: ProjectCatalogItem[] = [
  {
    id: 'personal-portfolio',
    title: 'Personal Portfolio Website',
    description:
      'Create a responsive personal portfolio with a hero section, filterable project gallery, and a validated contact form.',
    thumbnail: '',
    technologies: ['HTML & CSS', 'JavaScript'],
    difficulty: 'Beginner',
    duration: '4–5 hours',
    category: 'Web Development',
    learningObjectives: [
      'Structure pages with semantic HTML landmarks.',
      'Build responsive layouts with CSS Grid and Flexbox.',
      'Handle DOM events and filter UI state in JavaScript.',
      'Validate a contact form and show clear feedback.',
    ],
    features: [
      'Responsive hero with navigation links.',
      'Project gallery with technology filter buttons.',
      'Contact form with inline validation messages.',
      'Mobile-first layout with no horizontal scroll.',
    ],
    requirements: [
      'Use semantic HTML elements: header, main, section, footer.',
      'Write custom CSS with at least one media query.',
      'Filter gallery cards with JavaScript click handlers.',
      'Validate the contact form before submitting.',
    ],
    steps: [
      {
        id: 'pp-1',
        title: 'Build the page structure',
        description: 'Create semantic landmarks and the hero section in index.html.',
        instructions: [
          'Add header, main, and footer landmarks.',
          'Add a hero heading and short introduction.',
          'Add a projects section with three article cards.',
        ],
      },
      {
        id: 'pp-2',
        title: 'Style the layout',
        description: 'Use CSS Grid for the gallery and Flexbox for the header.',
        instructions: [
          'Define color variables in :root.',
          'Lay out the project cards with CSS grid.',
          'Add a mobile breakpoint with a media query.',
        ],
      },
      {
        id: 'pp-3',
        title: 'Add gallery filtering',
        description: 'Wire filter buttons to show matching project cards.',
        instructions: [
          'Add a filter button for each technology.',
          'Listen for click events on the filter buttons.',
          'Toggle a hidden attribute on non-matching cards.',
        ],
      },
      {
        id: 'pp-4',
        title: 'Validate the contact form',
        description: 'Prevent empty submissions and show success feedback.',
        instructions: [
          'Listen for the form submit event.',
          'Check that name, email, and message are filled.',
          'Show an inline status message after validation.',
        ],
      },
    ],
    starterFiles: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Portfolio</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <!-- TODO: add semantic landmarks here -->
  <div id="app">Portfolio starter</div>
  <script src="script.js"></script>
</body>
</html>
`,
      'styles.css': `/* TODO: add your styles */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #1f1a17;
  color: #f8fafc;
}
`,
      'script.js': `// TODO: add gallery filtering and form validation
console.log('Portfolio starter ready');
`,
    },
    testCases: [
      { id: 'pp-t1', label: 'index.html uses a <main> landmark', kind: 'contains', file: 'index.html', pattern: '<main' },
      { id: 'pp-t2', label: 'styles.css includes a responsive media query', kind: 'regex', file: 'styles.css', pattern: '@media' },
      { id: 'pp-t3', label: 'styles.css lays out the gallery with CSS grid', kind: 'contains', file: 'styles.css', pattern: 'grid' },
      { id: 'pp-t4', label: 'script.js handles form submission', kind: 'regex', file: 'script.js', pattern: "addEventListener\\(\\s*['\"]submit" },
      { id: 'pp-t5', label: 'Gallery filter uses click events', kind: 'contains', file: 'script.js', pattern: 'filter' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-11-02T09:00:00.000Z',
    trendScore: 78,
  },
  {
    id: 'product-landing-page',
    title: 'Product Landing Page',
    description:
      'Design and ship a polished product landing page with Tailwind CSS, sticky navigation, pricing cards, and a call to action.',
    thumbnail: '',
    technologies: ['HTML & CSS', 'Tailwind CSS'],
    difficulty: 'Beginner',
    duration: '3–4 hours',
    category: 'Web Development',
    learningObjectives: [
      'Compose layouts with Tailwind utility classes.',
      'Create responsive navigation and pricing grids.',
      'Build clear visual hierarchy with spacing and type scale.',
      'Add hover and focus states for interactive elements.',
    ],
    features: [
      'Sticky header with anchor navigation.',
      'Hero with primary call to action.',
      'Three pricing cards with a highlighted plan.',
      'Footer with link groups.',
    ],
    requirements: [
      'Use the Tailwind CDN script in index.html.',
      'Use semantic header, main, and footer elements.',
      'Add at least one responsive media query in styles.css.',
      'Link navigation items to page sections with hash anchors.',
    ],
    steps: [
      {
        id: 'lp-1',
        title: 'Set up Tailwind and structure',
        description: 'Add the Tailwind CDN and create the page landmarks.',
        instructions: [
          'Include the Tailwind CDN script in the head.',
          'Add header, main, and footer elements.',
          'Add section ids for features, pricing, and contact.',
        ],
      },
      {
        id: 'lp-2',
        title: 'Design the hero and navigation',
        description: 'Add anchor links and a strong hero call to action.',
        instructions: [
          'Add navigation links using hash anchors.',
          'Create a hero heading, paragraph, and button.',
          'Style focus and hover states.',
        ],
      },
      {
        id: 'lp-3',
        title: 'Build pricing cards',
        description: 'Create three pricing cards with a highlighted recommendation.',
        instructions: [
          'Use a responsive grid for the pricing cards.',
          'Highlight the middle plan with an accent border.',
          'Add feature lists inside each card.',
        ],
      },
      {
        id: 'lp-4',
        title: 'Polish and verify responsiveness',
        description: 'Check the layout at mobile, tablet, and desktop widths.',
        instructions: [
          'Stack cards in one column on mobile.',
          'Add custom CSS for details Tailwind classes cannot express.',
          'Finalize the footer link groups.',
        ],
      },
    ],
    starterFiles: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Product Landing</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <!-- TODO: build the landing page -->
  <div class="p-8">Landing page starter</div>
</body>
</html>
`,
      'styles.css': `/* Custom styles that complement Tailwind utilities */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #1f1a17;
  color: #f8fafc;
}
`,
    },
    testCases: [
      { id: 'lp-t1', label: 'index.html loads Tailwind CSS', kind: 'contains', file: 'index.html', pattern: 'tailwindcss' },
      { id: 'lp-t2', label: 'index.html has a <header> landmark', kind: 'contains', file: 'index.html', pattern: '<header' },
      { id: 'lp-t3', label: 'index.html has a <footer> landmark', kind: 'contains', file: 'index.html', pattern: '<footer' },
      { id: 'lp-t4', label: 'Navigation links to page anchors', kind: 'regex', file: 'index.html', pattern: 'href="#' },
      { id: 'lp-t5', label: 'styles.css adds a responsive rule', kind: 'contains', file: 'styles.css', pattern: '@media' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-24T10:30:00.000Z',
    trendScore: 80,
  },
  {
    id: 'task-tracker',
    title: 'Task Tracker App',
    description:
      'Build a task manager with add, complete, delete, and filter actions. Tasks stay saved in localStorage after a reload.',
    thumbnail: '',
    technologies: ['JavaScript', 'HTML & CSS', 'Tailwind CSS'],
    difficulty: 'Beginner',
    duration: '6–8 hours',
    category: 'Web Development',
    learningObjectives: [
      'Manage application state in JavaScript arrays.',
      'Render dynamic lists from data.',
      'Persist and restore data with localStorage.',
      'Handle events with clean delegated listeners.',
    ],
    features: [
      'Add a task with a title and priority.',
      'Toggle tasks as done and delete tasks.',
      'Filter tasks by All, Active, and Done.',
      'Persist tasks across page reloads.',
    ],
    requirements: [
      'Use the Tailwind CDN for styling.',
      'Store tasks in localStorage and restore them on load.',
      'Render the task list from a render function.',
      'Include a filter control for task status.',
    ],
    steps: [
      {
        id: 'tt-1',
        title: 'Create the task form and list',
        description: 'Build the input form and an empty task list container.',
        instructions: [
          'Add the Tailwind CDN script.',
          'Add a form with a title input and priority select.',
          'Add a container for the rendered tasks.',
        ],
      },
      {
        id: 'tt-2',
        title: 'Implement task state and rendering',
        description: 'Store tasks in an array and render them into the list.',
        instructions: [
          'Create an array of task objects.',
          'Write a render function that rebuilds the list.',
          'Show an empty state when there are no tasks.',
        ],
      },
      {
        id: 'tt-3',
        title: 'Add add, complete and delete actions',
        description: 'Wire the form and list buttons to update task state.',
        instructions: [
          'Push a new task on form submit.',
          'Toggle done when a task checkbox is clicked.',
          'Delete a task from its delete button.',
        ],
      },
      {
        id: 'tt-4',
        title: 'Add filtering and persistence',
        description: 'Filter visible tasks and save state between reloads.',
        instructions: [
          'Add All, Active, and Done filter buttons.',
          'Save tasks to localStorage after every change.',
          'Load tasks from localStorage on startup.',
        ],
      },
    ],
    starterFiles: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Task Tracker</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="bg-slate-950 text-slate-100">
  <main id="app" class="p-8"></main>
  <script src="script.js"></script>
</body>
</html>
`,
      'styles.css': `body { font-family: system-ui, sans-serif; }
`,
      'script.js': `// TODO: build the task tracker
const app = document.getElementById('app');
if (app) app.textContent = 'Task tracker starter';
`,
    },
    testCases: [
      { id: 'tt-t1', label: 'index.html loads Tailwind CSS', kind: 'contains', file: 'index.html', pattern: 'tailwindcss' },
      { id: 'tt-t2', label: 'Tasks persist with localStorage.setItem', kind: 'contains', file: 'script.js', pattern: 'localstorage.setitem' },
      { id: 'tt-t3', label: 'Saved tasks are restored on load', kind: 'contains', file: 'script.js', pattern: 'localstorage.getitem' },
      { id: 'tt-t4', label: 'Tasks render from a render function', kind: 'regex', file: 'script.js', pattern: 'function\\s+render|const\\s+render\\w*\\s*=' },
      { id: 'tt-t5', label: 'Task filters are implemented', kind: 'regex', file: 'script.js', pattern: "(['\"]active['\"]|['\"]done['\"]|filter)" },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-10T14:00:00.000Z',
    trendScore: 92,
  },
  {
    id: 'markdown-notes',
    title: 'Markdown Notes Studio',
    description:
      'Build a split-view notes app with Markdown preview, note switching, and local persistence.',
    thumbnail: '',
    technologies: ['JavaScript', 'React', 'Tailwind CSS'],
    difficulty: 'Intermediate',
    duration: '7–9 hours',
    category: 'Web Development',
    learningObjectives: [
      'Parse a small Markdown subset safely.',
      'Keep editor and preview in sync.',
      'Structure a component-like UI with reusable render functions.',
      'Persist notes in localStorage.',
    ],
    features: [
      'Editor textarea with instant Markdown preview.',
      'Create, select, and delete notes.',
      'Preview headings, lists, bold and code spans.',
      'Notes saved across reloads.',
    ],
    requirements: [
      'Use Tailwind CDN for layout and styling.',
      'Use a textarea as the note editor.',
      'Implement a renderPreview function for Markdown output.',
      'Persist notes with localStorage.',
    ],
    steps: [
      {
        id: 'mn-1',
        title: 'Create the split layout',
        description: 'Add a sidebar for notes and a split editor/preview workspace.',
        instructions: [
          'Add the Tailwind CDN script.',
          'Create a notes sidebar and a main workspace.',
          'Add a textarea editor and a preview container.',
        ],
      },
      {
        id: 'mn-2',
        title: 'Implement the Markdown preview',
        description: 'Write a renderPreview function that converts Markdown to HTML.',
        instructions: [
          'Support headings, bold text, inline code, and list items.',
          'Escape raw HTML before inserting markup.',
          'Update the preview on input events.',
        ],
      },
      {
        id: 'mn-3',
        title: 'Manage multiple notes',
        description: 'Let users create, select, and delete notes.',
        instructions: [
          'Keep an array of notes with id, title, and body.',
          'Render the sidebar list from the notes array.',
          'Select a note when its list item is clicked.',
        ],
      },
      {
        id: 'mn-4',
        title: 'Save notes to storage',
        description: 'Persist notes and restore them when the page reloads.',
        instructions: [
          'Save notes after every edit.',
          'Restore notes on startup with a default welcome note.',
        ],
      },
    ],
    starterFiles: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Notes Studio</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="bg-slate-950 text-slate-100">
  <main id="app" class="p-8">Notes studio starter</main>
  <script src="script.js"></script>
</body>
</html>
`,
      'styles.css': `body { font-family: system-ui, sans-serif; }
`,
      'script.js': `// TODO: build the notes studio
console.log('Notes studio starter ready');
`,
    },
    testCases: [
      { id: 'mn-t1', label: 'index.html loads Tailwind CSS', kind: 'contains', file: 'index.html', pattern: 'tailwindcss' },
      { id: 'mn-t2', label: 'Editor uses a textarea', kind: 'contains', file: 'index.html', pattern: '<textarea' },
      { id: 'mn-t3', label: 'Markdown preview render function exists', kind: 'regex', file: 'script.js', pattern: 'function\\s+renderPreview|renderPreview\\s*=' },
      { id: 'mn-t4', label: 'Notes persist with localStorage', kind: 'contains', file: 'script.js', pattern: 'localstorage.setitem' },
      { id: 'mn-t5', label: 'Preview handles headings', kind: 'regex', file: 'script.js', pattern: "(#|heading|<h[1-6])" },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-14T11:30:00.000Z',
    trendScore: 85,
  },
  {
    id: 'weather-dashboard',
    title: 'Weather Dashboard',
    description:
      'A responsive React-style dashboard that fetches live weather data, supports city search, and shows a five-day forecast with clear loading and error states.',
    thumbnail: '',
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    difficulty: 'Intermediate',
    duration: '8–10 hours',
    category: 'Web Development',
    learningObjectives: [
      'Fetch remote data with async/await.',
      'Model API responses with TypeScript types.',
      'Handle loading, empty, and error states.',
      'Design a responsive dashboard with Tailwind CSS.',
    ],
    features: [
      'City search input with submit handling.',
      'Current weather card with temperature and condition.',
      'Five-day forecast row.',
      'Loading skeleton and error message.',
    ],
    requirements: [
      'Use fetch with async/await.',
      'Show a loading state while data loads.',
      'Show an error message when the request fails.',
      'Use Tailwind classes for the responsive layout.',
    ],
    steps: [
      {
        id: 'wd-1',
        title: 'Build the search and layout',
        description: 'Create the search form, current-weather panel and forecast row.',
        instructions: [
          'Add the Tailwind CDN script.',
          'Add a search input with a submit button.',
          'Add containers for current weather and forecast cards.',
        ],
      },
      {
        id: 'wd-2',
        title: 'Fetch weather data',
        description: 'Write an async function that requests data for a city.',
        instructions: [
          'Use fetch inside an async function.',
          'Check response.ok and show an error when it fails.',
          'Show loading text while the request is pending.',
        ],
      },
      {
        id: 'wd-3',
        title: 'Render current weather and forecast',
        description: 'Render temperature, condition, and forecast cards from the response.',
        instructions: [
          'Render each forecast entry into a card.',
          'Handle empty responses with a clear message.',
          'Keep units consistent (°C or °F).',
        ],
      },
      {
        id: 'wd-4',
        title: 'Polish responsive states',
        description: 'Make the dashboard usable on mobile and desktop.',
        instructions: [
          'Stack forecast cards on small screens.',
          'Add a responsive media query for details.',
          'Verify keyboard submission works.',
        ],
      },
    ],
    starterFiles: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Weather Dashboard</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="bg-slate-950 text-slate-100">
  <main id="app" class="p-8">Weather dashboard starter</main>
  <script src="script.js"></script>
</body>
</html>
`,
      'styles.css': `body { font-family: system-ui, sans-serif; }
`,
      'script.js': `// TODO: fetch weather data and render the dashboard
console.log('Weather dashboard starter ready');
`,
    },
    testCases: [
      { id: 'wd-t1', label: 'index.html loads Tailwind CSS', kind: 'contains', file: 'index.html', pattern: 'tailwindcss' },
      { id: 'wd-t2', label: 'Weather data is fetched with fetch()', kind: 'regex', file: 'script.js', pattern: 'fetch\\(' },
      { id: 'wd-t3', label: 'Data loading uses async/await', kind: 'contains', file: 'script.js', pattern: 'async' },
      { id: 'wd-t4', label: 'Error state is handled', kind: 'regex', file: 'script.js', pattern: 'catch|error' },
      { id: 'wd-t5', label: 'Forecast cards are rendered', kind: 'regex', file: 'script.js', pattern: 'forecast' },
    ],
    featured: true,
    published: true,
    createdAt: '2026-12-20T08:15:00.000Z',
    trendScore: 96,
  },
  {
    id: 'kanban-board',
    title: 'Kanban Board',
    description:
      'Build a drag-and-drop Kanban board with columns for To Do, Doing and Done. Cards move between columns and persist in localStorage.',
    thumbnail: '',
    technologies: ['React', 'TypeScript', 'Tailwind CSS'],
    difficulty: 'Intermediate',
    duration: '10–12 hours',
    category: 'Web Development',
    learningObjectives: [
      'Implement drag-and-drop events in the browser.',
      'Model board state with tasks and column ids.',
      'Persist board state and restore it.',
      'Compose responsive multi-column layouts.',
    ],
    features: [
      'Three columns with task counts.',
      'Drag cards between columns.',
      'Add and delete cards.',
      'Persist board state in localStorage.',
    ],
    requirements: [
      'Handle dragstart, dragover, and drop events.',
      'Save board state to localStorage on every change.',
      'Render columns from a state object.',
      'Add a responsive grid layout.',
    ],
    steps: [
      {
        id: 'kb-1',
        title: 'Create columns and cards',
        description: 'Render the board columns and initial cards.',
        instructions: [
          'Add the Tailwind CDN script.',
          'Create a board container with three columns.',
          'Render cards from a state object.',
        ],
      },
      {
        id: 'kb-2',
        title: 'Add task creation and deletion',
        description: 'Let users add new cards and remove existing ones.',
        instructions: [
          'Add an add-card form for each column.',
          'Delete a card from its action button.',
          'Update the column count badges.',
        ],
      },
      {
        id: 'kb-3',
        title: 'Implement drag and drop',
        description: 'Move cards between columns with HTML5 drag events.',
        instructions: [
          'Make cards draggable with the draggable attribute.',
          'Track the dragged card id on dragstart.',
          'Move the card on drop and re-render.',
        ],
      },
      {
        id: 'kb-4',
        title: 'Persist and style the board',
        description: 'Save the board and make it responsive.',
        instructions: [
          'Persist state to localStorage after each change.',
          'Restore state on load.',
          'Add CSS grid layout with a media query.',
        ],
      },
    ],
    starterFiles: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kanban Board</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="bg-slate-950 text-slate-100">
  <main id="app" class="p-8">Kanban board starter</main>
  <script src="script.js"></script>
</body>
</html>
`,
      'styles.css': `body { font-family: system-ui, sans-serif; }
`,
      'script.js': `// TODO: build the Kanban board
console.log('Kanban board starter ready');
`,
    },
    testCases: [
      { id: 'kb-t1', label: 'index.html loads Tailwind CSS', kind: 'contains', file: 'index.html', pattern: 'tailwindcss' },
      { id: 'kb-t2', label: 'Cards support drag events', kind: 'regex', file: 'script.js', pattern: 'dragstart|dragover|drop' },
      { id: 'kb-t3', label: 'Board persists with localStorage', kind: 'contains', file: 'script.js', pattern: 'localstorage' },
      { id: 'kb-t4', label: 'styles.css uses grid layout', kind: 'contains', file: 'styles.css', pattern: 'grid' },
      { id: 'kb-t5', label: 'Board renders columns and cards', kind: 'regex', file: 'script.js', pattern: 'column' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-18T09:45:00.000Z',
    trendScore: 88,
  },
  {
    id: 'expense-tracker-api',
    title: 'Expense Tracker API',
    description:
      'Create a small Python backend that records expenses, calculates totals by category, and serves a simple frontend dashboard.',
    thumbnail: '',
    technologies: ['Python', 'Full Stack'],
    difficulty: 'Intermediate',
    duration: '8–10 hours',
    category: 'Full Stack',
    learningObjectives: [
      'Model expense records in Python.',
      'Serialize API responses as JSON.',
      'Validate incoming expense data.',
      'Connect a frontend to API endpoints.',
    ],
    features: [
      'Add an expense with title, amount, and category.',
      'List expenses and category totals.',
      'JSON responses for each endpoint.',
      'Frontend dashboard that loads and adds expenses.',
    ],
    requirements: [
      'Implement add_expense and list_expenses functions.',
      'Return JSON responses.',
      'Validate amount and title.',
      'Call the backend from the frontend with fetch.',
    ],
    steps: [
      {
        id: 'ex-1',
        title: 'Model expenses in Python',
        description: 'Create the data store and add_expense function.',
        instructions: [
          'Represent expenses as dictionaries.',
          'Implement add_expense with validation.',
          'Return the created expense.',
        ],
      },
      {
        id: 'ex-2',
        title: 'Add list and totals endpoints',
        description: 'Return expenses and category totals as JSON.',
        instructions: [
          'Implement list_expenses.',
          'Calculate totals per category.',
          'Serialize responses with the json module.',
        ],
      },
      {
        id: 'ex-3',
        title: 'Build the frontend dashboard',
        description: 'Show expenses and add new ones from the browser.',
        instructions: [
          'Create an expense form in index.html.',
          'Load expenses with fetch on startup.',
          'Send new expenses to the backend.',
        ],
      },
      {
        id: 'ex-4',
        title: 'Validate and handle errors',
        description: 'Reject invalid input and show clear feedback.',
        instructions: [
          'Validate title and amount.',
          'Return an error message for invalid data.',
          'Show errors in the dashboard.',
        ],
      },
    ],
    starterFiles: {
      'main.py': `"""Expense Tracker API starter."""

expenses = []


def add_expense(title, amount, category):
    # TODO: validate and store the expense
    pass


def list_expenses():
    # TODO: return all expenses
    return []


if __name__ == "__main__":
    print("Expense tracker API starter ready")
`,
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Expense Dashboard</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main id="app">Expense dashboard starter</main>
  <script src="app.js"></script>
</body>
</html>
`,
      'styles.css': `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #1f1a17;
  color: #f8fafc;
}
`,
      'app.js': `// TODO: load expenses and submit the expense form
console.log('Expense dashboard starter ready');
`,
    },
    testCases: [
      { id: 'ex-t1', label: 'add_expense is implemented', kind: 'regex', file: 'main.py', pattern: 'def\\s+add_expense' },
      { id: 'ex-t2', label: 'list_expenses is implemented', kind: 'regex', file: 'main.py', pattern: 'def\\s+list_expenses' },
      { id: 'ex-t3', label: 'Responses are serialized as JSON', kind: 'regex', file: 'main.py', pattern: 'json\\.(dumps|dump)' },
      { id: 'ex-t4', label: 'Frontend calls the API with fetch', kind: 'contains', file: 'app.js', pattern: 'fetch(' },
      { id: 'ex-t5', label: 'Expense total is calculated', kind: 'regex', file: 'main.py', pattern: 'sum\\(' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-08T13:20:00.000Z',
    trendScore: 74,
  },
  {
    id: 'api-uptime-monitor',
    title: 'API Uptime Monitor',
    description:
      'Build a Python monitor that checks endpoint health on a schedule and displays live status in a browser dashboard.',
    thumbnail: '',
    technologies: ['Python', 'Full Stack'],
    difficulty: 'Intermediate',
    duration: '9–11 hours',
    category: 'Full Stack',
    learningObjectives: [
      'Send HTTP requests from Python.',
      'Track status history in memory.',
      'Schedule repeated health checks.',
      'Render status data in a dashboard.',
    ],
    features: [
      'Add endpoints to monitor.',
      'Record up/down status and response time.',
      'Run checks on an interval.',
      'Dashboard refreshes status cards.',
    ],
    requirements: [
      'Use requests or urllib to check endpoints.',
      'Implement a check_endpoint function.',
      'Run checks in a loop with a delay.',
      'Fetch status from the dashboard with fetch.',
    ],
    steps: [
      {
        id: 'up-1',
        title: 'Create the endpoint checker',
        description: 'Write a function that requests a URL and reports health.',
        instructions: [
          'Implement check_endpoint(url).',
          'Catch request errors and return a down status.',
          'Record response time.',
        ],
      },
      {
        id: 'up-2',
        title: 'Schedule repeated checks',
        description: 'Run checks for all endpoints on an interval.',
        instructions: [
          'Keep a list of monitored endpoints.',
          'Loop through endpoints and call check_endpoint.',
          'Wait between check cycles.',
        ],
      },
      {
        id: 'up-3',
        title: 'Build the status dashboard',
        description: 'Show endpoint health cards in the browser.',
        instructions: [
          'Create dashboard containers in index.html.',
          'Fetch status data with fetch.',
          'Render green up and red down states.',
        ],
      },
      {
        id: 'up-4',
        title: 'Add history and error handling',
        description: 'Keep recent results and show clear error states.',
        instructions: [
          'Store the last five results per endpoint.',
          'Handle empty states gracefully.',
          'Show connection errors in the dashboard.',
        ],
      },
    ],
    starterFiles: {
      'main.py': `"""API Uptime Monitor starter."""

ENDPOINTS = []


def check_endpoint(url):
    # TODO: request the url and return status and latency
    pass


if __name__ == "__main__":
    print("Uptime monitor starter ready")
`,
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Uptime Monitor</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main id="app">Uptime monitor starter</main>
  <script src="app.js"></script>
</body>
</html>
`,
      'styles.css': `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #1f1a17;
  color: #f8fafc;
}
`,
      'app.js': `// TODO: fetch monitor status and render endpoint cards
console.log('Uptime monitor starter ready');
`,
    },
    testCases: [
      { id: 'up-t1', label: 'check_endpoint is implemented', kind: 'regex', file: 'main.py', pattern: 'def\\s+check_endpoint' },
      { id: 'up-t2', label: 'HTTP requests use requests or urllib', kind: 'regex', file: 'main.py', pattern: 'requests\\.|urllib' },
      { id: 'up-t3', label: 'Check loop waits between cycles', kind: 'regex', file: 'main.py', pattern: 'sleep\\(' },
      { id: 'up-t4', label: 'Dashboard fetches status with fetch', kind: 'contains', file: 'app.js', pattern: 'fetch(' },
      { id: 'up-t5', label: 'Dashboard renders status cards', kind: 'regex', file: 'app.js', pattern: 'status' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-16T15:10:00.000Z',
    trendScore: 77,
  },
  {
    id: 'mini-shell-c',
    title: 'Mini Shell in C',
    description:
      'Build a Unix-style command shell in C that reads commands, forks child processes, executes programs, and waits for completion.',
    thumbnail: '',
    technologies: ['C'],
    difficulty: 'Advanced',
    duration: '12–14 hours',
    category: 'Systems Programming',
    learningObjectives: [
      'Understand process creation with fork and exec.',
      'Parse command lines into argument arrays.',
      'Wait for child processes correctly.',
      'Handle built-in commands like exit and cd.',
    ],
    features: [
      'Prompt loop reading a command line.',
      'Tokenize arguments and run programs.',
      'Support exit and cd built-ins.',
      'Report command errors clearly.',
    ],
    requirements: [
      'Use fork and execvp to run commands.',
      'Use waitpid to reap children.',
      'Tokenize input into argv.',
      'Handle built-ins without forking.',
    ],
    steps: [
      {
        id: 'sh-1',
        title: 'Read commands in a loop',
        description: 'Print a prompt and read a line of input continuously.',
        instructions: [
          'Read input with fgets.',
          'Strip the trailing newline.',
          'Stop the loop on EOF.',
        ],
      },
      {
        id: 'sh-2',
        title: 'Tokenize the command line',
        description: 'Split input into an argv array.',
        instructions: [
          'Split words with strtok.',
          'Build a NULL-terminated argv array.',
          'Handle empty input by prompting again.',
        ],
      },
      {
        id: 'sh-3',
        title: 'Fork and execute programs',
        description: 'Run external commands in a child process.',
        instructions: [
          'Fork a child process.',
          'Call execvp in the child.',
          'Print an error and exit when execvp fails.',
        ],
      },
      {
        id: 'sh-4',
        title: 'Wait for children and add built-ins',
        description: 'Reap child processes and support exit and cd.',
        instructions: [
          'Call waitpid in the parent.',
          'Implement exit and cd before forking.',
          'Re-prompt after every command.',
        ],
      },
    ],
    starterFiles: {
      'main.c': `#include <stdio.h>
#include <string.h>

int main(void) {
    char line[256];
    printf("mini-shell starter\\n");
    while (fgets(line, sizeof(line), stdin) != NULL) {
        /* TODO: tokenize, fork, execute and wait */
        printf("todo: %s", line);
    }
    return 0;
}
`,
    },
    testCases: [
      { id: 'sh-t1', label: 'Shell forks child processes', kind: 'contains', file: 'main.c', pattern: 'fork(' },
      { id: 'sh-t2', label: 'Shell executes programs with execvp', kind: 'contains', file: 'main.c', pattern: 'execvp' },
      { id: 'sh-t3', label: 'Shell waits for children', kind: 'contains', file: 'main.c', pattern: 'waitpid' },
      { id: 'sh-t4', label: 'Command line is tokenized', kind: 'regex', file: 'main.c', pattern: 'strtok|strsep' },
      { id: 'sh-t5', label: 'Shell supports a cd built-in', kind: 'contains', file: 'main.c', pattern: 'chdir' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-11-20T12:00:00.000Z',
    trendScore: 70,
  },
  {
    id: 'ai-text-summarizer',
    title: 'AI Text Summarizer',
    description:
      'Build a Python service that turns long text into short summaries and a small web UI that shows results clearly.',
    thumbnail: '',
    technologies: ['AI & Automation', 'Python'],
    difficulty: 'Advanced',
    duration: '12–15 hours',
    category: 'AI & Automation',
    learningObjectives: [
      'Shape prompts for summarization tasks.',
      'Call an AI API from Python.',
      'Handle API errors and retries.',
      'Display summaries in a simple web UI.',
    ],
    features: [
      'Summarize text with a configurable length.',
      'Show word counts before and after.',
      'Handle API failures with clear messages.',
      'Frontend form sends text and shows the summary.',
    ],
    requirements: [
      'Implement a summarize function.',
      'Call an HTTP API from Python.',
      'Build a clear prompt from the input text.',
      'Send text from the frontend with fetch.',
    ],
    steps: [
      {
        id: 'ai-1',
        title: 'Build the prompt and summarize function',
        description: 'Create the summarization function and prompt template.',
        instructions: [
          'Implement summarize(text, max_words).',
          'Trim whitespace and reject empty input.',
          'Build a clear instruction prompt.',
        ],
      },
      {
        id: 'ai-2',
        title: 'Call the AI API',
        description: 'Send the prompt to an HTTP endpoint and parse the response.',
        instructions: [
          'Send a POST request with the prompt.',
          'Read the summary from the response JSON.',
          'Catch network errors and return a clear message.',
        ],
      },
      {
        id: 'ai-3',
        title: 'Build the web interface',
        description: 'Create a text form and summary panel.',
        instructions: [
          'Add a textarea for long text.',
          'Send the text to the backend with fetch.',
          'Show loading and error states.',
        ],
      },
      {
        id: 'ai-4',
        title: 'Add limits and feedback',
        description: 'Validate input length and show word counts.',
        instructions: [
          'Limit input to a sensible maximum length.',
          'Show word count before and after summarization.',
          'Verify the summary is non-empty.',
        ],
      },
    ],
    starterFiles: {
      'main.py': `"""AI Text Summarizer starter."""


def summarize(text, max_words=80):
    # TODO: build a prompt and call the AI API
    pass


if __name__ == "__main__":
    print("Summarizer starter ready")
`,
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI Summarizer</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main id="app">Summarizer starter</main>
  <script src="app.js"></script>
</body>
</html>
`,
      'styles.css': `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #1f1a17;
  color: #f8fafc;
}
`,
      'app.js': `// TODO: send text to the summarizer and show the result
console.log('Summarizer starter ready');
`,
    },
    testCases: [
      { id: 'ai-t1', label: 'summarize function is implemented', kind: 'regex', file: 'main.py', pattern: 'def\\s+summarize' },
      { id: 'ai-t2', label: 'Python calls an HTTP API', kind: 'regex', file: 'main.py', pattern: 'requests\\.post|urllib|http' },
      { id: 'ai-t3', label: 'A prompt is built from the input', kind: 'regex', file: 'main.py', pattern: 'prompt' },
      { id: 'ai-t4', label: 'Frontend sends text with fetch', kind: 'contains', file: 'app.js', pattern: 'fetch(' },
      { id: 'ai-t5', label: 'Frontend handles errors', kind: 'regex', file: 'app.js', pattern: 'catch|error' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-22T16:40:00.000Z',
    trendScore: 90,
  },
  {
    id: 'smart-notes-ai',
    title: 'Smart Notes with AI Summaries',
    description:
      'Build a note-taking app that saves notes locally and adds a one-click summary action powered by an AI endpoint.',
    thumbnail: '',
    technologies: ['AI & Automation', 'JavaScript', 'Tailwind CSS'],
    difficulty: 'Intermediate',
    duration: '8–10 hours',
    category: 'AI & Automation',
    learningObjectives: [
      'Combine local note storage with AI actions.',
      'Call an AI endpoint with fetch.',
      'Handle loading and error states in the UI.',
      'Design a responsive notes layout with Tailwind CSS.',
    ],
    features: [
      'Create and edit notes with a textarea.',
      'Save notes in localStorage.',
      'Summarize a note with one click.',
      'Show loading and error feedback.',
    ],
    requirements: [
      'Persist notes in localStorage.',
      'Use fetch for the summarization request.',
      'Render summaries next to the note.',
      'Use Tailwind classes for the layout.',
    ],
    steps: [
      {
        id: 'sn-1',
        title: 'Build the notes layout',
        description: 'Create the note editor and summary panel.',
        instructions: [
          'Add the Tailwind CDN script.',
          'Add a textarea for the active note.',
          'Add a summary action button and result panel.',
        ],
      },
      {
        id: 'sn-2',
        title: 'Save notes locally',
        description: 'Persist notes and restore them on reload.',
        instructions: [
          'Save the note text on input.',
          'Restore saved notes on startup.',
          'Handle missing storage safely.',
        ],
      },
      {
        id: 'sn-3',
        title: 'Add the summarize action',
        description: 'Send the note text to an AI endpoint.',
        instructions: [
          'Write an async summarize function.',
          'Call fetch with the note text.',
          'Show a loading label while waiting.',
        ],
      },
      {
        id: 'sn-4',
        title: 'Handle errors and polish',
        description: 'Show clear feedback and make the layout responsive.',
        instructions: [
          'Catch network errors and show a message.',
          'Disable the button when the note is empty.',
          'Check the layout at mobile width.',
        ],
      },
    ],
    starterFiles: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Smart Notes</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="bg-slate-950 text-slate-100">
  <main id="app" class="p-8">Smart notes starter</main>
  <script src="script.js"></script>
</body>
</html>
`,
      'styles.css': `body { font-family: system-ui, sans-serif; }
`,
      'script.js': `// TODO: build notes with local saving and AI summaries
console.log('Smart notes starter ready');
`,
    },
    testCases: [
      { id: 'sn-t1', label: 'index.html loads Tailwind CSS', kind: 'contains', file: 'index.html', pattern: 'tailwindcss' },
      { id: 'sn-t2', label: 'Editor uses a textarea', kind: 'contains', file: 'index.html', pattern: '<textarea' },
      { id: 'sn-t3', label: 'Notes persist in localStorage', kind: 'contains', file: 'script.js', pattern: 'localstorage' },
      { id: 'sn-t4', label: 'Summarize action calls fetch', kind: 'regex', file: 'script.js', pattern: 'fetch\\(' },
      { id: 'sn-t5', label: 'Summarize flow is implemented', kind: 'regex', file: 'script.js', pattern: 'summar' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-27T09:05:00.000Z',
    trendScore: 86,
  },
  {
    id: 'fullstack-storefront',
    title: 'Full Stack Storefront',
    description:
      'Ship a storefront with a product catalog, cart, and a small Python API. Load products from the backend and keep the cart in local state.',
    thumbnail: '',
    technologies: ['Full Stack', 'TypeScript', 'React', 'Tailwind CSS'],
    difficulty: 'Advanced',
    duration: '16–20 hours',
    category: 'Full Stack',
    learningObjectives: [
      'Design a product data model.',
      'Build a product listing and cart flow.',
      'Serve product data from a Python service.',
      'Track cart totals in client state.',
    ],
    features: [
      'Product grid loaded from the API.',
      'Add and remove cart items.',
      'Cart total updates instantly.',
      'Responsive storefront layout.',
    ],
    requirements: [
      'Implement a Python API that lists products as JSON.',
      'Load products in the frontend with fetch.',
      'Maintain cart state and show totals.',
      'Use Tailwind for the responsive grid.',
    ],
    steps: [
      {
        id: 'fs-1',
        title: 'Create the product API',
        description: 'Add product data and a list_products endpoint in Python.',
        instructions: [
          'Create sample products in server.py.',
          'Implement list_products returning JSON.',
          'Add a route that serves the product list.',
        ],
      },
      {
        id: 'fs-2',
        title: 'Load products into the storefront',
        description: 'Fetch products and render product cards.',
        instructions: [
          'Call fetch on page load.',
          'Render product cards with name and price.',
          'Show an empty state when no products exist.',
        ],
      },
      {
        id: 'fs-3',
        title: 'Build the cart experience',
        description: 'Add cart items and keep totals in sync.',
        instructions: [
          'Add an add-to-cart button on each product card.',
          'Track cart items in an array.',
          'Render the cart with a running total.',
        ],
      },
      {
        id: 'fs-4',
        title: 'Polish responsive styles',
        description: 'Finalize layout and states for all screen sizes.',
        instructions: [
          'Use a responsive Tailwind grid.',
          'Add custom CSS details with a media query.',
          'Verify loading and error states.',
        ],
      },
    ],
    starterFiles: {
      'server.py': `"""Storefront API starter."""

PRODUCTS = [
    {"id": 1, "name": "Starter Keyboard", "price": 49},
    {"id": 2, "name": "Dev Mouse", "price": 29},
]


def list_products():
    # TODO: return products as JSON-ready data
    return []


if __name__ == "__main__":
    print("Storefront API starter ready")
`,
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Storefront</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body class="bg-slate-950 text-slate-100">
  <main id="app" class="p-8">Storefront starter</main>
  <script src="app.js"></script>
</body>
</html>
`,
      'styles.css': `body { font-family: system-ui, sans-serif; }
`,
      'app.js': `// TODO: load products and build the cart
console.log('Storefront starter ready');
`,
    },
    testCases: [
      { id: 'fs-t1', label: 'index.html loads Tailwind CSS', kind: 'contains', file: 'index.html', pattern: 'tailwindcss' },
      { id: 'fs-t2', label: 'list_products returns products', kind: 'regex', file: 'server.py', pattern: 'def\\s+list_products' },
      { id: 'fs-t3', label: 'Product data is JSON-serializable', kind: 'regex', file: 'server.py', pattern: 'json' },
      { id: 'fs-t4', label: 'Frontend loads products with fetch', kind: 'contains', file: 'app.js', pattern: 'fetch(' },
      { id: 'fs-t5', label: 'Cart state tracks items', kind: 'regex', file: 'app.js', pattern: 'cart' },
    ],
    featured: false,
    published: true,
    createdAt: '2026-12-01T10:00:00.000Z',
    trendScore: 82,
  },
];

export const projectById = (catalog: ProjectCatalogItem[], id: string) =>
  catalog.find((p) => p.id === id);
