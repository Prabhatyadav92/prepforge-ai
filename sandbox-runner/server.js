import http from 'http';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { execFile, spawn } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || process.env.SANDBOX_PORT) || 5002;
const HOST = process.env.SANDBOX_HOST || '127.0.0.1';
const USE_DOCKER = process.env.SANDBOX_USE_DOCKER === 'true';
const MAX_OUTPUT_BYTES = 256 * 1024;
const DEFAULT_TIMEOUT_MS = 3000;

function runWithStdin({ cmd, args, cwd, input, timeoutMs }) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd,
      env: {},
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let killed = false;

    const timer = setTimeout(() => {
      killed = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < MAX_OUTPUT_BYTES) {
        stdout += chunk.toString('utf8');
      }
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length < MAX_OUTPUT_BYTES) {
        stderr += chunk.toString('utf8');
      }
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ code: 1, signal: null, stdout, stderr: err.message });
    });

    child.on('close', (code, signal) => {
      clearTimeout(timer);
      resolve({
        code: typeof code === 'number' ? code : killed ? 137 : 1,
        signal: killed ? 'SIGKILL' : signal,
        stdout,
        stderr: killed && !stderr ? 'Execution timed out.' : stderr,
      });
    });

    child.stdin.write(input);
    child.stdin.end();
  });
}

async function runIsolatedProcess({ language, code, timeoutMs }) {
  const realTmpBase = await fs.realpath(os.tmpdir());
  const tmpDir = await fs.mkdtemp(path.join(realTmpBase, 'prepforge-sbx-'));
  const isPython = language === 'python';
  const filename = isPython ? 'solution.py' : 'solution.cjs';
  const scriptPath = path.join(tmpDir, filename);

  try {
    if (!USE_DOCKER && !isPython) {
      // Zero-filesystem-access Node --permission mode via stdin
      return await runWithStdin({
        cmd: process.execPath,
        args: ['--permission', '--input-type=commonjs'],
        cwd: tmpDir,
        input: code,
        timeoutMs,
      });
    }

    await fs.writeFile(scriptPath, code, 'utf8');

    let cmd;
    let args;

    if (USE_DOCKER) {
      const image = isPython ? 'python:3.11-alpine' : 'node:20-alpine';
      const innerCmd = isPython ? ['python3', `/work/${filename}`] : ['node', `/work/${filename}`];
      cmd = 'docker';
      args = [
        'run',
        '--rm',
        '--network',
        'none',
        '--memory',
        '128m',
        '--cpus',
        '0.5',
        '--pids-limit',
        '32',
        '--read-only',
        '-v',
        `${tmpDir}:/work:ro`,
        image,
        ...innerCmd,
      ];
    } else {
      cmd = 'python3';
      args = ['-I', scriptPath];
    }

    try {
      const { stdout, stderr } = await execFileAsync(cmd, args, {
        cwd: tmpDir,
        env: {},
        timeout: timeoutMs,
        maxBuffer: MAX_OUTPUT_BYTES,
      });
      return { code: 0, signal: null, stdout: stdout || '', stderr: stderr || '' };
    } catch (err) {
      const killed = Boolean(err.killed || err.signal === 'SIGTERM' || err.signal === 'SIGKILL');
      return {
        code: typeof err.code === 'number' ? err.code : killed ? 137 : 1,
        signal: killed ? 'SIGKILL' : err.signal || null,
        stdout: err.stdout || '',
        stderr: err.stderr || (killed ? 'Execution timed out.' : err.message),
      };
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > 200 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, mode: USE_DOCKER ? 'docker' : 'isolated-process' }));
    return;
  }

  if (req.method === 'POST' && req.url === '/execute') {
    try {
      const body = await readJsonBody(req);
      const language = body.language === 'python' ? 'python' : 'javascript';
      const code = body.files?.[0]?.content || '';
      const timeoutMs = Math.min(5000, Math.max(500, Number(body.run_timeout) || DEFAULT_TIMEOUT_MS));

      if (!code.trim()) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'No code supplied' }));
        return;
      }

      const run = await runIsolatedProcess({ language, code, timeoutMs });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ language, version: 'isolated', run }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: err.message }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Not found' }));
});

server.listen(PORT, HOST, () => {
  console.log(`PrepForge Sandbox Runner listening on http://${HOST}:${PORT} (docker=${USE_DOCKER})`);
});
