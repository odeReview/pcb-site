// ============================================================
// 构建后补丁：给 Keystatic 的 GitHub OAuth 授权加上 scope=public_repo
// 背景：Keystatic 的 authorize URL 不请求 scope（源码确认），导致 OAuth App
//       登录令牌 scope 为空，GraphQL createCommitOnBranch（保存内容）失败。
// 方案：在构建产物里，authorize 构造后补一行 scope=public_repo，使令牌带
//       public_repo，写操作即通过。（GitHub App 模式可免此补丁，但需要额外配置。）
// 注意：升级 Keystatic 后若产物格式变化，此脚本可能需调整（grep login/oauth/authorize）。
// ============================================================
import fs from 'fs';
import path from 'path';

const root = 'dist/server';
const targets = [];
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.mjs$/.test(e.name)) targets.push(p);
  }
}
walk(root);

// 匹配 url.searchParams.set("client_id", xxx);
const re = /url\.searchParams\.set\("client_id",\s*[^;]+\);/g;
let patched = 0;
for (const f of targets) {
  let s;
  try { s = fs.readFileSync(f, 'utf8'); } catch { continue; }
  if (!s.includes('login/oauth/authorize')) continue;
  const before = s;
  s = s.replace(re, (m) => m + 'url.searchParams.set("scope", "public_repo");');
  if (s !== before) {
    fs.writeFileSync(f, s);
    patched++;
    console.log('✅ patched:', f);
  }
}
console.log(`完成：patch 了 ${patched} 个文件${patched ? '' : '（⚠️ 未匹配到，可能产物格式已变，需人工检查）'}`);
