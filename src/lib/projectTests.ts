import type { ProjectTestCase } from '../types/codeverse';

export interface ProjectTestResult {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

/** Run a project's test cases against the current workspace files. */
export function runProjectTests(
  testCases: ProjectTestCase[],
  files: Record<string, string>
): ProjectTestResult[] {
  return testCases.map((test) => {
    const file = test.file ?? '';
    if (!file) {
      return { id: test.id, label: test.label, passed: false, detail: 'Test has no target file.' };
    }
    const content = files[file];
    if (content === undefined) {
      const kind = test.kind === 'file-exists' ? 'Missing file' : 'File not found';
      return { id: test.id, label: test.label, passed: false, detail: `${kind}: ${file}` };
    }

    if (test.kind === 'file-exists') {
      return { id: test.id, label: test.label, passed: true, detail: `${file} exists.` };
    }
    if (test.kind === 'non-empty') {
      const ok = content.trim().length > 0;
      return {
        id: test.id,
        label: test.label,
        passed: ok,
        detail: ok ? `${file} has content.` : `${file} is empty.`,
      };
    }
    if (test.kind === 'contains') {
      const needle = (test.pattern ?? '').toLowerCase();
      if (!needle) {
        return { id: test.id, label: test.label, passed: false, detail: 'Test pattern is missing.' };
      }
      const ok = content.toLowerCase().includes(needle);
      return {
        id: test.id,
        label: test.label,
        passed: ok,
        detail: ok ? `Found in ${file}.` : `${file} does not include "${test.pattern}".`,
      };
    }
    // regex
    try {
      const re = new RegExp(test.pattern ?? '', 'i');
      const ok = re.test(content);
      return {
        id: test.id,
        label: test.label,
        passed: ok,
        detail: ok ? `Matched in ${file}.` : `${file} did not match /${test.pattern}/.`,
      };
    } catch {
      return { id: test.id, label: test.label, passed: false, detail: 'Invalid test pattern.' };
    }
  });
}
