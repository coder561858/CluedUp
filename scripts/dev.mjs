import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

const serverProc = spawn(process.execPath, ['--watch', 'server/server.js'], {
  stdio: 'inherit'
});

const clientProc = isWin
  ? spawn('cmd.exe', ['/c', 'npm', '--prefix', 'client', 'run', 'dev'], { stdio: 'inherit' })
  : spawn('npm', ['--prefix', 'client', 'run', 'dev'], { stdio: 'inherit' });

function shutdown(code = 0) {
  for (const child of [serverProc, clientProc]) {
    if (child && !child.killed) {
      child.kill();
    }
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

serverProc.on('exit', (code) => {
  if (code && code !== 0) shutdown(code);
});

clientProc.on('exit', (code) => {
  if (code && code !== 0) shutdown(code);
});
