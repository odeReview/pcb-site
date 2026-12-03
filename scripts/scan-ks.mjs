import fs from 'fs';
import path from 'path';
function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(js|mjs|cjs)$/.test(e.name)) out.push(p);
  }
  return out;
}
const files = walk('node_modules/@keystatic');
const f = files.find(x => x.endsWith('keystatic-core-api-generic.js'));
let s = fs.readFileSync(f, 'utf8');

console.log('===== 找 installations / access_tokens / JWT 运行时逻辑 =====');
for (const kw of ['installations', 'access_tokens', 'accessToken', 'app_id', 'appId', 'APP_ID', 'createJWT', 'privateKey', 'PRIVATE_KEY', 'setup', 'Setup', 'state=close', 'installation_id', 'installationId']) {
  let i = -1, count = 0;
  while ((i = s.indexOf(kw, i + 1)) >= 0 && count < 4) {
    const ctx = s.slice(Math.max(0, i - 150), i + 190).replace(/\s+/g, ' ');
    if (/import|exports|module\.exports/.test(ctx.slice(0, 80))) continue;
    console.log('[' + kw + '] ' + ctx);
    console.log('   ---');
    count++;
  }
}
