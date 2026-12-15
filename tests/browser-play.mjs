// Real-browser play test: serve game/, drive headless Chrome to the
// scripted self-play (?autotest=1, which clicks through the same markAt
// path a mouse uses), and assert a full scroll was won. Also captures the
// four staged screenshots when run with --shots.
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const CHROME = process.env.CHROME ??
  `${process.env.HOME}/.cache/puppeteer/chrome/linux-158.0.8127.91/chrome-linux64/chrome`;
const PORT = 8947;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', 'game'],
  { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  await sleep(900);
  const dom = execFileSync(CHROME, [
    '--headless', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=4000',
    '--dump-dom', `http://127.0.0.1:${PORT}/index.html?autotest=1`,
  ], { encoding: 'utf8', timeout: 60000 });
  const match = dom.match(/autotest:([^<"]+)/);
  if (!match) throw new Error('autotest log missing from DOM');
  const log = match[1];
  console.log(log);
  for (const need of ['hint=ok', 'wrong=wrong', 'timeCost=5', 'phase=won', 'remaining=0'])
    if (!log.includes(need)) throw new Error(`autotest missing ${need}`);
  console.log('browser play test passed: hint bought, false mark docked, scroll won');

  if (process.argv.includes('--shots')) {
    mkdirSync('/tmp/spot-shots', { recursive: true });
    for (const shot of ['cover', 'combo', 'hint', 'result']) {
      execFileSync(CHROME, [
        '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
        '--window-size=1280,720', '--virtual-time-budget=3000',
        `--screenshot=/tmp/spot-shots/${shot}.png`,
        `http://127.0.0.1:${PORT}/index.html?shot=${shot}`,
      ], { stdio: 'ignore', timeout: 60000 });
      console.log(`shot ${shot}`);
    }
  }
} finally {
  server.kill();
}
