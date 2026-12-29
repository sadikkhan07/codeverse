import React, { useId } from 'react';
import cOriginal from 'devicon/icons/c/c-original.svg?raw';
import cppOriginal from 'devicon/icons/cplusplus/cplusplus-original.svg?raw';
import javaOriginal from 'devicon/icons/java/java-original.svg?raw';
import javascriptOriginal from 'devicon/icons/javascript/javascript-original.svg?raw';
import typescriptOriginal from 'devicon/icons/typescript/typescript-original.svg?raw';
import pythonOriginal from 'devicon/icons/python/python-original.svg?raw';
import goOriginal from 'devicon/icons/go/go-original.svg?raw';
import rustOriginal from 'devicon/icons/rust/rust-original.svg?raw';
import gitOriginal from 'devicon/icons/git/git-original.svg?raw';
import kubernetesOriginal from 'devicon/icons/kubernetes/kubernetes-original.svg?raw';
import linuxOriginal from 'devicon/icons/linux/linux-original.svg?raw';
import kotlinOriginal from 'devicon/icons/kotlin/kotlin-original.svg?raw';
import swiftOriginal from 'devicon/icons/swift/swift-original.svg?raw';
import rubyOriginal from 'devicon/icons/ruby/ruby-original.svg?raw';
import cssOriginal from 'devicon/icons/css3/css3-original.svg?raw';
import htmlOriginal from 'devicon/icons/html5/html5-original.svg?raw';
import reactOriginal from 'devicon/icons/react/react-original.svg?raw';
import tailwindOriginal from 'devicon/icons/tailwindcss/tailwindcss-original.svg?raw';

/** Generic SQL mark (the SQL standard has no single vendor-owned logo). */
const SQL_ORIGINAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="sql-a" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#66B4DC"/>
      <stop offset="1" stop-color="#2B6F9C"/>
    </linearGradient>
  </defs>
  <path d="M20 28v72c0 8.837 19.709 16 44 16s44-7.163 44-16V28" fill="url(#sql-a)"/>
  <path d="M20 64c0 8.837 19.709 16 44 16s44-7.163 44-16" fill="none" stroke="#9AD2EE" stroke-width="3" opacity="0.8"/>
  <ellipse cx="64" cy="28" rx="44" ry="16" fill="#7CC3E6"/>
  <ellipse cx="64" cy="28" rx="44" ry="16" fill="none" stroke="#AEDCF3" stroke-width="2"/>
  <text x="64" y="82" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="800" fill="#FFFFFF" letter-spacing="1">SQL</text>
</svg>`;

type TechLogoProps = { className?: string; strokeWidth?: number };

/** Namespaces internal SVG gradient/clip ids so multiple logos can coexist safely. */
function prepareSvg(raw: string, uid: string, invertBlackPaths: boolean): string {
  let svg = raw.trim();
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    const scoped = `${uid}-${id}`;
    svg = svg
      .replaceAll(`id="${id}"`, `id="${scoped}"`)
      .replaceAll(`url(#${id})`, `url(#${scoped})`)
      .replaceAll(`href="#${id}"`, `href="#${scoped}"`);
  }
  // The official Rust mark is black; use its white dark-theme variant on dark UI.
  if (invertBlackPaths) svg = svg.replace(/<path(?![^>]*\bfill=)/g, '<path fill="#F1F5F9"');
  return svg.replace('<svg', '<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
}

function makeTechLogo(title: string, raw: string, invertBlackPaths = false): React.FC<TechLogoProps> {
  const Logo: React.FC<TechLogoProps> = ({ className = 'w-4 h-4' }) => {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        role="img"
        aria-label={title}
        dangerouslySetInnerHTML={{ __html: prepareSvg(raw, uid, invertBlackPaths) }}
      />
    );
  };
  Logo.displayName = `${title}Logo`;
  return Logo;
}

/** Official full-color technology/programming-language logos. */
export const TechLogos: Record<string, React.FC<TechLogoProps>> = {
  c: makeTechLogo('C', cOriginal),
  'c-plus': makeTechLogo('C++', cppOriginal),
  java: makeTechLogo('Java', javaOriginal),
  javascript: makeTechLogo('JavaScript', javascriptOriginal),
  typescript: makeTechLogo('TypeScript', typescriptOriginal),
  python: makeTechLogo('Python', pythonOriginal),
  go: makeTechLogo('Go', goOriginal),
  rust: makeTechLogo('Rust', rustOriginal, true),
  kotlin: makeTechLogo('Kotlin', kotlinOriginal),
  swift: makeTechLogo('Swift', swiftOriginal),
  ruby: makeTechLogo('Ruby', rubyOriginal),
  sql: makeTechLogo('SQL', SQL_ORIGINAL),
  css: makeTechLogo('CSS', cssOriginal),
  html: makeTechLogo('HTML', htmlOriginal),
  react: makeTechLogo('React', reactOriginal),
  database: makeTechLogo('SQL', SQL_ORIGINAL),
  git: makeTechLogo('Git', gitOriginal),
  kubernetes: makeTechLogo('Kubernetes', kubernetesOriginal),
  linux: makeTechLogo('Linux', linuxOriginal),
  palette: makeTechLogo('CSS', cssOriginal),
  router: makeTechLogo('JavaScript', javascriptOriginal),
  tailwind: makeTechLogo('Tailwind CSS', tailwindOriginal),
  tailwindcss: makeTechLogo('Tailwind CSS', tailwindOriginal),
};
