# Code Execution Integration

Practice Center code execution is NOT simulated. To enable real execution:

1. Provision a sandboxed execution service (e.g. Judge0, Piston, or a self-hosted runner with Docker isolation).
2. Set environment variables:
   - `VITE_EXECUTION_API_URL` — base URL of the execution service
   - `VITE_EXECUTION_API_KEY` — API key if required
3. Implement the client in `src/lib/execution.ts` calling the service with language, source code, stdin, time/memory limits.
4. Wire Run/Submit buttons to that client; surface stdout/stderr/test results in the terminal panel.

Until configured, Run/Submit display "execution provider not configured" instead of fake success.