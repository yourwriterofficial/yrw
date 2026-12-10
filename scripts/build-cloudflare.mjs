import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const wranglerPath = path.join(root, 'wrangler.jsonc');

// Strip // comments outside strings from wrangler.jsonc to read public Cloudflare vars
function readWranglerVars() {
  const raw = fs.readFileSync(wranglerPath, 'utf8');
  let out = '';
  let inStr = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];
    if (inStr) {
      out += ch;
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inStr = false;
    } else if (ch === '"') {
      inStr = true;
      out += ch;
    } else if (ch === '/' && next === '/') {
      while (i < raw.length && raw[i] !== '\n') i++;
      if (i < raw.length) out += '\n';
    } else {
      out += ch;
    }
  }
  const parsed = JSON.parse(out);
  return parsed.vars && typeof parsed.vars === 'object' ? parsed.vars : {};
}

const cfVars = readWranglerVars();
const env = { ...process.env };
for (const [key, val] of Object.entries(cfVars)) {
  if (typeof val === 'string') {
    env[key] = val;
  }
}

console.log('[build-cloudflare] Building with Cloudflare target Supabase:', env.NEXT_PUBLIC_SUPABASE_URL);
execSync('npx opennextjs-cloudflare build', { stdio: 'inherit', cwd: root, env });

// Strip local .env.local fallbacks that OpenNext copies into .open-next/cloudflare/next-env.mjs
const nextEnvPath = path.join(root, '.open-next', 'cloudflare', 'next-env.mjs');
if (fs.existsSync(nextEnvPath)) {
  fs.writeFileSync(
    nextEnvPath,
    'export const production = {};\nexport const development = {};\nexport const test = {};\n',
    'utf8'
  );
  console.log('[build-cloudflare] Scrubbed local .env fallbacks from .open-next/cloudflare/next-env.mjs');
}

// Create Worker entrypoint wrapping OpenNext fetch
const cronEntryPath = path.join(root, '.open-next', 'worker-cron.js');
const cronEntry = `export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./worker.js";
import baseWorker from "./worker.js";

const entry = {
  async fetch(request, env, ctx) {
    return baseWorker.fetch(request, env, ctx);
  }
};

export default entry;
`;
fs.writeFileSync(cronEntryPath, cronEntry, 'utf8');
console.log('[build-cloudflare] Wrote .open-next/worker-cron.js');
