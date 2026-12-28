import type { LessonQuiz } from './courseContent';

const q = (
  id: string,
  type: LessonQuiz['type'],
  question: string,
  options: string[],
  answerIndex: number,
  explanation: string
): LessonQuiz => ({ id, type, question, options, answerIndex, explanation });

/** Authored knowledge checks for the HTML course topics. */
export const HTML_TOPIC_QUIZZES: Record<string, LessonQuiz[]> = {
  'html-structure': [
    q('q1', 'mcq', 'What does <!doctype html> do?', ['Loads the CSS reset', 'Selects HTML5 standards mode', 'Sets the page title', 'Declares the character encoding'], 1, 'The doctype tells the browser to render in standards mode rather than legacy quirks mode.'),
    q('q2', 'tf', 'Metadata such as <title> and <meta charset="UTF-8"> belongs inside <body>.', ['False', 'True'], 0, 'Metadata belongs in <head>; visible content belongs in <body>.'),
    q('q3', 'output', 'Which attribute on <html> helps screen readers choose the right pronunciation?', ['class', 'lang', 'id', 'style'], 1, 'lang declares the document language for assistive technology and translation.'),
  ],
  semantics: [
    q('q1', 'mcq', 'Which element is best for the primary unique content of a page?', ['<div>', '<section>', '<main>', '<aside>'], 2, '<main> identifies the dominant content landmark and should appear once per page.'),
    q('q2', 'tf', 'Heading tags should be chosen by the visual font size you want.', ['False', 'True'], 0, 'Headings define document outline; use CSS for visual size.'),
    q('q3', 'concept', 'Why prefer <article> over <div> for a blog post?', ['It renders faster automatically', 'It conveys that the content is self-contained and gives assistive tech a meaningful role', 'It adds a border', 'It removes the need for a heading'], 1, 'Semantic tags communicate content roles to browsers, search engines, and screen readers.'),
  ],
  forms: [
    q('q1', 'mcq', 'Which attribute supplies the key name when a form control is submitted?', ['id', 'name', 'for', 'class'], 1, 'name is serialized as the field key; id is for labels and scripting.'),
    q('q2', 'tf', 'Placeholder text is an acceptable replacement for a <label>.', ['False', 'True'], 0, 'Placeholders disappear on input and are not reliable accessible names.'),
    q('q3', 'output', 'A form uses method="get" with one field q=html. Where do the submitted data appear?', ['In the HTTP request body only', 'In the URL query string (?q=html)', 'In localStorage', 'Nowhere; GET cannot submit forms'], 1, 'GET appends name/value pairs to the action URL as a query string.'),
  ],
  accessibility: [
    q('q1', 'mcq', 'What should alt be for a purely decorative image?', ['A long description', 'alt=""', 'Omit the alt attribute', 'alt="image"'], 1, 'An empty alt tells screen readers to skip the decorative image.'),
    q('q2', 'tf', 'A <div onclick="..."> is equivalent to <button> for keyboard users.', ['False', 'True'], 0, 'A plain div is not focusable and does not activate with Enter or Space.'),
    q('q3', 'concept', 'When is ARIA appropriate?', ['Whenever a div could replace a native element', 'Only to supplement semantics when native HTML cannot express the role', 'For all styling needs', 'Instead of writing alt text'], 1, 'Native HTML elements already provide keyboard and accessibility behavior; ARIA fills genuine gaps.'),
  ],
  media: [
    q('q1', 'mcq', 'Why set width and height attributes on <img>?', ['To force a CSS border', 'To reserve layout space and reduce cumulative layout shift', 'To compress the file', 'To enable captions'], 1, 'Intrinsic dimensions let the browser reserve the correct box before the image loads.'),
    q('q2', 'tf', '<picture> must still contain an <img> element as its fallback.', ['True', 'False'], 0, 'The browser renders the <img> using the chosen <source>, or as the fallback.'),
    q('q3', 'output', 'Which element pairs with <figure> to caption a diagram?', ['<figcaption>', '<caption>', '<label>', '<summary>'], 0, '<figcaption> provides the caption for its parent <figure>.'),
  ],
  'html-validation': [
    q('q1', 'mcq', 'How should a literal ampersand in text be written?', ['&', '&amp;', '\\&', '&#38amp;'], 1, '&amp; is the character entity for the reserved & character.'),
    q('q2', 'tf', 'Duplicate id values are valid as long as elements have different classes.', ['False', 'True'], 0, 'id values must be unique within a document.'),
    q('q3', 'concept', 'Why validate HTML instead of relying on browser error correction?', ['Validators minify images', 'Browsers repair broken markup differently, causing inconsistent DOM and accessibility bugs', 'Validation removes the need for CSS', 'It increases page size'], 1, 'Silent parser recovery varies across browsers, so invalid markup produces unpredictable results.'),
  ],
};
