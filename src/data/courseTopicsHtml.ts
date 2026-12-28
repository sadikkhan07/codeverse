import type { TopicInfo } from './courseContent';

/** Authored theory for the HTML course topics. */
export const HTML_TOPICS: Record<string, TopicInfo> = {
  'html-structure': {
    intro: 'Every HTML document has a predictable skeleton: a doctype, an html root with a language, a head for metadata, and a body for visible content. Browsers use this structure to render pages consistently.',
    theory: [
      '<!doctype html> triggers standards mode so browsers do not fall back to legacy quirks mode.',
      'The <html lang="..."> attribute tells screen readers and search engines the document language.',
      '<head> holds machine-readable metadata: charset, viewport, title, and stylesheet links; nothing inside head is rendered as page body text.',
      '<body> contains the content users see and interact with; nesting and closing tags correctly produces a well-formed DOM tree.',
      'Void elements such as <meta>, <link>, <img>, and <br> have no closing tag in HTML5.',
    ],
    terms: [
      { term: 'Doctype', def: 'Declaration at the top of a document that selects HTML5 standards mode.' },
      { term: 'Metadata', def: 'Data about the document (title, charset, viewport) placed in <head>.' },
      { term: 'Void element', def: 'An element with no content and no closing tag, such as <img>.' },
      { term: 'DOM tree', def: 'The hierarchical representation of elements the browser builds from markup.' },
    ],
    visual: { title: 'HTML document tree', kind: 'architecture', steps: ['<!doctype html>', '<html lang="en">', '<head> metadata + title', '<body> visible elements'], note: 'A valid document has exactly one head and one body.' },
    realWorld: ['The <meta name="viewport"> tag makes pages usable on phones.', 'A unique <title> improves browser tabs and search results.', 'Charset UTF-8 prevents garbled characters across languages.'],
    mistakes: [
      { mistake: 'Omitting <!doctype html>.', why: 'Browsers may render in quirks mode with inconsistent box sizing.', fix: 'Start every HTML file with <!doctype html>.' },
      { mistake: 'Putting visible headings or images inside <head>.', why: 'Head content is metadata, not page content.', fix: 'Place all visible content inside <body>.' },
    ],
    summary: ['Start with <!doctype html> and <html lang="en">.', 'Keep metadata in <head> and visible content in <body>.', 'Close non-void elements and nest tags properly.'],
  },
  semantics: {
    intro: 'Semantic HTML chooses elements that describe the meaning of content, not just its appearance. <header>, <nav>, <main>, <article>, <section>, and <footer> give structure to both people and machines.',
    theory: [
      'Semantic elements communicate roles: a <nav> is navigation, a <main> is the primary content, an <article> is self-contained.',
      ' div and span are generic containers with no semantic meaning; use them only when no semantic element fits.',
      'Heading levels (<h1>..<h6>) should form a logical outline rather than being chosen for font size.',
      'Landmarks created by semantic elements let assistive technology jump directly to regions of a page.',
      'Search engines and browsers rely on semantic structure to understand and preview content.',
    ],
    terms: [
      { term: 'Semantic element', def: 'An element whose tag name conveys the meaning of its content.' },
      { term: 'Landmark', def: 'A named region such as main, nav, or banner used by assistive technology.' },
      { term: 'Article', def: 'A self-contained composition that could stand alone (post, card, comment).' },
      { term: 'Heading outline', def: 'The hierarchical order of h1 through h6 headings on a page.' },
    ],
    visual: { title: 'Semantic page regions', kind: 'architecture', steps: ['<header> site branding', '<nav> links', '<main> primary content with <article>', '<footer> legal/meta links'], note: 'One <main> per page; use <section> for themed groupings with a heading.' },
    realWorld: ['Blog posts and news articles wrapped in <article> with <time> elements.', 'Skip-to-content links paired with <main id="main">.', 'Breadcrumb trails marked up with <nav aria-label="Breadcrumb">.'],
    mistakes: [
      { mistake: 'Using <div> for everything.', why: 'Screen readers cannot announce region roles or navigate by landmark.', fix: 'Pick header, nav, main, article, section, or footer when appropriate.' },
      { mistake: 'Skipping from <h1> to <h4> for visual sizing.', why: 'Breaks the document outline for assistive tech.', fix: 'Use sequential heading levels and style size with CSS.' },
    ],
    summary: ['Choose tags for meaning, not appearance.', 'Use one <main> and logical heading levels.', 'Semantic landmarks improve accessibility and SEO.'],
  },
  forms: {
    intro: 'HTML forms collect user input and submit it to a server or client handler. Correct labels, input types, and validation attributes make forms accessible and reduce invalid submissions.',
    theory: [
      'Every input needs a label: either <label for="id"> tied to the input id, or the input wrapped inside <label>.',
      'The type attribute (text, email, password, number, date, checkbox) selects the appropriate keyboard and built-in validation.',
      'action specifies the submission URL and method chooses GET (visible query string) or POST (request body).',
      'required, min, max, minlength, pattern, and type=email provide native constraint validation before submission.',
      'name is the key used when form data is serialized; id is for labels and scripting — they serve different purposes.',
    ],
    terms: [
      { term: 'Label', def: 'Accessible name for a form control, associated via for/id or nesting.' },
      { term: 'Name attribute', def: 'Key under which a control value is submitted.' },
      { term: 'Constraint validation', def: 'Browser checks such as required, type=email, and minlength.' },
      { term: 'Method', def: 'HTTP verb used to submit the form, usually GET or POST.' },
    ],
    visual: { title: 'Form submission flow', kind: 'flow', steps: ['User fills labeled controls', 'Browser validates constraints', 'Submit serializes name/value pairs', 'GET query or POST body sent to action'], note: 'Placeholder text is not a replacement for a label.' },
    realWorld: ['Sign-up screens using type="email" and required.', 'Search forms using method="get" so results are shareable URLs.', 'Checkbox consent fields with explicit labels.'],
    mistakes: [
      { mistake: 'Using placeholder instead of <label>.', why: 'The hint disappears on typing and is often missed by screen readers.', fix: 'Always provide an associated <label>.' },
      { mistake: 'Forgetting the name attribute.', why: 'The control value is omitted from submitted form data.', fix: 'Give every submit-worthy control a unique name.' },
    ],
    summary: ['Associate a <label> with every input.', 'Use specific input types and native validation.', 'Set name, action, and method intentionally.'],
  },
  accessibility: {
    intro: 'Accessible HTML works with keyboards, screen readers, and other assistive technologies. Good semantics, descriptive text alternatives, and visible focus are the foundation.',
    theory: [
      'Every meaningful <img> needs concise alt text describing its purpose; purely decorative images use alt="".',
      'Buttons and links have different roles: <button> performs an action, <a href> navigates to a destination.',
      'Interactive elements must be reachable and operable with a keyboard (<button>, <a>, <input> are focusable by default).',
      'ARIA augments native semantics when needed; never use role attributes to replace an available native element.',
      'Logical heading order, sufficient contrast, and descriptive link text make pages easier for everyone.',
    ],
    terms: [
      { term: 'Alt text', def: 'Text alternative describing an image’s purpose or content.' },
      { term: 'Keyboard focus', def: 'The currently active element receiving keyboard input.' },
      { term: 'ARIA', def: 'Attributes that add semantic information when native HTML is insufficient.' },
      { term: 'Landmark', def: 'A semantic region that assistive tech can navigate to directly.' },
    ],
    visual: { title: 'Accessible interaction path', kind: 'flow', steps: ['Tab reaches focusable control', 'Accessible name is announced', 'Enter/Space activates action', 'Focus remains visible and logical'], note: 'Prefer native elements over ARIA patches.' },
    realWorld: ['Icon buttons with aria-label and visible focus outlines.', 'Captions and transcripts for instructional video.', 'Skip links that let keyboard users bypass repeated navigation.'],
    mistakes: [
      { mistake: 'Using <div onclick> as a button.', why: 'It is not focusable and does not respond to Enter/Space.', fix: 'Use <button type="button">.' },
      { mistake: 'Link text like "click here".', why: 'Out of context, screen-reader link lists are meaningless.', fix: 'Write descriptive link text such as "Read the HTML guide".' },
    ],
    summary: ['Provide alt text and accessible names.', 'Use native interactive elements and keep them keyboard-operable.', 'ARIA supplements, never replaces, semantic HTML.'],
  },
  media: {
    intro: 'HTML embeds images, audio, and video with elements that support responsive sources, captions, and fallback text. Choosing the right element and attributes keeps media fast and inclusive.',
    theory: [
      '<img src alt width height> displays an image; width and height reserve space to prevent layout shift while it loads.',
      '<picture> with <source media="..."> lets the browser choose an appropriately sized or formatted image (e.g. WebP/AVIF).',
      'loading="lazy" defers off-screen images; decoding="async" avoids blocking main-thread rendering.',
      '<figure> paired with <figcaption> associates a caption with its image, diagram, or code sample.',
      '<video> and <audio> benefit from <track kind="captions"> for subtitles and <source> for multiple formats.',
    ],
    terms: [
      { term: 'Responsive image', def: 'An image served in a size or format matched to the viewport or DPR.' },
      { term: 'Layout shift', def: 'Unexpected movement of content when media loads without reserved dimensions.' },
      { term: 'Figcaption', def: 'Caption element describing the contents of a <figure>.' },
      { term: 'Captions track', def: 'Timed text via <track kind="captions"> for video/audio.' },
    ],
    visual: { title: 'Responsive media selection', kind: 'flow', steps: ['Browser evaluates <source> media/type', 'Picks best matching candidate', 'Reserves width/height box', 'Loads image lazily if off-screen'], note: 'Always include an <img> fallback inside <picture>.' },
    realWorld: ['Product galleries serving WebP with JPEG fallback.', 'Hero video with captions for silent autoplay.', 'Documentation screenshots with <figure> captions.'],
    mistakes: [
      { mistake: 'Omitting width/height on <img>.', why: 'Page content jumps when the image finishes loading.', fix: 'Set intrinsic dimensions or CSS aspect-ratio.' },
      { mistake: 'Loading every below-the-fold image eagerly.', why: 'Slows initial page load and wastes bandwidth.', fix: 'Add loading="lazy" to non-critical images.' },
    ],
    summary: ['Use <img> with alt and dimensions.', 'Use <picture> for responsive formats and <figure> for captions.', 'Provide captions for audio and video.'],
  },
  'html-validation': {
    intro: 'Valid HTML follows the HTML5 specification: properly nested elements, required attributes, and escaped text. Validating markup catches bugs that cause inconsistent rendering and accessibility failures.',
    theory: [
      'Browsers repair invalid markup silently, so different engines can produce different DOM trees from the same broken source.',
      'Special characters in text must be escaped: &amp; for &, &lt; for <, &gt; for >, and &quot; for quotes in attributes.',
      'Common structural errors include misnested tags, duplicate ids, and block elements placed inside inline-only contexts.',
      'Obsolete presentational tags such as <font> and <center> should be replaced with semantic HTML plus CSS.',
      'The W3C Nu HTML Checker and browser DevTools help locate and fix validation errors.',
    ],
    terms: [
      { term: 'Validation', def: 'Checking markup against the HTML specification for errors.' },
      { term: 'Character entity', def: 'An escape sequence such as &amp; representing a reserved character.' },
      { term: 'Unique id', def: 'An id attribute value used at most once in a document.' },
      { term: 'Obsolete element', def: 'An element removed or deprecated in favor of modern equivalents.' },
    ],
    visual: { title: 'Validation workflow', kind: 'flow', steps: ['Author semantic markup', 'Run W3C validator/DevTools', 'Fix nesting and entities', 'Re-check with zero errors'], note: 'Valid markup is the baseline for predictable accessibility and styling.' },
    realWorld: ['CI pipelines checking rendered HTML with a validator.', 'Escaping user-generated text to prevent injection.', 'Replacing legacy <table> layouts with semantic structure.'],
    mistakes: [
      { mistake: 'Writing raw < or & in text content.', why: 'The parser treats them as tag or entity delimiters.', fix: 'Use &lt; and &amp;.' },
      { mistake: 'Reusing the same id on multiple elements.', why: 'Label associations and anchor links target the wrong element.', fix: 'Use classes for shared styling and keep ids unique.' },
    ],
    summary: ['Nest elements correctly and keep ids unique.', 'Escape reserved characters with entities.', 'Validate with the W3C checker and modernize obsolete tags.'],
  },
};
