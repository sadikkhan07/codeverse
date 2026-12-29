export interface ExecutionResult {
  stdout: string;
  stderr: string;
  status: 'OK' | 'ERROR' | 'TIMEOUT' | 'NOT_CONFIGURED' | 'ABORTED';
  timeMs?: number;
}

export async function runCode(
  language: string,
  source: string,
  stdin: string,
  signal?: AbortSignal
): Promise<ExecutionResult> {
  const url = (import.meta as any).env?.VITE_EXECUTION_API_URL;
  if (!url) {
    return { stdout: '', stderr: 'Execution provider not configured. See EXECUTION.md.', status: 'NOT_CONFIGURED' };
  }
  try {
    const res = await fetch(`${url}/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, source, stdin }),
      signal,
    });
    const data = await res.json();
    return {
      stdout: data.stdout ?? '',
      stderr: data.stderr ?? '',
      status: data.status ?? 'OK',
      timeMs: data.timeMs,
    };
  } catch (e: any) {
    if (e?.name === 'AbortError' || signal?.aborted) {
      return { stdout: '', stderr: 'Execution stopped by user.', status: 'ABORTED' };
    }
    return { stdout: '', stderr: e?.message ?? 'Network error', status: 'ERROR' };
  }
}