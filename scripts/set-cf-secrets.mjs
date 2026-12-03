// 设置 GitHub 仓库 Actions secrets（用 repo public key + libsodium 加密）
// 用法：GH_TOKEN=... node scripts/set-cf-secrets.mjs
import sodium from 'libsodium-wrappers';
const t = process.env.GH_TOKEN;
const CF_TOKEN = process.env.CF_TOKEN;
const CF_ACCOUNT = process.env.CF_ACCOUNT;
const REPO = 'odeReview/pcb-site';
const H = { Authorization: 'Bearer ' + t, 'User-Agent': 'opencode', 'Content-Type': 'application/json' };

await sodium.ready;

// 1. 取 repo public key
const pkRes = await fetch(`https://api.github.com/repos/${REPO}/actions/secrets/public-key`, { headers: H });
const pk = await pkRes.json();
if (!pkRes.ok) { console.error('取 public-key 失败:', pkRes.status, pk.message); process.exit(1); }
console.log('public-key id:', pk.key_id);

async function setSecret(name, value) {
  const key = Buffer.from(String(pk.key).trim(), 'base64'); // 标准 base64，去空白
  console.log(`[${name}] key bytes:`, key.length, key.length === 32 ? '✅' : '❌ 应为32');
  const msg = new TextEncoder().encode(value);
  const enc = sodium.crypto_box_seal(msg, key);
  const encrypted_value = sodium.to_base64(enc, sodium.base64_variants.ORIGINAL);
  const body = { encrypted_value, key_id: pk.key_id };
  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/secrets/${name}`, {
    method: 'PUT', headers: H, body: JSON.stringify(body),
  });
  console.log(`set ${name}:`, r.status === 204 ? '✅ 成功' : `❌ ${r.status} ${(await r.text()).slice(0,160)}`);
}

await setSecret('CF_API_TOKEN', CF_TOKEN);
await setSecret('CF_ACCOUNT_ID', CF_ACCOUNT);
console.log('完成');
