/**
 * Run this inside your backend container to verify internet access:
 *   docker exec brainbytes-backend node test-connection.js
 */
const https = require('https');

const tests = [
  { host: 'api-inference.huggingface.co', path: '/', label: 'Hugging Face API' },
  { host: 'google.com',                   path: '/', label: 'Google (basic internet)' },
];

function testHost(host, path, label) {
  return new Promise((resolve) => {
    const req = https.get({ hostname: host, path, port: 443 }, (res) => {
      console.log(`✅  ${label} (${host}) — HTTP ${res.statusCode}`);
      resolve(true);
    });
    req.on('error', (err) => {
      console.log(`❌  ${label} (${host}) — FAILED: ${err.message}`);
      resolve(false);
    });
    req.setTimeout(8000, () => {
      console.log(`❌  ${label} (${host}) — TIMEOUT`);
      req.destroy();
      resolve(false);
    });
  });
}

async function run() {
  console.log('\n── BrainBytes Connectivity Test ──────────────────\n');
  const token = process.env.HF_API_TOKEN;
  console.log(`HF_API_TOKEN: ${token ? '✅  set (' + token.slice(0, 8) + '...)' : '❌  NOT SET — check your .env file'}\n`);
  for (const t of tests) await testHost(t.host, t.path, t.label);
  console.log('\n──────────────────────────────────────────────────\n');
}

run();